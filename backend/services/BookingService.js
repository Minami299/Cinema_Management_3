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
            const expired_at = new Date(Date.now() + 15 * 60 * 1000);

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
}

module.exports = new BookingService();
