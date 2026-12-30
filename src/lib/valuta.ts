// Prezzi in franchi (predefiniti) oppure in euro, validi solo per consegna in Italia.
// Il cambio è fisso e si imposta in un solo punto: “cambioEuro” in content/impostazioni/generale.json.
export type Valuta = 'chf' | 'eur';
const KEY = 'ie-valuta';

/** Prezzo di un pezzo in euro: cambio fisso, arrotondato ai 10 centesimi superiori. */
export const inEuro = (chf: number, cambio: number) => Math.ceil(Math.round(chf * cambio * 1e6) / 1e5) / 10;

export const formatta = (v: number, valuta: Valuta) =>
  (valuta === 'eur' ? '€\u00a0' : 'CHF\u00a0') + v.toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Righe aggiunte al totale nel messaggio WhatsApp. */
export const rigaConsegna = (valuta: Valuta) => (valuta === 'eur' ? '\nConsegna in Italia' : '') + '\nSpedizione esclusa';

// ——— Solo nel browser ———
// Lo script in Base.astro imposta data-valuta su <html> prima che la pagina venga disegnata.
const html = () => document.documentElement;
export const valutaAttiva = (): Valuta => (html().dataset.valuta === 'eur' ? 'eur' : 'chf');

/** Prezzo di un pezzo (dato in CHF) nella valuta scelta. */
export const unitario = (chf: number, v: Valuta = valutaAttiva()) => (v === 'eur' ? inEuro(chf, Number(html().dataset.cambio)) : chf);
export const fmt = (n: number, v: Valuta = valutaAttiva()) => formatta(n, v);

const applica = (v: Valuta) => {
  if (v === valutaAttiva()) return;
  html().dataset.valuta = v;
  window.dispatchEvent(new CustomEvent('valuta'));
};
export const scegliValuta = (v: Valuta) => {
  try { localStorage.setItem(KEY, v); } catch { /* storage non disponibile */ }
  applica(v);
};
/** Riallinea la pagina se la scelta è cambiata in un’altra scheda o tornando indietro. */
export const rileggiValuta = () => {
  try { const v = localStorage.getItem(KEY); if (v) applica(v === 'eur' ? 'eur' : 'chf'); } catch { /* storage non disponibile */ }
};
