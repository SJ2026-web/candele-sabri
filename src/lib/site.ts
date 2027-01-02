// Dati del sito: prodotti, impostazioni, categorie e funzioni di supporto.
// Tutti i contenuti vivono in src/content e si modificano dal pannello /admin.
import generale from '../content/impostazioni/generale.json';
import categorieTesti from '../content/impostazioni/categorie.json';
import { rigaFoto, rigaCondividi } from './ordine';
import { formatta, inEuro, rigaConsegna, type Valuta } from './valuta';

export const settings = generale;

/** Con ANTEPRIMA=1 i prodotti non ancora pubblicati compaiono con l’etichetta “Bozza”. */
export const ANTEPRIMA = process.env.ANTEPRIMA === '1';

export type CategoriaId = 'candele' | 'tart' | 'cere' | 'regalo';
export type CreatriceId = 'sabrina' | 'daniela';

export interface Categoria {
  id: CategoriaId;
  slug: string;
  titolo: string;
  breve: string;
  singolare: string;
  intro: string;
  immagine: string;
  sigla: string;
}

const base: Record<CategoriaId, Omit<Categoria, 'titolo' | 'intro' | 'immagine'>> = {
  candele: { id: 'candele', slug: 'candele', breve: 'Candele', singolare: 'Candela', sigla: 'CAN' },
  tart: { id: 'tart', slug: 'tart-per-armadi', breve: 'Tart per armadi', singolare: 'Tart per armadi', sigla: 'TAR' },
  cere: { id: 'cere', slug: 'cere-da-sciogliere', breve: 'Cera da sciogliere – Wax Melt', singolare: 'Cera da sciogliere – Wax Melt', sigla: 'WAX' },
  regalo: { id: 'regalo', slug: 'confezioni-regalo', breve: 'Confezioni regalo', singolare: 'Confezione regalo', sigla: 'REG' },
};

export const categorie: Categoria[] = (Object.keys(base) as CategoriaId[]).map((id) => {
  const t = (categorieTesti as Record<string, { titolo: string; intro: string; immagine: string }>)[id];
  return { ...base[id], titolo: t?.titolo || base[id].breve, intro: t?.intro || '', immagine: t?.immagine || '' };
});

export const categoriaById = (id: string) => categorie.find((c) => c.id === id);

export interface Prodotto {
  slug: string;
  nome: string;
  categoria: CategoriaId;
  creatrice: CreatriceId;
  codice: string;
  profumazione: string;
  note: string;
  peso: number | null;
  prezzo: number | null;
  descrizione: string;
  foto: { immagine: string; alt?: string }[];
  /** disponibile = si può ordinare (pronto o su ordinazione) */
  disponibile: boolean;
  stato: 'disponibile' | 'ordinazione' | 'esaurito' | 'abreve';
  /** pezzi disponibili; null = non gestita */
  quantita: number | null;
  /** mostra “Disponibilità limitata” quando la quantità non è indicata */
  limitata: boolean;
  /** testo al posto di “Non disponibile” quando il prodotto è esaurito (es. “Diffusore terminato”) */
  testoEsaurito: string;
  nuovo: boolean;
  pubblicato: boolean;
  archiviato: boolean;
  composizione: string;
  modalitaUso: string;
  avvertenze: string;
  ordine: number | null;
  bozza: boolean;
  /** confezione con cera a scelta: CHF aggiunti al prezzo della cera; null = prodotto normale */
  supplemento: number | null;
}

const files = import.meta.glob<{ default: any }>('../content/prodotti/*.json', { eager: true });

export const tutti: Prodotto[] = Object.entries(files).map(([path, mod]) => {
  const d = mod.default || {};
  const slug = path.split('/').pop()!.replace(/\.json$/, '');
  const num = (v: unknown) => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v));
  return {
    slug,
    nome: String(d.nome || slug),
    categoria: (d.categoria || 'candele') as CategoriaId,
    creatrice: (d.creatrice || 'sabrina') as CreatriceId,
    codice: String(d.codice || ''),
    profumazione: String(d.profumazione || ''),
    note: String(d.note || ''),
    peso: num(d.peso),
    prezzo: num(d.prezzo),
    descrizione: String(d.descrizione || ''),
    foto: (Array.isArray(d.foto) ? d.foto : []).filter((f: any) => f && f.immagine),
    quantita: num(d.quantita),
    limitata: !!d.limitata,
    testoEsaurito: String(d.testoEsaurito || ''),
    stato: (num(d.quantita) !== null
      ? (num(d.quantita)! > 0 ? 'disponibile' : 'abreve')
      : ['disponibile', 'ordinazione', 'esaurito'].includes(d.disponibilita) ? d.disponibilita : d.disponibile === false ? 'esaurito' : 'disponibile') as Prodotto['stato'],
    disponibile: num(d.quantita) !== null ? num(d.quantita)! > 0 : d.disponibilita ? d.disponibilita !== 'esaurito' : d.disponibile !== false,
    nuovo: !!d.nuovo,
    pubblicato: d.pubblicato !== false,
    archiviato: !!d.archiviato,
    composizione: String(d.composizione || ''),
    modalitaUso: String(d.modalitaUso || ''),
    avvertenze: String(d.avvertenze || ''),
    ordine: num(d.ordine),
    bozza: d.pubblicato === false,
    supplemento: num(d.supplementoConfezione),
  };
});

/** Creatrice attiva sul sito: se spenta, i suoi prodotti e i suoi contatti non compaiono. */
export const creatriceAttiva = (id: CreatriceId) => (settings.creatrici as any)[id]?.attiva !== false;
export const creatriciAttive = (['sabrina', 'daniela'] as CreatriceId[]).filter(creatriceAttiva);

/** La pagina “La nostra storia” è visibile? */
export const storiaVisibile = (settings as any).storiaVisibile !== false;

