export type ThemeMode = 'dark' | 'light';

export interface RitualSession {
  id: string;
  date: string; // YYYY-MM-DD local date
  completedAt: string; // ISO timestamp
  durationMinutes: number;
}

const KEYS = {
  USER_EMAIL: 'userEmail',
  IS_FIRST_VISIT: 'isFirstVisit',
  THEME: 'theme',
  COMPLETED_NIGHTS: 'completedNights',
  READ_MODULES: 'readModules',
  READ_BONUSES: 'readBonuses',
  READ_PROTOCOLO: 'readProtocolo',
  COMPLETED_MODULES: 'completedModules',
  COMPLETED_BONUSES: 'completedBonuses',
  RITUAL_HISTORY: 'ritualHistory',
  FIRST_LOGIN_DATE: 'firstLoginDate',
  LIGA_TRACKER: 'ligaTracker',
  NOTIFICATIONS: 'notifications',
  CERTIFICATE_EARNED: 'certificateEarned',
  BACHAN_EASTER_EGG_SHOWN: 'bachanEasterEggShown',
} as const;

export function getUserEmail(): string | null {
  try {
    return localStorage.getItem(KEYS.USER_EMAIL);
  } catch {
    return null;
  }
}

export function setUserEmail(email: string): void {
  const cleaned = email.trim();
  localStorage.setItem(KEYS.USER_EMAIL, cleaned);
  if (localStorage.getItem(KEYS.IS_FIRST_VISIT) === null) {
    localStorage.setItem(KEYS.IS_FIRST_VISIT, 'true');
  }
  if (localStorage.getItem(KEYS.FIRST_LOGIN_DATE) === null) {
    localStorage.setItem(KEYS.FIRST_LOGIN_DATE, new Date().toISOString());
  }
}

export function clearUserSession(): void {
  localStorage.removeItem(KEYS.USER_EMAIL);
}

export function extractFirstName(email: string | null): string {
  if (!email) return 'Invitada';
  const localPart = email.split('@')[0]?.trim() || '';
  if (!localPart) return 'Invitada';
  const firstSegment = localPart.includes('.')
    ? localPart.split('.')[0]
    : localPart;
  const cleaned = firstSegment.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, '');
  const base = cleaned || firstSegment;
  if (!base) return 'Invitada';
  return base.charAt(0).toUpperCase() + base.slice(1).toLowerCase();
}

export function getIsFirstVisit(): boolean {
  try {
    return localStorage.getItem(KEYS.IS_FIRST_VISIT) === 'true';
  } catch {
    return false;
  }
}

export function setIsFirstVisit(value: boolean): void {
  localStorage.setItem(KEYS.IS_FIRST_VISIT, value ? 'true' : 'false');
}

export function getStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    localStorage.setItem(KEYS.THEME, 'dark');
    return 'dark';
  } catch {
    return 'dark';
  }
}

export function applyThemeToDom(theme: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'light' ? '#FAFAF8' : '#0D0D0D');
  }
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(KEYS.THEME, theme);
  applyThemeToDom(theme);
}

// 12-Night Ritual Progress (JSON array of 12 booleans)
const DEFAULT_NIGHTS: boolean[] = Array.from({ length: 12 }, () => false);

export function getCompletedNights(): boolean[] {
  try {
    const raw = localStorage.getItem(KEYS.COMPLETED_NIGHTS);
    if (!raw) return [...DEFAULT_NIGHTS];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_NIGHTS];
    return Array.from({ length: 12 }, (_, idx) => Boolean(parsed[idx]));
  } catch {
    return [...DEFAULT_NIGHTS];
  }
}

export function getCompletedNightsCount(): number {
  return getCompletedNights().filter(Boolean).length;
}

export function getDisplayNightNumber(): number {
  const count = getCompletedNightsCount();
  return count === 0 ? 1 : count;
}

export function toggleNight(index: number): boolean[] {
  const current = getCompletedNights();
  if (index < 0 || index >= 12) return current;
  const next = [...current];
  next[index] = !next[index];
  localStorage.setItem(KEYS.COMPLETED_NIGHTS, JSON.stringify(next));
  return next;
}

export function completeNextNight(): boolean[] {
  const current = getCompletedNights();
  const nextIdx = current.findIndex((done) => !done);
  if (nextIdx === -1) return current;
  const next = [...current];
  next[nextIdx] = true;
  localStorage.setItem(KEYS.COMPLETED_NIGHTS, JSON.stringify(next));
  return next;
}

