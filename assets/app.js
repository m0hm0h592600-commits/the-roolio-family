// Configuration Supabase : renseigne ces deux valeurs pour activer les vrais comptes.
const SUPABASE_URL = sb_publishable_YeG-haSyd1HT2EMdXioGHg_J0-4fsBJ";
const SUPABASE_ANON_KEY = sb_publishable_YeG-haSyd1HT2EMdXioGHg_J0-4fsBJ";
const configured = !SUPABASE_URL.includes("VOTRE-PROJET") && !SUPABASE_ANON_KEY.includes("VOTRE_CLE");
const client = configured && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = (id) => document.getElementById(id);
if ($("year")) $("year").textContent = new Date().getFullYear();

let mode = "login";
document.querySelectorAll("[data-tab]").forEach(tab => tab.addEventListener("click", () => {
  mode = tab.dataset.tab;
  document.querySelectorAll("[data-tab]").forEach(t => t.classList.toggle("active", t === tab));
  if ($("submit-btn")) $("submit-btn").textContent = mode === "login" ? "Se connecter" : "Créer mon compte";
  if ($("auth-message")) $("auth-message").textContent = "";
}));

if ($("auth-form")) {
  $("auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const message = $("auth-message");
    const email = $("email").value.trim();
    const password = $("password").value;
    if (!client) {
      message.textContent = "Configuration nécessaire : ajoute l’URL et la clé Supabase dans assets/app.js (voir LISEZ-MOI).";
      return;
    }
    $("submit-btn").disabled = true;
    message.textContent = "Patiente un instant…";
    const result = mode === "login"
      ? await client.auth.signInWithPassword({email, password})
      : await client.auth.signUp({email, password});
    $("submit-btn").disabled = false;
    if (result.error) message.textContent = result.error.message;
    else if (mode === "signup") message.textContent = "Compte créé. Vérifie ton e-mail si la confirmation est activée.";
    else location.href = "pages/dashboard.html";
  });
}
async function protectDashboard() {
  if (!$("user-email")) return;
  if (!client) {
    $("user-email").textContent = "Configuration requise";
    $("profile-email").textContent = "Configure Supabase pour activer les comptes.";
    return;
  }
  const {data} = await client.auth.getSession();
  if (!data.session) { location.href = "../index.html"; return; }
  $("user-email").textContent = data.session.user.email;
  $("profile-email").textContent = data.session.user.email;
}
protectDashboard();
if ($("logout")) $("logout").addEventListener("click", async () => {
  if (client) await client.auth.signOut();
  location.href = "../index.html";
});