/** Prodotti visibili sul sito: pubblicati, non archiviati, di una creatrice attiva (in anteprima anche le bozze). */
export const prodotti: Prodotto[] = tutti
  .filter((p) => !p.archiviato && (p.pubblicato || ANTEPRIMA) && creatriceAttiva(p.creatrice) && categoriaById(p.categoria))
  // Le creazioni più nuove (numero d'ordine più alto) compaiono per prime.
  .sort((a, b) => (b.ordine ?? 0) - (a.ordine ?? 0) || a.nome.localeCompare(b.nome, 'it'));

/** Cere che si possono scegliere per una confezione: disponibili, con prezzo, della stessa creatrice. */
export const cereAScelta = (p: Prodotto): Prodotto[] =>
  p.supplemento === null ? [] : prodotti
    .filter((c) => c.categoria === 'cere' && c.creatrice === p.creatrice && c.disponibile && c.prezzo !== null)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'it'));
export const prezzoConfezione = (p: Prodotto, cera: Prodotto) => Math.round((cera.prezzo! + p.supplemento!) * 100) / 100;

// Per queste confezioni il prezzo mostrato è quello di partenza; senza cere disponibili non si possono ordinare.
for (const p of prodotti) {
  if (p.supplemento === null) continue;
  const prezzi = cereAScelta(p).map((c) => prezzoConfezione(p, c));
  p.prezzo = prezzi.length ? Math.min(...prezzi) : null;
  if (!prezzi.length) { p.disponibile = false; p.stato = 'abreve'; }
}

export const prodottiDi = (cat: CategoriaId) => prodotti.filter((p) => p.categoria === cat);

export const urlProdotto = (p: Prodotto) => `/${categoriaById(p.categoria)!.slug}/${p.slug}/`;

/** Prezzo di un pezzo (in CHF nei dati), mostrato nella valuta indicata. */
export const formatPrezzo = (v: number | null, valuta: Valuta = 'chf') =>
  v === null ? 'Prezzo su richiesta' : formatta(valuta === 'eur' ? inEuro(v, settings.cambioEuro) : v, valuta);

/** Come formatPrezzo, con “da” quando il prezzo dipende dalla cera scelta. */
export const prezzoProdotto = (p: Prodotto, valuta: Valuta = 'chf') => (p.supplemento !== null && p.prezzo !== null ? 'da ' : '') + formatPrezzo(p.prezzo, valuta);

export const nomeCreatrice = (id: CreatriceId) => settings.creatrici[id]?.nome || id;

const soloCifre = (n: string) => {
  let d = (n || '').replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  else if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '41' + d.slice(1); // numero svizzero scritto come 079…
  return d.replace(/\D/g, '');
};

export const numeroWhatsApp = (id: CreatriceId) => soloCifre(settings.creatrici[id]?.whatsapp || '');

export const linkWhatsApp = (id: CreatriceId, testo: string) => {
  const n = numeroWhatsApp(id);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(testo)}` : '';
};

/** Prezzo totale per la quantità scelta (stessa logica usata nel browser). */
export const formatTotale = (prezzo: number | null, quantita: number) =>
  prezzo === null ? 'da comunicare' : quantita > 1 ? `${formatPrezzo(prezzo * quantita)} (${quantita} × ${formatPrezzo(prezzo)})` : formatPrezzo(prezzo);

/** Etichetta di disponibilità mostrata sul sito. */
export const tempiOrdinazione = (settings as any).tempiOrdinazione || '';
export const etichettaStato = (p: Prodotto, lunga = false) =>
  p.stato === 'abreve' ? 'Disponibile a breve'
  : p.stato === 'ordinazione'
    ? lunga && tempiOrdinazione ? `Su ordinazione · pronto in ${tempiOrdinazione}` : 'Su ordinazione'
  : p.stato === 'esaurito' ? p.testoEsaurito || (lunga ? 'Al momento non disponibile' : 'Non disponibile')
  : p.quantita !== null ? (p.quantita === 1 ? 'Disponibile l’ultimo pezzo' : `Disponibili ultimi ${p.quantita} pezzi`)
  : p.limitata ? 'Disponibilità limitata'
  : 'Disponibile';

/** Si può ordinare adesso: solo in questo caso il messaggio contiene il link alla foto. */
export const ordinabile = (p: Prodotto) => p.stato !== 'esaurito' && p.stato !== 'abreve';

export const modelloMessaggio = (p: Prodotto): string =>
  p.stato === 'esaurito' || p.stato === 'abreve' ? settings.messaggioNonDisponibile
  : p.stato === 'ordinazione' ? ((settings as any).messaggioOrdinazione || settings.messaggioOrdine)
  : settings.messaggioOrdine;

export const messaggioOrdine = (p: Prodotto, quantita = 1) => {
  const modello = modelloMessaggio(p);
  const condividi = ordinabile(p) && p.codice && p.supplemento === null
    ? rigaCondividi(new URL('/ho-comprato/', import.meta.env.SITE).href, [{ c: p.codice, q: quantita }]) : '';
  return condividi + modello
    .replaceAll('{nome}', p.supplemento !== null ? `${p.nome} (cera da scegliere)` : p.nome)
    .replaceAll('{codice}', p.codice || '—')
    .replaceAll('{quantita}', String(quantita))
    .replaceAll('{totale}', p.supplemento !== null ? 'in base alla cera scelta' : formatTotale(p.prezzo, quantita) + rigaConsegna('chf'))
    + (ordinabile(p) ? rigaFoto(new URL(urlProdotto(p), import.meta.env.SITE).href) : '');
};

export const instagramUrl = settings.instagram ? `https://www.instagram.com/${settings.instagram.replace(/^@/, '')}/` : '';
