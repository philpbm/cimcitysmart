/* ============================================================
   CIMSYSTEM V2 — Multilingue (FR / NL / EN)
   Traduction par clé = texte français source.
   T("Concessions") renvoie la traduction selon la langue courante,
   avec repli sur le français si la clé n'est pas encore traduite.
   ============================================================ */

export const LANGS = [
  { code: "fr", label: "Français" },
  { code: "nl", label: "Nederlands" },
  { code: "en", label: "English" },
];

// Langue courante (module-global) + persistance navigateur
let _lang = "fr";
try {
  if (typeof window !== "undefined") {
    const saved = window.localStorage.getItem("cim-lang");
    if (saved && LANGS.some((l) => l.code === saved)) _lang = saved;
  }
} catch (e) { /* localStorage indisponible */ }

export function getLang() { return _lang; }

export function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) return;
  _lang = code;
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("cim-lang", code);
      window.dispatchEvent(new CustomEvent("cim-lang", { detail: code }));
    }
  } catch (e) { /* ignore */ }
}

/* Dictionnaire. Clé = français. Valeurs nl/en.
   Première vague : toute l'ossature visible (menu, barre latérale,
   écran de connexion, libellés de navigation). Le contenu profond
   des fiches sera traduit par vagues suivantes. */
const DICT = {
  // ----- Menu des modules -----
  "Tableau de bord": { nl: "Dashboard", en: "Dashboard" },
  "Plan": { nl: "Plattegrond", en: "Map" },
  "Concessions": { nl: "Concessies", en: "Concessions" },
  "Décès": { nl: "Overlijdens", en: "Deaths" },
  "Marbriers": { nl: "Steenhouwers", en: "Monument masons" },
  "Documents": { nl: "Documenten", en: "Documents" },
  "Exhumations": { nl: "Opgravingen", en: "Exhumations" },
  "Reprises": { nl: "Hernemingen", en: "Reclaimed plots" },
  "Délibérations (iMio)": { nl: "Beraadslagingen (iMio)", en: "Deliberations (iMio)" },
  "QR mémoriels (Forever Connected)": { nl: "QR-gedenktekens (Forever Connected)", en: "Memorial QR (Forever Connected)" },
  "Calendrier": { nl: "Kalender", en: "Calendar" },
  "Demandes": { nl: "Aanvragen", en: "Requests" },
  "Patrimoine": { nl: "Erfgoed", en: "Heritage" },
  "Facturation": { nl: "Facturatie", en: "Billing" },
  "Portail public": { nl: "Publiek portaal", en: "Public portal" },
  "Configuration": { nl: "Configuratie", en: "Configuration" },
  "Interventions": { nl: "Interventies", en: "Interventions" },
  "Reprise / Import": { nl: "Herneming / Import", en: "Reclaim / Import" },
  "OpenMap (public)": { nl: "OpenMap (publiek)", en: "OpenMap (public)" },
  "Paramètres": { nl: "Instellingen", en: "Settings" },

  // ----- Barre latérale / rôle / pied -----
  "Gestionnaire": { nl: "Beheerder", en: "Manager" },
  "CIMSYSTEM V2 — maquette": { nl: "CIMSYSTEM V2 · demo", en: "CIMSYSTEM V2 · mockup" },

  // ----- Écran de connexion -----
  "Gestion des cimetières": { nl: "Begraafplaatsbeheer", en: "Cemetery management" },
  "Adresse e-mail": { nl: "E-mailadres", en: "Email address" },
  "adresse e-mail (compte gestionnaire)": { nl: "e-mailadres (beheerdersaccount)", en: "email address (manager account)" },
  "Mot de passe": { nl: "Wachtwoord", en: "Password" },
  "Se connecter": { nl: "Aanmelden", en: "Sign in" },
  "Connectez-vous avec le compte gestionnaire (ADMIN_EMAIL / ADMIN_PASSWORD).": {
    nl: "Meld u aan met het beheerdersaccount (ADMIN_EMAIL / ADMIN_PASSWORD).",
    en: "Sign in with the manager account (ADMIN_EMAIL / ADMIN_PASSWORD).",
  },
  "Identifiant et mot de passe requis.": { nl: "Gebruikersnaam en wachtwoord vereist.", en: "Username and password required." },
  "Identifiants invalides.": { nl: "Ongeldige inloggegevens.", en: "Invalid credentials." },
  "Entrez le code à 6 chiffres.": { nl: "Voer de 6-cijferige code in.", en: "Enter the 6-digit code." },
  "Code invalide.": { nl: "Ongeldige code.", en: "Invalid code." },
  "Code de vérification (6 chiffres)": { nl: "Verificatiecode (6 cijfers)", en: "Verification code (6 digits)" },
  "Vérifier & entrer": { nl: "Verifiëren en binnengaan", en: "Verify and enter" },
  "Connexion sécurisée": { nl: "Beveiligde verbinding", en: "Secure connection" },
};

export function T(fr, lang) {
  const l = lang || _lang;
  if (l === "fr") return fr;
  const entry = DICT[fr];
  if (entry && entry[l]) return entry[l];
  return fr; // repli français
}
