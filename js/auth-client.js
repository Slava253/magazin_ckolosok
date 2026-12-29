import { doc, getDoc, updateDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./firebase-config.js";
import { normalizePhone, hashPin, generateQRCode } from "./utils.js";

export async function findClient(phone) {
  const p = normalizePhone(phone);
  const snap = await getDoc(doc(db, "clients", p));
  if (!snap.exists()) return null;
  return { phone: p, ...snap.data() };
}

export async function loginWithPin(phone, pin) {
  const client = await findClient(phone);
  if (!client) throw new Error("Вы не зарегистрированы. Обратитесь на кассу.");
  if (!client.pinHash) throw new Error("PIN не установлен");
  const h = await hashPin(phone, pin);
  if (h !== client.pinHash) throw new Error("Неверный PIN");
  localStorage.setItem("clientPhone", client.phone);
  return client;
}

export async function setupPin(phone, pin) {
  if (!/^\d{4}$/.test(pin)) throw new Error("PIN — 4 цифры");
  const h = await hashPin(phone, pin);
  const p = normalizePhone(phone);
  const patch = { pinHash: h, updatedAt: serverTimestamp() };
  const client = await findClient(p);
  if (!client.qrCode) patch.qrCode = generateQRCode();
  if (!client.qrCode) patch.qrCreatedAt = serverTimestamp();
  await updateDoc(doc(db, "clients", p), patch);
  localStorage.setItem("clientPhone", p);
  return await findClient(p);
}

export function currentClientPhone() { return localStorage.getItem("clientPhone"); }
export function logoutClient() { localStorage.removeItem("clientPhone"); }
