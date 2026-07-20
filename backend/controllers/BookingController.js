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
}

module.exports = new BookingController();
