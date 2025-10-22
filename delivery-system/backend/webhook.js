// webhook.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const app = express();

app.use(bodyParser.json()); // parse JSON body

app.post('/mpesa/callback', (req, res) => {
  console.log('Received M-Pesa callback payload:');
  console.log(JSON.stringify(req.body, null, 2));

  // quick basic checks
  const callback = req.body?.Body?.stkCallback;
  if (callback) {
    console.log('CheckoutRequestID:', callback.CheckoutRequestID || callback.CheckoutRequestID);
    console.log('ResultCode:', callback.ResultCode);
    console.log('ResultDesc:', callback.ResultDesc);
  }

  // respond 200 immediately so Daraja knows we got it
  res.status(200).send('OK');
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Webhook listening on http://localhost:${port}`));
