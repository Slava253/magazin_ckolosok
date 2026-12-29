import { signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { doc, getDoc }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { auth, db, LOGIN_DOMAIN } from "./firebase-config.js";

export async function loginStaff(login, password) {
  const l = login.trim().toLowerCase();
  if (!/^[a-z0-9_-]{3,32}$/.test(l)) throw new Error("Логин: 3–32 символа, латиница/цифры/_/-");
  try {
    const cred = await signInWithEmailAndPassword(auth, `${l}@${LOGIN_DOMAIN}`, password);
    const snap = await getDoc(doc(db, "users", cred.user.uid));
    if (!snap.exists()) { await signOut(auth); throw new Error("Профиль не найден в базе"); }
    return { uid: cred.user.uid, ...snap.data() };
  } catch (e) {
    if (["auth/user-not-found","auth/wrong-password","auth/invalid-credential"].includes(e.code)) {
      throw new Error("Неверный логин или пароль");
    }
    throw e;
  }
}

export async function logoutStaff() { await signOut(auth); }

export function watchAuth(cb) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) return cb(null);
    const snap = await getDoc(doc(db, "users", user.uid));
    if (!snap.exists()) return cb(null);
    cb({ uid: user.uid, ...snap.data() });
  });
}
