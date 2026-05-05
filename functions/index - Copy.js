const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const midtransClient = require("midtrans-client");

admin.initializeApp();

const MIDTRANS_SERVER_KEY = defineSecret("MIDTRANS_SERVER_KEY");

// ── Tier Config (durasi dalam hari) ───────────────────────────────────────────
const TIER_DAYS = {
  icecream: 30,  // Traktir Es Krim
  weekly1:  7,   // 1 Minggu
  weekly2:  14,  // 2 Minggu
  monthly:  30,  // 1 Bulan
  // Legacy tiers
  paket1:   30,
  paket3:   30,
  premium:  365,
};

const TIER_LABELS = {
  icecream: "Traktir Es Krim 🍦",
  weekly1:  "Membership 1 Minggu",
  weekly2:  "Membership 2 Minggu",
  monthly:  "Membership 1 Bulan",
};

const TIER_PRICES = {
  icecream: 19900,
  weekly1:  44900,
  weekly2:  74900,
  monthly:  99900,
};

// ── Helper CORS ───────────────────────────────────────────────────────────────
function setCors(res) {
  res.set("Access-Control-Allow-Origin", "https://mykey-music-labs.web.app");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
}

// ── 1. Create Transaction ─────────────────────────────────────────────────────
exports.createTransaction = onRequest(
  { secrets: [MIDTRANS_SERVER_KEY] },
  async (req, res) => {
    setCors(res);
    if (req.method === "OPTIONS") return res.status(204).send("");
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

    try {
      const { userId, plan, amount, idToken } = req.body;

      if (!userId || !plan || !amount) {
        return res.status(400).json({ error: "userId, plan, dan amount wajib diisi." });
      }

      // Validasi tier
      if (!TIER_DAYS[plan]) {
        return res.status(400).json({ error: "Tier tidak valid: " + plan });
      }

      // Verifikasi idToken
      let decodedToken;
      try {
        decodedToken = await admin.auth().verifyIdToken(idToken);
      } catch (e) {
        return res.status(401).json({ error: "Token tidak valid." });
      }
      if (decodedToken.uid !== userId) {
        return res.status(403).json({ error: "User tidak cocok." });
      }

      // Ambil data user dari Firestore
      const db = admin.firestore();
      const userSnap = await db.collection("users").doc(userId).get();
      if (!userSnap.exists) return res.status(404).json({ error: "User tidak ditemukan." });
      const userData = userSnap.data();

      // Buat orderId unik
      const orderId = `mykey-${plan}-${userId.slice(0,8)}-${Date.now()}`;

      // Simpan pending order ke Firestore
      await db.collection("users").doc(userId).update({
        pendingOrderId:   orderId,
        pendingPlanType:  plan,
        membershipPendingConfirm: true,
      });

      // Buat Snap token Midtrans
      const snap = new midtransClient.Snap({
        isProduction: true,
        serverKey: MIDTRANS_SERVER_KEY.value(),
      });

      const parameter = {
        transaction_details: {
          order_id:     orderId,
          gross_amount: amount,
        },
        customer_details: {
          first_name: userData.name || "Member",
          email:      userData.email || decodedToken.email || "noreply@mykey.id",
        },
        item_details: [{
          id:       plan,
          price:    amount,
          quantity: 1,
          name:     TIER_LABELS[plan] || plan,
        }],
      };

      const transaction = await snap.createTransaction(parameter);
      return res.status(200).json({ token: transaction.token, orderId });

    } catch (error) {
      console.error("createTransaction error:", error);
      return res.status(500).json({ error: error.message });
    }
  }
);

// ── 2. Handle Notification (Webhook dari Midtrans) ────────────────────────────
exports.handleNotification = onRequest(
  { secrets: [MIDTRANS_SERVER_KEY] },
  async (req, res) => {
    try {
      const snap = new midtransClient.Snap({
        isProduction: true,
        serverKey: MIDTRANS_SERVER_KEY.value(),
      });

      const notification = await snap.transaction.notification(req.body);
      const { order_id, transaction_status, fraud_status } = notification;

      console.log(`Notification: order=${order_id}, status=${transaction_status}, fraud=${fraud_status}`);

      const db = admin.firestore();

      // Cari user berdasarkan pendingOrderId
      const usersSnap = await db.collection("users")
        .where("pendingOrderId", "==", order_id)
        .limit(1)
        .get();

      if (usersSnap.empty) {
        console.log("User tidak ditemukan untuk order:", order_id);
        return res.status(200).json({ status: "ok" });
      }

      const userDoc  = usersSnap.docs[0];
      const uid      = userDoc.id;
      const userData = userDoc.data();
      const plan     = userData.pendingPlanType;

      // Tentukan apakah pembayaran berhasil
      const isPaid =
        (transaction_status === "capture" && fraud_status === "accept") ||
        transaction_status === "settlement";

      if (isPaid && plan && TIER_DAYS[plan]) {
        // Hitung expiry sesuai durasi tier
        const days   = TIER_DAYS[plan];
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + days);

        const updateData = {
          membershipTier:            plan,
          membershipExpiry:          expiry.toISOString(),
          membershipPendingConfirm:  false,
          pendingOrderId:            admin.firestore.FieldValue.delete(),
          pendingPlanType:           admin.firestore.FieldValue.delete(),
        };

        // Ice cream: simpan list 5 gate games sebagai "unlockedGames" (informasi saja)
        // Full member: tidak perlu unlockedGames — akses berdasarkan tier + expiry
        if (plan === "icecream") {
          updateData.iceCreamExpiry = expiry.toISOString();
        }

        await db.collection("users").doc(uid).update(updateData);
        console.log(`User ${uid} upgraded to "${plan}" (expires: ${expiry.toISOString()})`);
      }

      return res.status(200).json({ status: "ok" });

    } catch (error) {
      console.error("handleNotification error:", error);
      return res.status(500).json({ error: error.message });
    }
  }
);
