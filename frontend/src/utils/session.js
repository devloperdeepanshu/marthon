const SESSION_STORAGE_KEY = 'marathon_visitor_session_id';
const TRACKED_TYPES_KEY = 'marathon_tracked_today';

const inMemoryTracked = new Set();

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export const getVisitorSessionId = () => {
  let id = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!id) {
    id = generateId();
    localStorage.setItem(SESSION_STORAGE_KEY, id);
  }
  return id;
};

export const hasTrackedToday = (type) => {
  const today = new Date().toISOString().slice(0, 10);
  const memKey = `${today}:${type}`;
  if (inMemoryTracked.has(memKey)) return true;

  try {
    const raw = sessionStorage.getItem(TRACKED_TYPES_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed?.date === today && Array.isArray(parsed.types) && parsed.types.includes(type);
  } catch {
    return false;
  }
};

export const markTrackedToday = (type) => {
  const today = new Date().toISOString().slice(0, 10);
  inMemoryTracked.add(`${today}:${type}`);

  try {
    const raw = sessionStorage.getItem(TRACKED_TYPES_KEY);
    let data = raw ? JSON.parse(raw) : { date: today, types: [] };
    if (data.date !== today) {
      data = { date: today, types: [] };
    }
    if (!data.types.includes(type)) {
      data.types.push(type);
    }
    sessionStorage.setItem(TRACKED_TYPES_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
};
