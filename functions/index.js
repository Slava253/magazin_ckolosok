const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

const DOMAIN = "kassa.local";

exports.createCashier = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Требуется вход");
  }

  // Проверка, что вызывает админ
  const caller = await admin.firestore().doc(`users/${context.auth.uid}`).get();
  if (!caller.exists || caller.data().role !== "admin") {
    throw new functions.https.HttpsError("permission-denied", "Только администратор");
  }

  const { login, password, shopId, name } = data || {};
  if (!/^[a-z0-9_-]{3,32}$/.test(login || "")) {
    throw new functions.https.HttpsError("invalid-argument", "Некорректный логин");
  }
  if (!password || password.length < 6) {
    throw new functions.https.HttpsError("invalid-argument", "Пароль минимум 6 символов");
  }

  const email = `${login.toLowerCase()}@${DOMAIN}`;

  let userRecord;
  try {
    userRecord = await admin.auth().createUser({ email, password });
  } catch (e) {
    if (e.code === "auth/email-already-exists") {
      throw new functions.https.HttpsError("already-exists", "Логин уже занят");
    }
    throw new functions.https.HttpsError("internal", e.message);
  }

  await admin.firestore().doc(`users/${userRecord.uid}`).set({
    role: "cashier",
    login: login.toLowerCase(),
    shopId,
    name: name || "",
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  return { uid: userRecord.uid, login };
});
