import { normalizePlayerName } from "./player-name.mjs";

const key = "sim:play-preferences:v1";
let memory = null;
export function normalizePlayPreferences(input) {
  return {
    shortAnimation: input?.shortAnimation === true,
    selfJudge: input?.selfJudge === true,
    clinicName: normalizePlayerName(input?.clinicName),
  };
}
export function readPlayPreferences() {
  if (memory) return { ...memory };
  try { return normalizePlayPreferences(JSON.parse(localStorage.getItem(key) || "{}")); }
  catch { return normalizePlayPreferences({}); }
}
export function savePlayPreferences(update) {
  const value = normalizePlayPreferences({ ...readPlayPreferences(), ...update });
  let persisted = true;
  try { localStorage.setItem(key, JSON.stringify(value)); memory = null; }
  catch { memory = value; persisted = false; }
  return { value, persisted };
}
export function clinicDisplayName(preferences, playerName) {
  const explicit = normalizePlayerName(preferences?.clinicName);
  if (explicit) return explicit;
  const name = normalizePlayerName(playerName);
  return (name ? name.split(/\s+/u)[0] : "田中") + "鍼灸院";
}
