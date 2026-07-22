const BookingRepository = require('../repositories/BookingRepository');
const TicketDetailRepository = require('../repositories/TicketDetailRepository');
const ShowtimeRepository = require('../repositories/ShowtimeRepository');
const SeatRepository = require('../repositories/SeatRepository');
const FoodItemRepository = require('../repositories/FoodItemRepository');
const FoodOrderRepository = require('../repositories/FoodOrderRepository');
const FoodOrderDetailRepository = require('../repositories/FoodOrderDetailRepository');
const UserRepository = require('../repositories/UserRepository');
const { sequelize } = require('../config/db');
const { Op } = require('sequelize');

class BookingService {
    async getShowtimes(movieId) {
        return await ShowtimeRepository.findByMovieId(movieId);
    }

    async getAvailableSeats(showtimeId) {
        return await SeatRepository.findAvailableSeats(showtimeId);
    }

    async checkSeatAvailability(seatIds, showtimeId) {
        const count = await SeatRepository.checkSeatsStatus(seatIds, showtimeId);
        if (count > 0) {
            return { status: 'unavailable', message: 'Selected seats are already booked!' };
        }
        return { status: 'available', message: 'Continue to food options' };
    }

    async getFoodMenu() {
        return await FoodItemRepository.findAllAvailable();
    }

