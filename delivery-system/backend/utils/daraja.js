// backend/utils/daraja.js
const axios = require('axios');

async function getAccessToken() {
  const url = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';
  const auth = Buffer.from(`${process.env.SAFARICOM_CONSUMER_KEY}:${process.env.SAFARICOM_CONSUMER_SECRET}`).toString('base64');
  const res = await axios.get(url, { headers: { Authorization: `Basic ${auth}` }});
  return res.data.access_token;
}

function getTimestamp() {
  const d = new Date();
  const y = d.getFullYear();
  const M = String(d.getMonth() + 1).padStart(2, '0');
  const D = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${y}${M}${D}${h}${m}${s}`;
}

function getPassword(shortcode, passkey, timestamp) {
  const data = `${shortcode}${passkey}${timestamp}`;
  return Buffer.from(data).toString('base64');
}

async function lipaNaMpesaSTKPush(phoneNumber, amount, accountReference, transactionDesc, callbackUrl) {
  const token = await getAccessToken();
  const timestamp = getTimestamp();
  const password = getPassword(process.env.SAFARICOM_SHORTCODE, process.env.SAFARICOM_PASSKEY, timestamp);
  const url = 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest';
  const body = {
    BusinessShortCode: process.env.SAFARICOM_SHORTCODE,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: amount,
    PartyA: phoneNumber,
    PartyB: process.env.SAFARICOM_SHORTCODE,
    PhoneNumber: phoneNumber,
    CallBackURL: callbackUrl,
    AccountReference: accountReference,
    TransactionDesc: transactionDesc
  };
  const res = await axios.post(url, body, { headers: { Authorization: `Bearer ${token}` }});
  return res.data;
}

module.exports = { lipaNaMpesaSTKPush, getAccessToken };
