const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/PaymentController');
const { protect } = require('../middlewares/auth');

// Make internal payment (MoMo, Stripe, etc.)
router.post('/', protect, PaymentController.makePayment);

// Generate SePay Gateway Official Checkout Form (SDK sepay-pg-node)
router.post('/sepay-checkout-form', protect, PaymentController.createSepayCheckoutForm);

// Query SePay PG API directly using Basic Auth
router.get('/sepay-order-status/:booking_id', protect, PaymentController.checkSepayOrderStatus);
router.post('/sepay-cancel-order', protect, PaymentController.cancelSepayOrder);

// SePay Official IPN Callback / Webhook Endpoint
router.get('/sepay-webhook', (req, res) => {
    res.json({ success: true, message: 'SePay IPN Endpoint Active' });
});
router.post('/sepay-webhook', PaymentController.sepayWebhook);

module.exports = router;
