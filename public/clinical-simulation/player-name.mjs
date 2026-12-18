const key = "sim:player-display-name";
const maxCharacters = 24;

export function normalizePlayerName(value) {
  return typeof value === "string"
    ? [...value.normalize("NFC").replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, "").trim()]
        .slice(0, maxCharacters).join("").trimEnd()
    : "";
}

export function readPlayerName() {
  try { return normalizePlayerName(localStorage.getItem(key)); } catch { return ""; }
}

export function savePlayerName(value) {
  const name = normalizePlayerName(value);
  let persisted = true;
  try {
    if (name) localStorage.setItem(key, name);
    else localStorage.removeItem(key);
  } catch { persisted = false; }
  return { name, persisted };
}
