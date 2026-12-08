import { createHmac, timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { DOMINIO, INDEXNOW_KEY } from '@/lib/business';

// Webhook di Storyblok, da chiamare a ogni pubblicazione (Settings > Webhooks > "Story published").
// 1. aggiorna subito il sito invece di aspettare i 60 secondi della cache;
// 2. avvisa Bing e gli altri motori IndexNow, che passano a rileggere la pagina in poche ore.
// Richiede STORYBLOK_WEBHOOK_SECRET su Vercel, uguale al "Webhook secret" impostato in Storyblok.

const firmaValida = (corpo, firma, segreto) => {
	if (!firma || !segreto) return false;
	const attesa = Buffer.from(createHmac('sha1', segreto).update(corpo).digest('hex'));
	const ricevuta = Buffer.from(String(firma));
	return attesa.length === ricevuta.length && timingSafeEqual(attesa, ricevuta);
};

const urlDellaStory = (slug) => {
	if (!slug || slug === 'home') return `${DOMINIO}/`;
	if (slug === 'impostazioni') return `${DOMINIO}/`;
	return `${DOMINIO}/${slug.replace(/\/$/, '')}`;
};

// In alternativa alla firma: il segreto nell'indirizzo del webhook (?secret=...),
// per quando Storyblok non mostra il campo "Webhook secret".
const segretoNellUrl = (request, segreto) => {
	const ricevuto = new URL(request.url).searchParams.get('secret');
	if (!ricevuto || !segreto) return false;
	const a = Buffer.from(ricevuto);
	const b = Buffer.from(segreto);
	return a.length === b.length && timingSafeEqual(a, b);
};

export async function POST(request) {
	const corpo = await request.text();
	const segreto = process.env.STORYBLOK_WEBHOOK_SECRET;
	if (!firmaValida(corpo, request.headers.get('webhook-signature'), segreto) && !segretoNellUrl(request, segreto)) {
		return Response.json({ ok: false }, { status: 401 });
	}

	let dati = {};
	try {
		dati = JSON.parse(corpo);
	} catch {}

	// Le impostazioni (orari, telefono...) sono nel layout: si aggiorna tutto il sito.
	revalidatePath('/', 'layout');

	const url = urlDellaStory(dati.full_slug);
	const urlList = [...new Set([url, `${DOMINIO}/llms.txt`])];
	let indexnow = 'non inviato';
	if (dati.action === 'published' || dati.action === undefined) {
		try {
			const risposta = await fetch('https://api.indexnow.org/indexnow', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json; charset=utf-8' },
				body: JSON.stringify({
					host: new URL(DOMINIO).host,
					key: INDEXNOW_KEY,
					keyLocation: `${DOMINIO}/${INDEXNOW_KEY}.txt`,
					urlList,
				}),
			});
			indexnow = risposta.status;
		} catch {
			indexnow = 'errore';
		}
	}

	return Response.json({ ok: true, urlList, indexnow });
}