// Read Modules tracking (localStorage "readModules")
export function getReadModules(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.READ_MODULES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

export function markModuleRead(moduleId: string | number): string[] {
  const key = String(moduleId);
  const current = getReadModules();
  if (current.includes(key)) return current;
  const next = [...current, key];
  localStorage.setItem(KEYS.READ_MODULES, JSON.stringify(next));
  return next;
}

// Read Bonuses tracking (localStorage "readBonuses")
export function getReadBonuses(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.READ_BONUSES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

export function markBonusRead(bonusId: string): string[] {
  const current = getReadBonuses();
  if (current.includes(bonusId)) return current;
  const next = [...current, bonusId];
  localStorage.setItem(KEYS.READ_BONUSES, JSON.stringify(next));
  return next;
}

// Read Protocolo Avanzado tracking
export function getReadProtocolos(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.READ_PROTOCOLO);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

export function markProtocoloRead(cardId: string): string[] {
  const current = getReadProtocolos();
  if (current.includes(cardId)) return current;
  const next = [...current, cardId];
  localStorage.setItem(KEYS.READ_PROTOCOLO, JSON.stringify(next));
  return next;
}

// Explicitly completed modules/bonuses (kept in sync with reader completion button)
export function getCompletedModules(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.COMPLETED_MODULES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

export function toggleModuleCompleted(moduleId: string | number): string[] {
  const key = String(moduleId);
  const current = getCompletedModules();
  const exists = current.includes(key);
  const next = exists
    ? current.filter((id) => id !== key)
    : [...current, key];
  localStorage.setItem(KEYS.COMPLETED_MODULES, JSON.stringify(next));
  return next;
}

export function getCompletedBonuses(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.COMPLETED_BONUSES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}

export function toggleBonusCompleted(bonusId: string): string[] {
  const current = getCompletedBonuses();
  const exists = current.includes(bonusId);
  const next = exists
    ? current.filter((id) => id !== bonusId)
    : [...current, bonusId];
  localStorage.setItem(KEYS.COMPLETED_BONUSES, JSON.stringify(next));
  return next;
}

export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getRitualHistory(): RitualSession[] {
  try {
    const raw = localStorage.getItem(KEYS.RITUAL_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function logRitualSession(durationMinutes = 10, dateStr?: string): RitualSession[] {
  const date = dateStr || getLocalDateString();
  const current = getRitualHistory();
  const session: RitualSession = {
    id: `${date}-${Date.now()}`,
    date,
    completedAt: new Date().toISOString(),
    durationMinutes,
  };
  const next = [session, ...current];
  localStorage.setItem(KEYS.RITUAL_HISTORY, JSON.stringify(next));
  return next;
}

export function toggleRitualDate(dateStr: string): RitualSession[] {
  const current = getRitualHistory();
  const hasDate = current.some((s) => s.date === dateStr);
  const next = hasDate
    ? current.filter((s) => s.date !== dateStr)
    : [
        {
          id: `${dateStr}-${Date.now()}`,
          date: dateStr,
          completedAt: new Date().toISOString(),
          durationMinutes: 10,
        },
        ...current,
      ];
  localStorage.setItem(KEYS.RITUAL_HISTORY, JSON.stringify(next));
  return next;
}

export function resetAllProgress(): void {
  localStorage.removeItem(KEYS.COMPLETED_NIGHTS);
  localStorage.removeItem(KEYS.READ_MODULES);
  localStorage.removeItem(KEYS.READ_BONUSES);
  localStorage.removeItem(KEYS.COMPLETED_MODULES);
  localStorage.removeItem(KEYS.COMPLETED_BONUSES);
  localStorage.removeItem(KEYS.RITUAL_HISTORY);
}

export interface ReadingPosition {
  page: number;
  timestamp: number;
}

export function getReadingPosition(itemId: string): ReadingPosition | null {
  try {
    const raw = localStorage.getItem(`readingPosition_${itemId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.page === 'number' && parsed.page >= 1) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveReadingPosition(itemId: string, page: number): void {
  try {
    const payload: ReadingPosition = { page, timestamp: Date.now() };
    localStorage.setItem(`readingPosition_${itemId}`, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

export function getReaderDarkMode(fallbackDark: boolean): boolean {
  try {
    const raw = localStorage.getItem('readerDarkMode');
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return fallbackDark;
  } catch {
    return fallbackDark;
  }
}

export function saveReaderDarkMode(enabled: boolean): void {
  try {
    localStorage.setItem('readerDarkMode', enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export interface AudioPosition {
  time: number;
  timestamp: number;
}

export function getAudioPosition(bonusId = 'b1'): AudioPosition | null {
  try {
    const raw = localStorage.getItem(`audioPosition_${bonusId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.time === 'number' && parsed.time >= 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAudioPosition(time: number, bonusId = 'b1'): void {
  try {
    const payload: AudioPosition = { time, timestamp: Date.now() };
    localStorage.setItem(`audioPosition_${bonusId}`, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

export function getFirstLoginDate(): string {
  try {
    const existing = localStorage.getItem(KEYS.FIRST_LOGIN_DATE);
    if (existing) return existing;
    const nowIso = new Date().toISOString();
    localStorage.setItem(KEYS.FIRST_LOGIN_DATE, nowIso);
    return nowIso;
  } catch {
    return new Date().toISOString();
  }
}

export function getDaysSinceFirstLogin(): number {
  const startIso = getFirstLoginDate();
  const start = new Date(startIso);
  const now = new Date();
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((nowDay.getTime() - startDay.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

export interface LigaEntry {
  date: string;
  value: number;
}

export function getLigaEntries(): LigaEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.LIGA_TRACKER);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addLigaEntry(value: number): LigaEntry[] {
  const current = getLigaEntries();
  const entry: LigaEntry = {
    date: new Date().toISOString(),
    value,
  };
  const next = [entry, ...current];
  localStorage.setItem(KEYS.LIGA_TRACKER, JSON.stringify(next));
  return next;
}

export type EvolutionMilestone = 1 | 6 | 12;

export function getEvolutionPhoto(night: EvolutionMilestone): string | null {
  try {
    return localStorage.getItem(`evolutionPhoto_${night}`);
  } catch {
    return null;
  }
}

export function saveEvolutionPhoto(night: EvolutionMilestone, dataUrl: string): boolean {
  try {
    localStorage.setItem(`evolutionPhoto_${night}`, dataUrl);
    return true;
  } catch {
    return false;
  }
}

export function getNotificationsEnabled(): boolean {
  try {
    return localStorage.getItem(KEYS.NOTIFICATIONS) === 'true';
  } catch {
    return false;
  }
}

export function saveNotificationsEnabled(enabled: boolean): void {
  localStorage.setItem(KEYS.NOTIFICATIONS, enabled ? 'true' : 'false');
}

export function getCertificateEarned(): boolean {
  try {
    return localStorage.getItem(KEYS.CERTIFICATE_EARNED) === 'true';
  } catch {
    return false;
  }
}

export function setCertificateEarned(earned: boolean): void {
  localStorage.setItem(KEYS.CERTIFICATE_EARNED, earned ? 'true' : 'false');
}

export function getBachanEasterEggShown(): boolean {
  try {
    return localStorage.getItem(KEYS.BACHAN_EASTER_EGG_SHOWN) === 'true';
  } catch {
    return false;
  }
}

export function setBachanEasterEggShown(shown: boolean): void {
  localStorage.setItem(KEYS.BACHAN_EASTER_EGG_SHOWN, shown ? 'true' : 'false');
}

export function clearAllAppData(): void {
  localStorage.clear();
}

export function clearAllEvolutionPhotos(): void {
  localStorage.removeItem('evolutionPhoto_1');
  localStorage.removeItem('evolutionPhoto_6');
  localStorage.removeItem('evolutionPhoto_12');
}

export function getReminderTime(): string {
  try {
    return localStorage.getItem('reminderTime') || '21:00';
  } catch {
    return '21:00';
  }
}

export function saveReminderTime(time: string): void {
  try {
    localStorage.setItem('reminderTime', time);
  } catch {
    // ignore
  }
}

export async function syncServiceWorkerReminder(
  enabled: boolean,
  time: string
): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    const worker = reg.active || navigator.serviceWorker.controller;
    if (!worker) return;
    if (enabled) {
      worker.postMessage({ type: 'SCHEDULE_REMINDER', time });
    } else {
      worker.postMessage({ type: 'CLEAR_REMINDER' });
    }
  } catch {
    // Service worker not active yet
  }
}



