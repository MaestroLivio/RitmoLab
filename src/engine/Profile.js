export const gymKey = 'ritmolab.gym.1';
export function readGym() {
  try { return JSON.parse(localStorage.getItem(gymKey)) || {}; }
  catch { return {}; }
}

// Pin the identity for the lifetime of the page, including asynchronous saves.
export const profile = String(readGym().active || '1').match(/^(?:[1-9]|[12]\d|30)$/)?.[0] || '1';
export const personal = (key, id = profile) => id === '1' ? key : `${key}:profile:${id}`;

export function selectProfile(id) {
  if (id === profile) return;
  try {
    localStorage.setItem(gymKey, JSON.stringify({...readGym(), active:id}));
  } catch {
    window.alert('Profilo invariato. Controlla lo spazio disponibile.');
    return;
  }
  window.location.reload();
}

export function readPersonal(key) {
  try { return JSON.parse(localStorage.getItem(personal(key))); }
  catch { return null; }
}
