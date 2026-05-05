// ══════════════════════════════════════════════════════════════════
// functions/index.js — MyKey Music Labs
// ══════════════════════════════════════════════════════════════════
//
// Cloud Functions:
//   1. handleMayarWebhook  — POST dari Mayar saat payment.received
//      → Cari user by email → set membershipTier + membershipExpiry
//
// Deploy:
//   firebase deploy --only functions
//
// Webhook URL setelah deploy (daftarkan di Mayar Dashboard → Integration → Webhook):
//   https://us-central1-mykey-music-labs.cloudfunctions.net/handleMayarWebhook
//
// ══════════════════════════════════════════════════════════════════

const { onRequest } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();
const db = getFirestore();

// ── Mapping: productName di Mayar → tier + durasi hari ──────────────────────
// Sesuaikan dengan nama persis produk di Mayar Dashboard kamu.
// Pencocokan pakai .toLowerCase().includes() — tidak case-sensitive.
const PRODUCT_TIER_MAP = [
  { keywords: ['1 bulan', '4 week', 'monthly'],  tier: 'monthly',  days: 30 },
  { keywords: ['2 minggu', '2 week', 'weekly2'],  tier: 'weekly2',  days: 14 },
  { keywords: ['1 minggu', '1 week', 'weekly1'],  tier: 'weekly1',  days: 7  },
  { keywords: ['es krim', 'icecream', '5 game'],  tier: 'icecream', days: 30 },
];

// ── Helper: detect tier dari nama produk Mayar ───────────────────────────────
function detectTier(productName) {
  if (!productName) return null;
  const lower = productName.toLowerCase();
  for (const entry of PRODUCT_TIER_MAP) {
    if (entry.keywords.some(kw => lower.includes(kw))) {
      return { tier: entry.tier, days: entry.days };
    }
  }
  return null;
}

// ── Helper: hitung expiry date ───────────────────────────────────────────────
function calcExpiry(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 59, 0);
  return d.toISOString();
}

// ── Main webhook handler ─────────────────────────────────────────────────────
exports.handleMayarWebhook = onRequest(
  { region: 'us-central1', cors: false },
  async (req, res) => {

    // Hanya terima POST
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const body = req.body;
    console.log('[MayarWebhook] Incoming event:', JSON.stringify(body));

    try {
      // ── 1. Ambil event type ────────────────────────────────────
      const eventType = body?.event?.received || body?.event || '';

      // Hanya proses payment.received
      if (eventType !== 'payment.received') {
        console.log('[MayarWebhook] Ignored event:', eventType);
        return res.status(200).json({ ok: true, ignored: true, event: eventType });
      }

      // ── 2. Ambil data transaksi ────────────────────────────────
      const data          = body?.data || {};
      const customerEmail = (data.customerEmail || '').toLowerCase().trim();
      const productName   = data.productName || '';
      const amount        = data.amount || 0;
      const transactionId = data.id || '';

      if (!customerEmail) {
        console.error('[MayarWebhook] Missing customerEmail');
        return res.status(400).json({ error: 'Missing customerEmail' });
      }

      // ── 3. Detect tier dari nama produk ────────────────────────
      const tierInfo = detectTier(productName);
      if (!tierInfo) {
        console.warn('[MayarWebhook] Produk tidak dikenali:', productName);
        // Tetap return 200 agar Mayar tidak retry terus
        return res.status(200).json({
          ok: false,
          warning: 'Produk tidak dikenali: ' + productName,
          tip: 'Tambahkan keyword produk di PRODUCT_TIER_MAP di functions/index.js'
        });
      }

      console.log(`[MayarWebhook] ${customerEmail} → ${tierInfo.tier} (${tierInfo.days} hari) | ${productName}`);

      // ── 4. Cari user di Firestore by email ────────────────────
      const usersRef = db.collection('users');
      const snapshot = await usersRef
        .where('email', '==', customerEmail)
        .limit(1)
        .get();

      if (snapshot.empty) {
        console.warn('[MayarWebhook] User tidak ditemukan untuk email:', customerEmail);
        // Simpan ke collection webhookUnmatched untuk di-review admin
        await db.collection('webhookUnmatched').add({
          customerEmail,
          productName,
          amount,
          transactionId,
          receivedAt: FieldValue.serverTimestamp(),
          reason: 'User tidak ditemukan di Firestore',
        });
        return res.status(200).json({
          ok: false,
          warning: 'User tidak ditemukan',
          email: customerEmail,
          saved: 'webhookUnmatched'
        });
      }

      // ── 5. Update Firestore user ──────────────────────────────
      const userDoc     = snapshot.docs[0];
      const currentData = userDoc.data();
      const expiry      = calcExpiry(tierInfo.days);

      await userDoc.ref.update({
        membershipTier:    tierInfo.tier,
        membershipExpiry:  expiry,
        lastPaymentAt:     FieldValue.serverTimestamp(),
        lastPaymentAmount: amount,
        lastProductName:   productName,
        lastTransactionId: transactionId,
      });

      console.log(`[MayarWebhook] ✅ Updated ${customerEmail}: ${currentData.membershipTier || 'free'} → ${tierInfo.tier}, expiry: ${expiry}`);

      // ── 6. Simpan log transaksi ────────────────────────────────
      await db.collection('paymentLogs').add({
        userId:        userDoc.id,
        userEmail:     customerEmail,
        userName:      currentData.name || '',
        productName,
        tierBefore:    currentData.membershipTier || 'free',
        tierAfter:     tierInfo.tier,
        expiryAfter:   expiry,
        amount,
        transactionId,
        source:        'mayar_webhook',
        processedAt:   FieldValue.serverTimestamp(),
      });

      return res.status(200).json({
        ok: true,
        email:   customerEmail,
        tier:    tierInfo.tier,
        expiry,
        message: `Membership ${tierInfo.tier} aktif hingga ${expiry}`,
      });

    } catch (err) {
      console.error('[MayarWebhook] Error:', err);
      return res.status(500).json({ error: err.message });
    }
  }
);
