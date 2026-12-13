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

export const aggiungi = (s: string, q: number, max: number) => {
  const righe = leggi();
  const r = righe.find((x) => x.s === s);
  if (r) r.q = Math.min(max, r.q + q); else righe.push({ s, q: Math.min(max, q) });
  salva(righe);
};

export const conta = () => leggi().reduce((n, r) => n + r.q, 0);

export const fmt = (v: number) => 'CHF ' + v.toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
