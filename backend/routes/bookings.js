const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/BookingController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/showtimes', BookingController.getShowtimes);
router.get('/available-seats/:showtimeId', BookingController.getAvailableSeats);
router.post('/validate-seats', BookingController.validateSeats);
router.get('/food-menu', BookingController.getFoodMenu);

// Added routes matching frontend API calls
router.get('/my-bookings', protect, BookingController.getMyBookings);
router.post('/validate-ticket', protect, authorize('STAFF', 'MANAGER', 'ADMIN'), BookingController.validateTicket);
router.get('/:id', protect, BookingController.getBookingDetails);
router.post('/:id/cancel', protect, BookingController.cancelBooking);
router.get('/', protect, authorize('STAFF', 'MANAGER', 'ADMIN'), BookingController.listAllBookings);
router.post('/', protect, BookingController.createBooking);

module.exports = router;

