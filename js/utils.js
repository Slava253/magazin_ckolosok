export function normalizePhone(phone) {
  let d = (phone || "").replace(/\D/g, "");
  if (d.startsWith("8")) d = "7" + d.slice(1);
  if (d.length === 10 && d.startsWith("9")) d = "7" + d;
  return d;
}

export function formatPhoneDisplay(phone) {
  const d = normalizePhone(phone);
  if (d.length === 11 && d.startsWith("7")) {
    return `+7 (${d.slice(1,4)}) ${d.slice(4,7)}-${d.slice(7,9)}-${d.slice(9,11)}`;
  }
  return phone;
}

export async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export async function hashPin(phone, pin) {
  const d = normalizePhone(phone);
  return sha256(`${d}:${pin}`);
}

export function generateQRCode() {
  const digits = Array.from({length: 16}, () => Math.floor(Math.random() * 10)).join("");
  return "QRKARTA" + digits;
}

export function randomLogin(prefix = "mag") {
  return prefix + "_" + Math.floor(1000 + Math.random() * 9000);
}

export function randomPassword(len = 10) {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({length: len}, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
