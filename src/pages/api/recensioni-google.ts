// Recensioni del profilo Google (Places API). Google ne fornisce al massimo 5 e vieta di salvarle:
// si leggono al momento, solo quando il visitatore arriva alla sezione.
// Variabili su Vercel: GOOGLE_MAPS_API_KEY, GOOGLE_PLACE_ID. Finché mancano, la parte Google non compare.
import type { APIRoute } from 'astro';
export const prerender = false;
const env = (k: string) => process.env[k] || (import.meta.env[k] as string | undefined) || '';
const json = (v: unknown) => new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const GET: APIRoute = async () => {
  const key = env('GOOGLE_MAPS_API_KEY'), id = env('GOOGLE_PLACE_ID');
  if (!key || !id) return json({ attivo: false });
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=it`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) { console.error('Google Places', r.status, await r.text()); return json({ attivo: false }); }
    const d: any = await r.json();
    return json({
      attivo: true,
      media: d.rating ?? null,
      totale: d.userRatingCount ?? 0,
      url: d.googleMapsUri || '',
      scrivi: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(id)}`,
      recensioni: (d.reviews || []).map((x: any) => ({
        nome: x.authorAttribution?.displayName || '', profilo: x.authorAttribution?.uri || '', foto: x.authorAttribution?.photoUri || '',
        stelle: x.rating || 0, testo: x.text?.text || '', quando: x.relativePublishTimeDescription || '', url: x.googleMapsUri || '',
      })),
    });
  } catch (e) { console.error('Google Places', e); return json({ attivo: false }); }
};
