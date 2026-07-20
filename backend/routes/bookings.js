const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/BookingController');
const { protect } = require('../middlewares/auth');

router.get('/showtimes', BookingController.getShowtimes);
router.get('/available-seats/:showtimeId', BookingController.getAvailableSeats);
router.post('/validate-seats', BookingController.validateSeats);
router.get('/food-menu', BookingController.getFoodMenu);
router.post('/', protect, BookingController.createBooking);

module.exports = router;
