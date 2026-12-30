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
