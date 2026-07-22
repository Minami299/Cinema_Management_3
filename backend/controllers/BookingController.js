const BookingService = require('../services/BookingService');

class BookingController {
    async getShowtimes(req, res, next) {
        try {
            const movieId = req.query.movieId || req.query.movie_id || req.params.movieId;
            const showtimes = await BookingService.getShowtimes(movieId);
            res.json(showtimes);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getAvailableSeats(req, res, next) {
        try {
            const showtimeId = req.params.showtimeId || req.params.id || req.query.showtimeId;
            const seats = await BookingService.getAvailableSeats(showtimeId);
            res.json(seats);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async validateSeats(req, res, next) {
        try {
            const seatIds = req.body.seatIds || req.body.seat_ids;
            const showtimeId = req.body.showtimeId || req.body.showtime_id;
            const result = await BookingService.checkSeatAvailability(seatIds, showtimeId);
            res.json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getFoodMenu(req, res, next) {
        try {
            const menu = await BookingService.getFoodMenu();
            res.json(menu);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async createBooking(req, res, next) {
        try {
            const result = await BookingService.processBooking({
                ...req.body,
                user_id: req.user ? (req.user.user_id || req.user.id) : null
            });
            res.status(201).json({
                message: 'Booking information saved successfully.',
                booking: result.booking,
                paymentLink: result.paymentLink,
                bookingSuccessDetails: result.bookingSuccessDetails
            });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getMyBookings(req, res, next) {
        try {
            const userId = req.user ? (req.user.user_id || req.user.id) : null;
            if (!userId) throw new Error('User not authenticated.');
            const bookings = await BookingService.getMyBookings(userId);
            res.json(bookings);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getBookingDetails(req, res, next) {
        try {
            const bookingId = req.params.id;
            const booking = await BookingService.getBookingDetails(bookingId);
            res.json(booking);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async cancelBooking(req, res, next) {
        try {
            const bookingId = req.params.id;
            const result = await BookingService.cancelBooking(bookingId);
            res.json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async listAllBookings(req, res, next) {
        try {
            const { search, status } = req.query;
            const bookings = await BookingService.listAllBookings({ search, status });
            res.json(bookings);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async validateTicket(req, res, next) {
        try {
            const { ticket_id, qr_code } = req.body;
            const result = await BookingService.validateTicket({ ticket_id, qr_code });
            res.json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = new BookingController();

