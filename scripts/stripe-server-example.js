// Example Node/Express server for Stripe Checkout (test mode)
// Install: npm install express stripe body-parser cors
// Run with: STRIPE_SECRET_KEY=sk_test_... node scripts/stripe-server-example.js

const express = require('express');
const Stripe = require('stripe');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const stripe = Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_YOUR_KEY');

app.post('/create-checkout-session', async (req, res) => {
  const { product, amount, customerName, customerEmail } = req.body;
  // Amount should be validated and converted to cents
  // For demo we parse amount like "$800" or "800" and convert
  let cents = 0;
  const m = (amount || '').replace(/[^0-9.]/g, '');
  cents = Math.round((parseFloat(m) || 0) * 100);

  try {
    if (cents <= 0) return res.status(400).json({ error: 'Invalid amount' });
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price_data: { currency: 'usd', product_data: { name: product || 'Product' }, unit_amount: cents }, quantity: 1 }],
      mode: 'payment',
      customer_email: customerEmail || undefined,
      success_url: 'https://your-site.example/success.html?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'https://your-site.example/cancel.html'
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(4242, () => console.log('Stripe example server listening on :4242'));
