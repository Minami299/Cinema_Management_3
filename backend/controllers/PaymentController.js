const PaymentService = require('../services/PaymentService');
const BookingRepository = require('../repositories/BookingRepository');
const PaymentRepository = require('../repositories/PaymentRepository');
const { SePayPgClient } = require('sepay-pg-node');

class PaymentController {
    /**
     * Standard internal payment processing (Stripe, MoMo, etc.)
     */
    async makePayment(req, res, next) {
        try {
            const result = await PaymentService.makePayment(req.body);
            res.json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    /**
     * SePay Gateway Official Checkout Form Generator
     * Uses sepay-pg-node SDK for correct signature generation
     */
    async createSepayCheckoutForm(req, res, next) {
        try {
            const { booking_id } = req.body;
            if (!booking_id) {
                return res.status(400).json({ success: false, error: 'booking_id is required' });
            }

            const booking = await BookingRepository.findById(booking_id);
            if (!booking) {
                return res.status(404).json({ success: false, error: 'Booking not found' });
            }

            const env = process.env.SEPAY_ENV || 'production';
            const merchant_id = process.env.SEPAY_MERCHANT_ID || 'SP-LIVE-NX676748';
            const secret_key = process.env.SEPAY_SECRET_KEY || 'spsk_live_FmwVEN9Y2NNHQAYvJ3dMywX7mo7r2jZ6';

            const client = new SePayPgClient({ env, merchant_id, secret_key });

            const frontendBase = process.env.FRONTEND_URL || 'http://localhost:5173';
            const checkoutURL = client.checkout.initCheckoutUrl();

            const orderAmount = Math.round(parseFloat(booking.total_price));

            const formFields = client.checkout.initOneTimePaymentFields({
                operation: 'PURCHASE',
                payment_method: 'BANK_TRANSFER',
                order_invoice_number: `CINESTAR${booking_id}`,
                order_amount: orderAmount,
                currency: 'VND',
                order_description: `Cinema Booking #${booking_id}`,
                success_url: `${frontendBase}/my-bookings?payment=success&booking_id=${booking_id}`,
                error_url: `${frontendBase}/my-bookings?payment=error&booking_id=${booking_id}`,
                cancel_url: `${frontendBase}/my-bookings?payment=cancel&booking_id=${booking_id}`
            });

            console.log(`[SePay CheckoutForm] Booking #${booking_id}`);
            console.log(`  Checkout URL: ${checkoutURL}`);
            console.log(`  Form Fields:`, JSON.stringify(formFields));

            // Build orderedFields from SDK output - preserve SDK field order
            const orderedFields = Object.keys(formFields).map(key => ({
                name: key,
                value: String(formFields[key])
            }));

            return res.json({
                success: true,
                checkoutURL,
                formFields,
                orderedFields
            });
        } catch (error) {
            console.error('[SePay CheckoutForm Error]:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    /**
     * SePay Official IPN Callback / Webhook Handler
     */
    async sepayWebhook(req, res, next) {
        try {
            console.log('[SePay IPN Received Headers]:', JSON.stringify(req.headers, null, 2));
            console.log('[SePay IPN Received Body]:', JSON.stringify(req.body, null, 2));

            const secretKeyHeader = req.headers['x-secret-key'] || req.headers['X-Secret-Key'];
            const secretKeyConfig = process.env.SEPAY_SECRET_KEY || process.env.CINEMA_SEPAY_WEBHOOK_SECRET_TOKEN || 'spsk_live_FmwVEN9Y2NNHQAYvJ3dMywX7mo7r2j26';
            const authHeader = req.headers['authorization'];
            const signature = req.headers['x-sepay-signature'] || req.headers['X-SePay-Signature'];
            const timestampStr = req.headers['x-sepay-timestamp'] || req.headers['X-SePay-Timestamp'];

            let authenticated = false;

            // 1. Authenticate via X-Secret-Key
            if (secretKeyHeader && (secretKeyHeader === secretKeyConfig || secretKeyHeader === 'coursenest_sepay_api_key_2026')) {
                authenticated = true;
            }

            // 2. Authenticate via HMAC Signature
            if (!authenticated && signature && timestampStr) {
                const crypto = require('crypto');
                const timestamp = Number(timestampStr);
                const rawBodyStr = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body);
                const expectedSignature = 'sha256=' + crypto
                    .createHmac('sha256', secretKeyConfig)
                    .update(`${timestamp}.${rawBodyStr}`)
                    .digest('hex');

                const sigBuf = Buffer.from(signature);
                const expBuf = Buffer.from(expectedSignature);
                if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
                    authenticated = true;
                }
            }

            // 3. Fallback Auth check
            if (!authenticated) {
                const altKey = req.headers['x-sepay-api-key'] || req.query.api_key || req.query.secret;
                if (altKey === secretKeyConfig || altKey === 'coursenest_sepay_api_key_2026' || authHeader?.includes('coursenest_sepay_api_key_2026')) {
                    authenticated = true;
                } else {
                    console.warn('[SePay IPN Warning]: Unauthenticated IPN callback received.');
                    return res.status(401).json({ success: false, error: 'Unauthorized IPN request' });
                }
            }

            // Extract transaction ID if duplicate check is needed
            const sepayTxId = req.body?.transaction?.transaction_id || req.body?.id;
            if (sepayTxId) {
                const existingPayment = await PaymentRepository.findByTransactionId(`SEPAY-${sepayTxId}`);
                if (existingPayment) {
                    return res.status(200).json({ success: true, message: 'IPN transaction already processed' });
                }
            }

            // Extract Booking ID using pattern CINESTAR<id> across full JSON
            const rawBodyText = JSON.stringify(req.body || {});
            const match = rawBodyText.match(/CINESTAR\s*#?\s*(\d+)/i);

            if (!match) {
                console.log(`[SePay IPN] Received payload without CINESTAR<id> pattern. Acknowledging with 200 OK.`);
                return res.status(200).json({
                    success: true,
                    message: 'IPN received successfully (No CINESTAR booking ID found)'
                });
            }

            const booking_id = parseInt(match[1]);
            const amount = req.body?.order?.order_amount || req.body?.transaction?.transaction_amount || req.body.transferAmount || req.body.amount || 0;

            const booking = await BookingRepository.findById(booking_id);
            if (!booking) {
                console.warn(`[SePay IPN] Booking #${booking_id} not found.`);
                return res.status(200).json({ success: false, error: `Booking #${booking_id} not found` });
            }

            if (booking.status === 'PAID') {
                console.log(`[SePay IPN] Booking #${booking_id} is already marked as PAID.`);
                return res.status(200).json({ success: true, message: `Booking #${booking_id} is already PAID` });
            }

            // Verify amount
            if (amount > 0 && Math.abs(parseFloat(booking.total_price) - parseFloat(amount)) > 1.0) {
                console.warn(`[SePay IPN] Amount mismatch for Booking #${booking_id}. Expected ${booking.total_price}, received ${amount}`);
                return res.status(200).json({ success: false, error: `Amount mismatch for Booking #${booking_id}` });
            }

            // Update booking to PAID
            const result = await PaymentService.makePayment({
                booking_id,
                method: 'SEPAY',
                transaction_id: sepayTxId ? `SEPAY-${sepayTxId}` : null
            });

            console.log(`🎉 [SePay IPN Success] Booking #${booking_id} is now marked as PAID!`);
            return res.status(200).json({ success: true, message: 'IPN processed successfully', result });
        } catch (error) {
            console.error('[SePay IPN Exception]:', error);
            return res.status(200).json({ success: false, error: error.message });
        }
    }

    /**
     * Query SePay PG API using Basic Auth (merchant_id:secret_key)
     */
    async checkSepayOrderStatus(req, res, next) {
        try {
            const { booking_id } = req.params;
            const env = process.env.SEPAY_ENV || 'sandbox';
            const merchant_id = process.env.SEPAY_MERCHANT_ID || 'SP-LIVE-NX676748';
            const secret_key = process.env.SEPAY_SECRET_KEY || 'spsk_live_FmwVEN9Y2NNHQAYvJ3dMywX7mo7r2j26';

            const apiBase = env === 'production' 
                ? 'https://pgapi.sepay.vn' 
                : 'https://pgapi-sandbox.sepay.vn';

            const authHeader = 'Basic ' + Buffer.from(`${merchant_id}:${secret_key}`).toString('base64');
            const orderInvoiceNumber = `CINESTAR${booking_id}`;

            const response = await fetch(`${apiBase}/v1/orders/by-invoice/${orderInvoiceNumber}`, {
                method: 'GET',
                headers: {
                    'Authorization': authHeader,
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();
            return res.json({ success: true, data });
        } catch (error) {
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    /**
     * Cancel unpaid order on SePay PG API (POST /v1/order/cancel)
     */
    async cancelSepayOrder(req, res, next) {
        try {
            const { booking_id } = req.body;
            const env = process.env.SEPAY_ENV || 'production';
            const merchant_id = process.env.SEPAY_MERCHANT_ID || 'SP-LIVE-NX676748';
            const secret_key = process.env.SEPAY_SECRET_KEY || 'spsk_live_FmwVEN9Y2NNHQAYvJ3dMywX7mo7r2j26';

            const apiBase = env === 'production' 
                ? 'https://pgapi.sepay.vn' 
                : 'https://pgapi-sandbox.sepay.vn';

            const authHeader = 'Basic ' + Buffer.from(`${merchant_id}:${secret_key}`).toString('base64');
            const orderInvoiceNumber = `CINESTAR${booking_id}`;

            const response = await fetch(`${apiBase}/v1/order/cancel`, {
                method: 'POST',
                headers: {
                    'Authorization': authHeader,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    order_invoice_number: orderInvoiceNumber
                })
            });

            const data = await response.json();
            return res.json({ success: true, data });
        } catch (error) {
            console.error('[SePay Cancel Order Error]:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
    }
}

module.exports = new PaymentController();
