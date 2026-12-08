// Simple localStorage persistence helpers for ProtoBridge.
// Keeps all state in browser storage and falls back safely to seed data.

const STORAGE_KEYS = {
  role: 'protobridge_demo_role',
  challenges: 'protobridge_challenges',
  teams: 'protobridge_teams',
  applications: 'protobridge_applications',
  resources: 'protobridge_resources',
  resourceRequests: 'protobridge_resource_requests',
  projects: 'protobridge_projects',
};

export function loadFromStorage(keyName, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[keyName]);
    if (!raw) return fallbackValue;
    const parsed = JSON.parse(raw);
    return parsed ?? fallbackValue;
  } catch (err) {
    console.warn('Could not read localStorage key:', keyName, err);
    return fallbackValue;
  }
}

export function saveToStorage(keyName, value) {
  try {
    window.localStorage.setItem(STORAGE_KEYS[keyName], JSON.stringify(value));
  } catch (err) {
    console.warn('Could not write localStorage key:', keyName, err);
  }
}

export function clearAllProtoBridgeStorage() {
  Object.values(STORAGE_KEYS).forEach((storageKey) => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch (err) {
      console.warn('Could not remove localStorage key:', storageKey, err);
    }
  });
}

export function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function todayDateString() {
  return new Date().toISOString().slice(0, 10);
}