    async processBooking(bookingDetails) {
        const { showtime_id, showtimeId, seat_ids, seatIds, food_items, foods, notes, user_id } = bookingDetails;
        const resolvedShowtimeId = showtime_id || showtimeId;
        const resolvedSeatIds = seat_ids || seatIds;
        let resolvedFoodItems = food_items || [];
        if (foods && Array.isArray(foods)) {
            resolvedFoodItems = foods.map(f => ({
                food_id: f.foodId || f.food_id,
                quantity: f.quantity
            }));
        }

        const transaction = await sequelize.transaction();
        try {
            if (!resolvedShowtimeId || !resolvedSeatIds || !Array.isArray(resolvedSeatIds) || resolvedSeatIds.length === 0) {
                throw new Error('Please select at least one seat.');
            }

            const showtime = await ShowtimeRepository.findById(resolvedShowtimeId);
            if (!showtime) throw new Error('Showtime not found');
            if (showtime.status === 'CANCELLED') throw new Error('This showtime has been cancelled.');
            if (new Date(showtime.start_time) < new Date()) {
                throw new Error('This showtime has already passed.');
            }

            const seats = await SeatRepository.findByIds(resolvedSeatIds);
            const invalidSeats = seats.filter(s => s.room_id !== showtime.room_id);
            if (seats.length !== resolvedSeatIds.length || invalidSeats.length > 0) {
                throw new Error('Some selected seats are invalid for this room.');
            }

            const seatConflictCount = await SeatRepository.checkSeatsStatus(resolvedSeatIds, resolvedShowtimeId);
            if (seatConflictCount > 0) {
                throw new Error('This seat is no longer available.');
            }

            let ticketSubtotal = 0;
            for (const seat of seats) {
                let multiplier = 1.0;
                if (seat.seat_type === 'VIP') multiplier = 1.2;
                else if (seat.seat_type === 'COUPLE') multiplier = 1.5;

                const basePrice = parseFloat(showtime.base_price);
                const surcharge = parseFloat(showtime.price_surcharge);
                ticketSubtotal += (basePrice + surcharge) * multiplier;
            }

            let foodSubtotal = 0;
            if (resolvedFoodItems && Array.isArray(resolvedFoodItems) && resolvedFoodItems.length > 0) {
                for (const item of resolvedFoodItems) {
                    const dbFood = await FoodItemRepository.findById(item.food_id || item.foodId);
                    if (dbFood) {
                        foodSubtotal += parseFloat(dbFood.price) * parseInt(item.quantity);
                    }
                }
            }

            const subtotal = ticketSubtotal + foodSubtotal;
            const total_price = subtotal;
            const expired_at = new Date(Date.now() + 5 * 60 * 1000);

            const booking = await BookingRepository.saveBooking({
                user_id,
                showtime_id: resolvedShowtimeId,
                subtotal,
                discount_amount: 0,
                total_price,
                status: 'PENDING',
                expired_at,
                notes: notes || ''
            }, transaction);

            const bookingId = (booking && typeof booking === 'object') ? (booking.booking_id || booking.id) : booking;

            await SeatRepository.saveTickets(bookingId, resolvedSeatIds, transaction);

            if (resolvedFoodItems && resolvedFoodItems.length > 0) {
                await FoodItemRepository.createFoodOrder(bookingId, resolvedFoodItems, transaction);
            }

            await transaction.commit();

            const fullBooking = await BookingRepository.findById(bookingId);
            return {
                booking: fullBooking,
                paymentLink: `/payments?booking_id=${bookingId}`,
                bookingSuccessDetails: fullBooking
            };
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async createBooking(bookingDetails) {
        const result = await this.processBooking(bookingDetails);
        return result.booking;
    }

    async getMyBookings(userId) {
        return await BookingRepository.findAll({ user_id: userId });
    }

    async getBookingDetails(bookingId) {
        const booking = await BookingRepository.findById(bookingId);
        if (!booking) throw new Error('Booking not found');
        return booking;
    }

    async cancelBooking(bookingId) {
        const transaction = await sequelize.transaction();
        try {
            const booking = await BookingRepository.findById(bookingId);
            if (!booking) throw new Error('Booking not found');

            // Check showtime start time
            const now = new Date();
            const showtime = booking.Showtime;
            if (showtime) {
                const startTime = new Date(showtime.start_time);
                if (now >= startTime) {
                    throw new Error('Booking cannot be canceled after showtime starts.'); // MSG13
                }
            }

            // Update booking status to CANCELLED
            await BookingRepository.update(bookingId, { status: 'CANCELLED' }, transaction);

            // Cancel/release tickets
            if (booking.TicketDetails) {
                for (const t of booking.TicketDetails) {
                    await TicketDetailRepository.update(t.ticket_id, { status: 'REFUNDED' }, transaction);
                }
            }

            // If there's an associated food order, cancel it too
            const foodOrders = await FoodOrderRepository.findAll({ booking_id: bookingId });
            for (const fo of foodOrders) {
                await FoodOrderRepository.update(fo.order_id, { status: 'CANCELLED' }, transaction);
            }

            await transaction.commit();

            try {
                const NotificationService = require('./NotificationService');
                await NotificationService.createNotification(
                    booking.user_id,
                    'Booking Cancelled',
                    `Your booking for "${showtime?.Movie?.title || 'Movie'}" (Booking ID: #${bookingId}) has been cancelled successfully.`
                );
            } catch (err) {
                console.error('Failed to create cancellation notification:', err.message);
            }

            return { message: 'Booking canceled successfully.' }; // MSG12
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async listAllBookings({ search, status }) {
        const whereClause = {};
        if (status) {
            whereClause.status = status;
        }

        const bookings = await BookingRepository.findAll(whereClause);

        if (search) {
            const searchLower = search.toLowerCase();
            return bookings.filter(b => {
                const emailMatch = b.User?.email?.toLowerCase().includes(searchLower);
                const nameMatch = b.User?.full_name?.toLowerCase().includes(searchLower);
                const movieMatch = b.Showtime?.Movie?.title?.toLowerCase().includes(searchLower);
                const idMatch = b.booking_id.toString() === search;
                return emailMatch || nameMatch || movieMatch || idMatch;
            });
        }

        return bookings;
    }

    async validateTicket({ ticket_id, qr_code }) {
        const transaction = await sequelize.transaction();
        try {
            let ticket = null;

            if (ticket_id) {
                ticket = await TicketDetailRepository.findById(ticket_id);
            } else if (qr_code) {
                // Try finding by exact qr_code first
                ticket = await TicketDetailRepository.findByQrCode(qr_code);

                // If not found, check if it's numeric and matches ticket_id
                if (!ticket && /^\d+$/.test(qr_code)) {
                    ticket = await TicketDetailRepository.findById(parseInt(qr_code));
                }

                // If not found, try searching by TICKET_VALID_<booking_id>
                if (!ticket) {
                    const match = qr_code.match(/TICKET_VALID_(\d+)/i);
                    if (match) {
                        const bookingId = parseInt(match[1]);
                        const booking = await BookingRepository.findById(bookingId);
                        if (booking && booking.TicketDetails && booking.TicketDetails.length > 0) {
                            ticket = await TicketDetailRepository.findById(booking.TicketDetails[0].ticket_id);
                        }
                    }
                }
            }


            if (!ticket) {
                throw new Error('Invalid ticket.'); // MSG17
            }

            if (ticket.Booking?.status !== 'PAID') {
                throw new Error('Ticket is associated with an unpaid booking.');
            }

            if (ticket.status === 'USED') {
                throw new Error('Ticket has already been used.'); // MSG18
            }

            if (ticket.status === 'REFUNDED') {
                throw new Error('Ticket has been refunded/cancelled.');
            }

            // Update ticket status to USED
            await TicketDetailRepository.update(ticket.ticket_id, { status: 'USED' }, transaction);
            await transaction.commit();

            return {
                message: 'Ticket validated successfully.', // MSG19
                ticket: {
                    id: ticket.ticket_id,
                    movie_title: ticket.Booking?.Showtime?.Movie?.title || 'Unknown Movie',
                    start_time: ticket.Booking?.Showtime?.start_time || new Date(),
                    room_name: ticket.Booking?.Showtime?.Room?.room_name || 'Unknown Room',
                    customer_name: ticket.Booking?.User?.full_name || 'Anonymous',
                    final_price: ticket.final_price,
                    status: 'USED'
                }
            };
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }
}

module.exports = new BookingService();

