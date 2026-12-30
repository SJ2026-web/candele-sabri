// Link al riepilogo fotografico dell'ordine, inserito nel messaggio WhatsApp.
// Formato: /ordine/?p=S-REG-006.1_S-WAX-005.2 (codice.quantità); per le confezioni
// con cera a scelta i due codici sono uniti da “~”: S-REG-007~S-WAX-005.1
export interface VoceOrdine { c: string; q: number }

// Con “&v=eur” il riepilogo mostra i prezzi in euro (ordine con consegna in Italia).
export const linkOrdine = (pagina: string, voci: VoceOrdine[], valuta = 'chf') =>
  `${pagina}?p=${voci.map((v) => `${v.c.replace(' + ', '~')}.${v.q}`).join('_')}${valuta === 'eur' ? '&v=eur' : ''}`;

export const leggiOrdine = (p: string): { codici: string[]; q: number }[] =>
  p.split('_').slice(0, 100).flatMap((v) => {
    const m = /^([A-Za-z0-9~-]+)\.(\d{1,3})$/.exec(v);
    return m && Number(m[2]) > 0 ? [{ codici: m[1].split('~'), q: Number(m[2]) }] : [];
  });

/** Prima riga del messaggio, seguita da una riga vuota. Link “Guarda cosa ho comprato”: resta nella chat del cliente, che può inoltrarlo agli amici. */
export const rigaCondividi = (pagina: string, voci: VoceOrdine[]) => `Condividi il tuo ordine con gli amici: ${linkOrdine(pagina, voci)}\n\n`;

export const rigaFoto = (url: string) => `\nFoto: ${url}`;
