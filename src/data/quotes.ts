export const BACHAN_QUOTES: string[] = [
  'Mientras la raíz esté viva, hay solución.',
  'La mujer cuida la raíz. La punta se cuida sola.',
  'Puerta abierta se cierra.',
  'Tu mano va a tu cabeza para tratar, no para revisar.',
  'Cuidar tu cabello es negarte a desaparecer.',
  'Doce noches te separan del cabello que creíste perdido.',
  'No fue tu culpa. Pero sí es tu decisión.',
  'La liga volverá a dar dos vueltas.',
  'Quien ve el progreso, no se rinde.',
  'El cabello nunca fue solo cabello.',
  'No solo tu cabello de vuelta. Tú de vuelta.',
  'Ichi, ni, san. Repite. Confía.',
  'La fábrica solo necesita el cuidado correcto.',
  'Dos noches por semana. Diez minutos. Eso es todo.',
  'Tu raíz no sabe tu edad.',
  'Cada noche de ritual es una puerta que se cierra.',
  'El aceite duerme contigo. Trabaja por ti.',
  'Presiona, sostén, suelta. Así se despierta la raíz.',
  'Ninguna mujer debería pasar dos años escuchando que es cosa de su cabeza.',
  'Lo que sucede en tu raíz desde la primera noche lo cambia todo.',
  'Una herencia para pasarle a tus futuras generaciones.',
  'Las fábricas están encogidas. Débiles, pero vivas.',
  'El único paso que falta es el tuyo.',
  'Hoy eres una de las mujeres que cuentan ichi, ni, san.',
  'El shampoo se queda dos minutos. El aceite duerme contigo.',
  'Cierra la puerta, calma la raíz, despierta la fábrica.',
  'Cuando la raíz despierta, el cabello vuelve.',
  'No es vanidad. Es negarte a desaparecer.',
  'Mi abuela contaba bajito en japonés.',
  'Cuál es tu secreto? Esa pregunta está más cerca de lo que crees.',
];

const QUOTE_OVERRIDE_KEY = 'quoteOverride';

function getTodayStr(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayOfYear(date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date.getTime() -
    start.getTime() +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

function getTodayQuoteOffset(todayStr: string): number {
  try {
    const raw = localStorage.getItem(QUOTE_OVERRIDE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (parsed?.date === todayStr && typeof parsed?.offset === 'number') {
      return parsed.offset;
    }
    localStorage.removeItem(QUOTE_OVERRIDE_KEY);
    return 0;
  } catch {
    return 0;
  }
}

export function getDailyBachanQuote(date = new Date()): string {
  const day = getDayOfYear(date);
  const offset = getTodayQuoteOffset(getTodayStr(date));
  return BACHAN_QUOTES[(day + offset) % BACHAN_QUOTES.length];
}

export function advanceDailyBachanQuote(date = new Date()): string {
  const todayStr = getTodayStr(date);
  const nextOffset = getTodayQuoteOffset(todayStr) + 1;
  try {
    localStorage.setItem(
      QUOTE_OVERRIDE_KEY,
      JSON.stringify({ date: todayStr, offset: nextOffset })
    );
  } catch {
    // ignore storage errors
  }
  const day = getDayOfYear(date);
  return BACHAN_QUOTES[(day + nextOffset) % BACHAN_QUOTES.length];
}
