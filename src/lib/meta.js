'use client';

import { consensoDato } from '@/lib/consenso';

// Meta Pixel "Depa - Pixel" (ID pubblico, non è un segreto). Il token dell'API Conversions invece
// è segreto: vive solo sul server, nella variabile d'ambiente META_CAPI_TOKEN.
export const PIXEL_ID = '1481452163950884';

const CHIAVE_VISITATORE = 'depa-visitatore';
const NOVANTA_GIORNI = 60 * 60 * 24 * 90;

// Ogni evento parte due volte, dal browser (Pixel) e dal server (API Conversions), con lo stesso
// event_id: Meta tiene il primo che arriva e scarta il doppione.
const nuovoId = () =>
	typeof crypto !== 'undefined' && crypto.randomUUID
		? crypto.randomUUID()
		: `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function leggiCookie(nome) {
	const trovato = document.cookie.split('; ').find((riga) => riga.startsWith(`${nome}=`));
	return trovato ? decodeURIComponent(trovato.slice(nome.length + 1)) : undefined;
}

// Identificativo anonimo del visitatore (external_id), uguale per Pixel e server: aiuta Meta a
// collegare gli eventi della stessa persona. Creato solo dopo il consenso.
function visitatore() {
	try {
		let id = window.localStorage.getItem(CHIAVE_VISITATORE);
		if (!id) {
			id = nuovoId();
			window.localStorage.setItem(CHIAVE_VISITATORE, id);
		}
		return id;
	} catch {
		return undefined;
	}
}

// Chi arriva da un annuncio ha ?fbclid= nell'indirizzo. Il Pixel lo trasforma nel cookie _fbc, ma
// si carica qualche secondo dopo: lo salviamo subito, così anche il primo evento lato server lo ha.
function salvaClickId() {
	const fbclid = new URLSearchParams(window.location.search).get('fbclid');
	if (!fbclid || leggiCookie('_fbc')) return;
	const valore = `fb.1.${Date.now()}.${fbclid}`;
	document.cookie = `_fbc=${encodeURIComponent(valore)}; max-age=${NOVANTA_GIORNI}; path=/; SameSite=Lax; Secure`;
}

let preparato = false;
let caricato = false;

// Coda di fbq (lo snippet ufficiale di Meta senza l'inserimento dello script): gli eventi si
// accumulano qui e partono quando fbevents.js arriva. Si chiama solo con il consenso.
export function preparaPixel() {
	if (preparato || typeof window === 'undefined') return;
	preparato = true;
	salvaClickId();

	if (!window.fbq) {
		const fbq = function (...argomenti) {
			if (fbq.callMethod) fbq.callMethod(...argomenti);
			else fbq.queue.push(argomenti);
		};
		fbq.push = fbq;
		fbq.loaded = true;
		fbq.version = '2.0';
		fbq.queue = [];
		window.fbq = fbq;
		if (!window._fbq) window._fbq = fbq;
	}

	// Il sito è una pagina sola con navigazione interna: i PageView li mandiamo noi, uno per
	// cambio di pagina, invece di lasciare al Pixel il conteggio automatico (che creerebbe doppioni).
	window.fbq.disablePushState = true;
	// Niente eventi automatici sui pulsanti: misuriamo solo quello che conta.
	window.fbq('set', 'autoConfig', false, PIXEL_ID);
	window.fbq('consent', 'grant');
	window.fbq('init', PIXEL_ID, { external_id: visitatore() });
}

// Lo script di Meta (circa 90 KB) arriva solo quando la pagina è già in uso, come Google Analytics.
export function caricaPixel() {
	if (caricato || !preparato) return;
	caricato = true;
	const script = document.createElement('script');
	script.async = true;
	script.src = 'https://connect.facebook.net/en_US/fbevents.js';
	document.head.appendChild(script);
}

export function revocaPixel() {
	if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
		window.fbq('consent', 'revoke');
	}
}

const attivo = () =>
	process.env.NODE_ENV === 'production' &&
	typeof window !== 'undefined' &&
	!window.location.pathname.startsWith('/preview') &&
	consensoDato();

// Evento standard Meta (PageView, Contact, Lead) da browser e server insieme.
export function metaEvento(nome, parametri = {}) {
	if (!attivo()) return;
	preparaPixel();
	const eventId = nuovoId();

	window.fbq('track', nome, parametri, { eventID: eventId });

	const corpo = JSON.stringify({
		event_name: nome,
		event_id: eventId,
		event_source_url: window.location.href,
		external_id: visitatore(),
		custom_data: parametri,
	});
	// keepalive: l'invio va a buon fine anche se il visitatore sta già aprendo WhatsApp
	fetch('/api/meta', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: corpo,
		keepalive: true,
	}).catch(() => {});
}
