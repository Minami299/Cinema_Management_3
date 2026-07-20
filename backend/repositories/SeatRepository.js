const Seat = require('../models/Seat');
const Showtime = require('../models/Showtime');
const Booking = require('../models/Booking');
const TicketDetail = require('../models/TicketDetail');
const { Op } = require('sequelize');

class SeatRepository {
    async findAllByRoomId(roomId) {
        return await Seat.findAll({ where: { room_id: roomId } });
    }

    async findByIds(ids) {
        return await Seat.findAll({ where: { seat_id: ids } });
    }

    async findById(id) {
        return await Seat.findByPk(id);
    }

    async findAvailableSeats(showtimeId) {
        const showtime = await Showtime.findByPk(showtimeId);
        if (!showtime) throw new Error('Showtime not found');

        const seats = await Seat.findAll({ where: { room_id: showtime.room_id } });

        const now = new Date();
        const activeBookings = await Booking.findAll({
            where: {
                showtime_id: showtimeId,
                status: { [Op.in]: ['PAID', 'PENDING'] }
            },
            include: [{ model: TicketDetail }]
        });

        const bookedSeatIds = [];
        activeBookings.forEach(b => {
            if (b.status === 'PAID' || (b.status === 'PENDING' && new Date(b.expired_at) > now)) {
                if (b.TicketDetails) {
                    b.TicketDetails.forEach(t => {
                        if (t.status === 'VALID' || t.status === 'USED') {
                            bookedSeatIds.push(t.seat_id);
                        }
                    });
                }
            }
        });

        return seats.filter(s => !bookedSeatIds.includes(s.seat_id));
    }

    async checkSeatsStatus(seatIds, showtimeId) {
        if (!seatIds || !Array.isArray(seatIds) || seatIds.length === 0) return 0;
        const now = new Date();
        const activeBookings = await Booking.findAll({
            where: {
                showtime_id: showtimeId,
                status: { [Op.in]: ['PAID', 'PENDING'] }
            },
            include: [{
                model: TicketDetail,
                where: {
                    seat_id: { [Op.in]: seatIds },
                    status: { [Op.in]: ['VALID', 'USED'] }
                }
            }]
        });

        const validBookings = activeBookings.filter(b => {
            if (b.status === 'PAID') return true;
            return b.status === 'PENDING' && new Date(b.expired_at) > now;
        });

        let count = 0;
        validBookings.forEach(b => {
            if (b.TicketDetails) {
                count += b.TicketDetails.length;
            }
        });
        return count;
    }

    async saveTickets(bookingInput, seatIds, transaction) {
        let bookingObj = null;
        let bId = null;

        if (bookingInput && typeof bookingInput === 'object') {
            bookingObj = bookingInput;
            bId = bookingInput.booking_id || bookingInput.id;
        } else {
            bId = bookingInput;
            bookingObj = await Booking.findByPk(bId, { transaction });
        }

        const showtimeId = bookingObj ? bookingObj.showtime_id : null;
        const showtime = showtimeId ? await Showtime.findByPk(showtimeId, { transaction }) : null;
        const seats = await Seat.findAll({ where: { seat_id: seatIds }, transaction });

        const createdTickets = [];
        for (const seat of seats) {
            let multiplier = 1.0;
            if (seat.seat_type === 'VIP') multiplier = 1.2;
            else if (seat.seat_type === 'COUPLE') multiplier = 1.5;

            const basePrice = parseFloat(showtime ? showtime.base_price : 0);
            const surcharge = parseFloat(showtime ? showtime.price_surcharge : 0);
            const final_price = (basePrice + surcharge) * multiplier;

            const ticket = await TicketDetail.create({
                booking_id: bId,
                seat_id: seat.seat_id,
                final_price,
                status: 'VALID',
                qr_code: `TICKET-${showtimeId || 0}-${seat.seat_id}-${Math.floor(Math.random() * 100000)}`
            }, { transaction });
            createdTickets.push(ticket);
        }
        return createdTickets;
    }
}

module.exports = new SeatRepository();
