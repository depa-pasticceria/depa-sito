import { after } from 'next/server';

// API Conversions di Meta: riceve dal browser gli stessi eventi del Pixel (con lo stesso event_id,
// così Meta li deduplica) e li inoltra lato server, aggiungendo IP, browser e cookie _fbp/_fbc.
// Gli eventi lato server non vengono bloccati da adblock e da Safari, quindi Meta ne vede di più.

const PIXEL_ID = '1481452163950884';
const VERSIONE_API = process.env.META_API_VERSION || 'v24.0';

const EVENTI = new Set(['PageView', 'Contact', 'Lead', 'FindLocation']);
const CAMPI_CUSTOM = ['content_name', 'content_category'];

const DOMINI = new Set(['depapastryshop.com', 'www.depapastryshop.com']);
if (process.env.VERCEL_URL) DOMINI.add(process.env.VERCEL_URL);
if (process.env.VERCEL_BRANCH_URL) DOMINI.add(process.env.VERCEL_BRANCH_URL);
if (process.env.NODE_ENV !== 'production' || process.env.META_CONSENTI_LOCALHOST) DOMINI.add('localhost');

function host(indirizzo) {
	try {
		return new URL(indirizzo).hostname;
	} catch {
		return null;
	}
}

const testo = (valore, massimo = 200) =>
	typeof valore === 'string' && valore.length > 0 && valore.length <= massimo ? valore : undefined;

export async function POST(request) {
	const token = process.env.META_CAPI_TOKEN;
	if (!token) return new Response(null, { status: 204 });

	// Accetta solo richieste partite dalle pagine del sito.
	if (!DOMINI.has(host(request.headers.get('origin')))) {
		return new Response(null, { status: 403 });
	}

	let dati;
	try {
		dati = await request.json();
	} catch {
		return new Response(null, { status: 400 });
	}

	const nome = dati?.event_name;
	const eventId = testo(dati?.event_id, 64);
	const url = testo(dati?.event_source_url, 1000);
	if (!EVENTI.has(nome) || !eventId || !url || !DOMINI.has(host(url))) {
		return new Response(null, { status: 400 });
	}

	const customData = {};
	for (const campo of CAMPI_CUSTOM) {
		const valore = testo(dati?.custom_data?.[campo], 100);
		if (valore) customData[campo] = valore;
	}

	const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip');
	const externalId = testo(dati?.external_id, 64);

	const evento = {
		event_name: nome,
		event_time: Math.floor(Date.now() / 1000),
		event_id: eventId,
		event_source_url: url,
		action_source: 'website',
		user_data: {
			client_ip_address: ip || undefined,
			client_user_agent: request.headers.get('user-agent') || undefined,
			fbp: request.cookies.get('_fbp')?.value,
			fbc: request.cookies.get('_fbc')?.value,
			external_id: externalId ? [externalId] : undefined,
		},
		...(Object.keys(customData).length ? { custom_data: customData } : {}),
	};

	const corpo = { data: [evento] };
	if (process.env.META_TEST_EVENT_CODE) corpo.test_event_code = process.env.META_TEST_EVENT_CODE;

	// Il browser riceve subito la risposta; l'invio a Meta avviene dopo.
	after(async () => {
		try {
			const risposta = await fetch(
				`https://graph.facebook.com/${VERSIONE_API}/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
				{ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) },
			);
			if (!risposta.ok) console.error('[meta-capi]', risposta.status, await risposta.text());
		} catch (errore) {
			console.error('[meta-capi]', errore);
		}
	});

	return new Response(null, { status: 204 });
}
