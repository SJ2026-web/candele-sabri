// Recensioni scritte sul sito: salvate nel database Supabase “intrecci-dessenze”.
// La chiave qui sotto è pubblica per natura: permette solo di leggere le recensioni approvate
// e di inviarne una nuova, che resta nascosta finché non viene approvata (regole nel database).
const API = 'https://iycaokcrtofvtejcjxyr.supabase.co/rest/v1/recensioni';
const CHIAVE = 'sb_publishable_Ef0f3sgLtAatTg3wK6iGVA_0hZ_0RRP';

export interface Recensione { creata: string; nome: string | null; testo: string | null; stelle: number }

export const leggiRecensioni = async (): Promise<Recensione[]> => {
  const r = await fetch(`${API}?select=creata,nome,testo,stelle&approvata=is.true&order=creata.desc&limit=500`, { headers: { apikey: CHIAVE } });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};

export const inviaRecensione = async (v: { nome: string | null; testo: string | null; stelle: number }) => {
  const r = await fetch(API, {
    method: 'POST',
    headers: { apikey: CHIAVE, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(v),
  });
  if (!r.ok) throw new Error(String(r.status));
};

// Gestione (pagina riservata): ogni funzione del database controlla la chiave segreta contenuta nel link.
export interface RecensioneGestita extends Recensione { id: string; approvata: boolean }
const rpc = async (nome: string, dati: Record<string, unknown>) => {
  const r = await fetch(API.replace(/recensioni$/, `rpc/${nome}`), {
    method: 'POST', headers: { apikey: CHIAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(dati),
  });
  if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'chiave' : String(r.status));
  return r.status === 204 ? null : r.json();
};
/** Accesso con password: restituisce un codice di sessione valido 30 giorni. */
export const entra = (parola: string): Promise<{ esito: 'ok' | 'errata' | 'bloccato'; sessione?: string }> => rpc('gestione_entra', { parola });
export const esci = (chiave: string) => rpc('gestione_esci', { chiave });
export const elencoGestione = (chiave: string): Promise<RecensioneGestita[]> => rpc('gestione_elenco', { chiave });
export const approva = (chiave: string, id: string, valore: boolean) => rpc('gestione_approva', { chiave, id_recensione: id, valore });
export const elimina = (chiave: string, id: string) => rpc('gestione_elimina', { chiave, id_recensione: id });
