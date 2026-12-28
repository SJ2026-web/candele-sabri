// Carrello salvato nel browser del visitatore (localStorage). Nessun dato va al server.
export interface Riga { s: string; q: number }
const KEY = 'ie-carrello';

export const leggi = (): Riga[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((r) => r && typeof r.s === 'string' && r.q > 0) : [];
  } catch { return []; }
};

export const salva = (righe: Riga[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(righe)); } catch { /* storage non disponibile */ }
  window.dispatchEvent(new CustomEvent('carrello'));
};

// Una confezione con cera a scelta è salvata come “confezione~cera”: i pezzi sono quelli della cera,
// quindi cera sfusa e cera confezionata contano insieme sulla stessa disponibilità.
export const SEP = '~';
export const scorta = (s: string) => s.split(SEP).pop()!;
export const inCarrello = (righe: Riga[], s: string) => righe.filter((x) => scorta(x.s) === scorta(s)).reduce((n, x) => n + x.q, 0);

/** Aggiunge al carrello e restituisce quanti pezzi sono stati davvero aggiunti. */
export const aggiungi = (s: string, q: number, max: number): number => {
  const righe = leggi();
  const n = Math.min(q, max - inCarrello(righe, s));
  if (n < 1) return 0;
  const r = righe.find((x) => x.s === s);
  if (r) r.q += n; else righe.push({ s, q: n });
  salva(righe);
  return n;
};

export const conta = () => leggi().reduce((n, r) => n + r.q, 0);

export const fmt = (v: number) => 'CHF ' + v.toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
