/* ============================================================
   THE ROOLIO FAMILY — firebase-config.js
   Config Firebase + session + permissions.

   ⚠️ A REMPLIR : créez votre propre projet Firebase (gratuit) sur
   https://console.firebase.google.com puis collez sa config ci-dessous.
   Realtime Database > Règles : démarrez en mode test, puis restreignez.
   ============================================================ */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAlUe96iie4-uh9i1ACoMg20TfpgElUAZ8",
  authDomain: "roolio-a3b46.firebaseapp.com",
  databaseURL: "https://roolio-a3b46-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "roolio-a3b46",
  appId: "1:821404603828:web:8bf990a95585ddcec88ee1"
};

const NOM_GROUPE = "The Roolio Family";

firebase.initializeApp(FIREBASE_CONFIG);
const _base = firebase.database();
// Données rangées dans "famille/" ; ".info" (état de connexion) reste à la racine.
const db = { ref: p => _base.ref(p && p.startsWith(".info") ? p : "famille" + (p ? "/" + p : "")) };

const authReady = new Promise((resolve, reject) => {
  firebase.auth().onAuthStateChanged(user => {
    if (user) resolve(user);
    else firebase.auth().signInAnonymously().then(cred => resolve(cred.user)).catch(reject);
  });
});

/* ---------- liste des pages de l'app (utilisée par admin + permissions) ---------- */
const PAGES_DISPO = [
  { page: "dashboard",     label: "Dashboard" },
  { page: "tracker",       label: "Tracker" },
  { page: "stats",         label: "Stats" },
  { page: "stock",         label: "Stock" },
  { page: "quotas",        label: "Quotas" },
  { page: "labo",          label: "Labo" },
  { page: "blanchiment",   label: "Blanchiment" },
  { page: "paye",          label: "Paye" },
  { page: "transactions",  label: "Transactions" },
  { page: "taxes",         label: "Taxes" },
  { page: "admin",         label: "Admin" },
  { page: "profil",        label: "Profil" }
];

/* ---------- SESSION ---------- */
function getSession() {
  try { return JSON.parse(localStorage.getItem("kn_session") || "null"); }
  catch (e) { return null; }
}
function setSession(membre) {
  localStorage.setItem("kn_session", JSON.stringify(membre));
}
function clearSession() {
  localStorage.removeItem("kn_session");
}
function logout() {
  clearSession();
  window.location.href = pathToRoot() + "index.html";
}
/* calcule le chemin relatif vers la racine selon qu'on est dans /pages/ ou pas */
function pathToRoot() {
  return window.location.pathname.includes("/pages/") ? "../" : "";
}
/* à appeler en haut de chaque page protégée (sauf index/setup) */
function requireSession() {
  const s = getSession();
  if (!s) {
    window.location.href = pathToRoot() + "index.html";
    return null;
  }
  return s;
}

/* ---------- PERMISSIONS ----------
   Stockées dans Firebase sous permissions/{grade}/{page} = true/false
   Le Fondateur (role === 'admin') a toujours accès à tout, même si rien
   n'est configuré — pour ne jamais se retrouver bloqué hors de l'admin. */
let _permsCache = null;
async function loadPermissions() {
  if (_permsCache) return _permsCache;
  const snap = await db.ref("permissions").once("value");
  _permsCache = snap.val() || {};
  return _permsCache;
}
async function canAccess(membre, page) {
  if (!membre) return false;
  if (membre.role === "admin") return true;
  const perms = await loadPermissions();
  const gradePerms = perms[membre.grade] || {};
  return gradePerms[page] === true;
}

/* ---------- UTILITAIRES ---------- */
function formatMoney(n) {
  n = Number(n) || 0;
  return n.toLocaleString("fr-FR") + " $";
}
function formatDate(d) {
  if (!d) return "-";
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString("fr-FR");
  } catch (e) { return d; }
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function nowHHMM() {
  const d = new Date();
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
/* Libellé d'une semaine sous forme "Semaine du JJ/MM au JJ/MM", calculé
   depuis ses dates réelles (debut/fin) plutôt que le nom stocké — garantit
   un affichage cohérent partout même si la semaine a été nommée à la main. */
function libelleSemaine(s) {
  if (!s) return "";
  if (s.debut && s.fin) {
    const fmt = ts => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "2-digit" }).format(new Date(ts));
    return "Semaine du " + fmt(s.debut) + " au " + fmt(s.fin);
  }
  return s.nom || "";
}
/* IMPORTANT : ne jamais utiliser snap.forEach seul (bug si pas d'index) —
   toujours repasser par Object.entries(snap.val() || {}) */
function entries(val) {
  return Object.entries(val || {});
}
function toast(msg, isErr) {
  let wrap = document.querySelector(".toast-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "toast-wrap";
    document.body.appendChild(wrap);
  }
  const el = document.createElement("div");
  el.className = "toast" + (isErr ? " err" : "");
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
