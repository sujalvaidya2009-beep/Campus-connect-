import { safeLocalGet, safeLocalSet } from './storage';

const DEVICE_STORAGE_KEY = 'cc:device';

function generateUuid(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback below
  }

  const template = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';
  return template.replace(/[xy]/g, (char) => {
    const r = (Math.random() * 16) | 0;
    const v = char === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateDeviceId(): string {
  const existing = safeLocalGet(DEVICE_STORAGE_KEY);
  if (existing && existing.length >= 8) {
    return existing;
  }
  const fresh = generateUuid();
  safeLocalSet(DEVICE_STORAGE_KEY, fresh);
  return fresh;
}
