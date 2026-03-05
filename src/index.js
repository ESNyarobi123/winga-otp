/**
 * Winga-otp: WhatsApp OTP sender (Baileys).
 * Run: npm start → QR code itatokea → scan na WhatsApp → kisha server inaweza kutuma OTP.
 */

import express from 'express';
import { connectWhatsApp, getSocket, getIsConnected, whenReady } from './handle.js';

const app = express();
app.use(express.json());

const WINGA_OTP_API_KEY = process.env.WINGA_OTP_API_KEY || '';

function checkApiKey(req, res, next) {
  if (!WINGA_OTP_API_KEY) return next();
  const key = req.headers['x-api-key'];
  if (key !== WINGA_OTP_API_KEY) {
    console.log('[winga-otp] 401 – invalid or missing X-API-Key');
    return res.status(401).json({ ok: false, error: 'Invalid or missing API key' });
  }
  next();
}

// JID: digits only, international format. Tanzania 0XX → 255XX
function getJid(phone) {
  let digits = String(phone).replace(/\D/g, '');
  if (!digits || digits.length < 10) return null;
  // Tanzania: 0678165524 → 255678165524
  if (digits.startsWith('0') && digits.length === 10) {
    digits = '255' + digits.slice(1);
  }
  return digits.includes('@') ? digits : digits + '@s.whatsapp.net';
}

// ─── Test: tuma ujumbe wowote kwa namba (manual, bila API key) ─────────────────
// Jaribu: curl "http://localhost:3100/test-send?phone=0678165524&text=Test+OTP+123456"
app.get('/test-send', async (req, res) => {
  const phone = req.query.phone || '0678165524';
  const text = req.query.text || 'Winga test — OTP: 123456';
  const jid = getJid(phone);
  if (!jid) {
    console.log('[test-send] Invalid phone:', phone);
    return res.status(400).json({ ok: false, error: 'Invalid phone. Use ?phone=0678165524&text=...' });
  }
  const sock = getSocket();
  const connected = getIsConnected();
  if (!sock || !connected) {
    console.log('[test-send] WhatsApp not connected');
    return res.status(503).json({ ok: false, error: 'WhatsApp haijaungani' });
  }
  try {
    await sock.sendMessage(jid, { text });
    console.log('[test-send] Sent to', jid, ':', text.substring(0, 40) + '...');
    res.json({ ok: true, sent: true, to: phone, message: text.substring(0, 50) + '...' });
  } catch (e) {
    console.error('[test-send] Failed:', e.message);
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.post('/send-otp', checkApiKey, async (req, res) => {
  const { phone, code, expiryMinutes = 10, appName = 'Winga' } = req.body || {};
  console.log('[winga-otp] POST /send-otp RECEIVED — phone:', phone, 'code:', code ? '****' : null);
  if (!phone || !code) {
    return res.status(400).json({ ok: false, error: 'phone and code required' });
  }

  const jid = getJid(phone);
  if (!jid) {
    console.error('Invalid phone for WhatsApp:', phone);
    return res.status(400).json({ ok: false, error: 'Invalid phone number' });
  }

  const sock = getSocket();
  const connected = getIsConnected();
  if (!sock || !connected) {
    console.error('WhatsApp not connected — cannot send to', jid);
    return res.status(503).json({
      ok: false,
      error: 'WhatsApp haijaungani. Scan QR kwanza (npm start), kisha subiri "WhatsApp imeungana".',
    });
  }

  const text = `${appName} — Your verification code: *${code}*\n\nThis code expires in ${expiryMinutes} minutes. Do not share it.`;
  try {
    await sock.sendMessage(jid, { text });
    console.log('[winga-otp] WhatsApp OTP SENT to', jid);
    res.json({ ok: true, sent: true });
  } catch (e) {
    console.error('[winga-otp] Send OTP FAILED to', jid, '—', e.message);
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    whatsapp: getIsConnected() ? 'connected' : 'disconnected',
  });
});

const PORT = process.env.PORT || 3100;

console.log('Winga-otp: Inaanza...');
console.log('Kama QR haionekani na "Connection Failure" inaendelea: futa folder auth_info, kisha npm start tena.\n');

connectWhatsApp()
  .then(() => Promise.race([whenReady, new Promise((r) => setTimeout(r, 20000))]))
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Winga-otp server: http://localhost:${PORT}`);
      console.log('  POST /send-otp  — backend inatumia hii');
      console.log('  GET  /test-send?phone=0678165524&text=Jaribu+hi — tuma manual (ona logs hapa)');
    });
  })
  .catch((err) => {
    console.error('WhatsApp connect failed:', err);
    process.exit(1);
  });
