const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cors = require('cors');

const app = express();
app.use(cors({
  origin: ['https://rockieslimoservice.com', 'https://www.rockieslimoservice.com']
}));
app.use(express.json());

app.post('/create-checkout-session', async (req, res) => {
  try {
    const { pickupLocation, dropoffLocation, passengers, date, amount } = req.body;
    console.log('Received booking:', req.body);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'cad',
          product_data: {
            name: `Rocky Limo: ${pickupLocation} to ${dropoffLocation}`,
            description: `${passengers} passenger(s) on ${date}`,
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: 'https://rockieslimoservice.com',
      cancel_url: 'https://rockieslimoservice.com',
    });

    console.log('Session created:', session.id);
    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));