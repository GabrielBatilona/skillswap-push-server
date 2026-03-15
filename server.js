const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ── Initialize Firebase Admin from environment variable ──────
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// ── Health check ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'SkillSwap Push Server running ✅' });
});

// ── Send push notification endpoint ──────────────────────────
app.post('/send-notification', async (req, res) => {
  try {
    const { token, title, body, data } = req.body;

    if (!token || !title || !body) {
      return res.status(400).json({ error: 'token, title, body are required' });
    }

    const message = {
      token,
      notification: { title, body },
      android: {
        priority: 'high',
        notification: {
          channelId: 'skillswap_channel',
          sound: 'default',
        },
      },
      data: data || {},
    };

    const response = await admin.messaging().send(message);
    res.json({ success: true, messageId: response });
  } catch (error) {
    console.error('FCM Error:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Push server running on port ${PORT}`);
});
