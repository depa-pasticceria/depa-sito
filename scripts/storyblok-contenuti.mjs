// Porta in Storyblok i contenuti che erano solo nel codice (8/12/2026):
// - Impostazioni: consegne, title e description SEO della Home
// - Home: blocco "natale" (testi, gusti con prezzi e foto, dolci delle feste) al posto di "novita"
// - Home, blocco "prenota": i due messaggi WhatsApp del modulo
// Salva SOLO BOZZE: la pubblicazione la decide Mauro. Si può rieseguire: non crea doppioni.
// Uso: node --env-file=.env.local scripts/storyblok-contenuti.mjs

import { readFile } from 'node:fs/promises';
import path from 'node:path';

const PAT = process.env.STORYBLOK_PAT;
const SPACE = process.env.STORYBLOK_SPACE_ID || '295715506027715';
const BASE = `https://mapi.storyblok.com/v1/spaces/${SPACE}`;
if (!PAT) throw new Error('Serve STORYBLOK_PAT in .env.local');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(method, url, body) {
	await wait(400); // limite Management API: 3 richieste al secondo
	const res = await fetch(`${BASE}${url}`, {
		method,
		headers: { Authorization: PAT, 'Content-Type': 'application/json' },
		body: body ? JSON.stringify(body) : undefined,
	});
	const text = await res.text();
	if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${text}`);
	return text ? JSON.parse(text) : {};
}

const f = (type, display_name, extra = {}) => ({ type, display_name, ...extra });
const text = (n, x) => f('text', n, x);
const textarea = (n, x) => f('textarea', n, x);

// ---------- 1. Schema dei blocchi ----------

const NUOVI = [
	{
		name: 'gusto_panettone',
		display_name: 'Gusto di panettone',
		schema: {
			nome: text('Nome del gusto', { required: true }),
			prezzo: f('number', 'Prezzo in euro (vuoto = non mostrato nei dati per Google)'),
			foto: f('asset', 'Foto del panettone (fondo chiaro)', { filetypes: ['images'] }),
			foto_interno: f('asset', "Foto dell'interno (si apre al passaggio del mouse)", { filetypes: ['images'] }),
		},
	},
	{
		name: 'dolce_feste',
		display_name: 'Dolce delle feste',
		schema: {
			nome: text('Nome', { required: true }),
			gusti: text('Gusti (facoltativo, separati da virgola)'),
			foto: f('multiasset', 'Foto (si alternano in dissolvenza, la prima è la principale)', { filetypes: ['images'] }),
		},
	},
	{
		name: 'natale',
		display_name: 'Natale (panettoni e dolci delle feste)',
		schema: {
			etichetta: text('Etichetta in alto (es. Natale 2026)'),
			titolo: text('Titolo, prima riga'),
			titolo_evidenza: text('Titolo, seconda riga (in rosso)'),
			sottotitolo: textarea('Sottotitolo'),
			bottone: text('Testo bottone WhatsApp (panettone)'),
			messaggio_whatsapp: textarea('Messaggio WhatsApp precompilato (panettone)'),
			scadenza: text('Scadenza sotto il bottone (es. Prenota entro domenica 20 dicembre)'),
			prenota_entro: f('datetime', 'Ultimo giorno per prenotare (per Google)', { disable_time: true }),
			gusti: f('bloks', 'Gusti del panettone (il primo è il Tradizionale)', {
				restrict_components: true,
				component_whitelist: ['gusto_panettone'],
			}),
			titolo_feste: text('Titolo dei dolci delle feste'),
			dolci_feste: f('bloks', 'Dolci delle feste', { restrict_components: true, component_whitelist: ['dolce_feste'] }),
			bottone_feste: text('Testo bottone WhatsApp (dolci delle feste)'),
			messaggio_feste: textarea('Messaggio WhatsApp precompilato (dolci delle feste)'),
		},
	},
];

const AGGIUNTE = {
	impostazioni: {
		consegne: text('Consegne (frase mostrata in Prenota, vuoto = nascosta)'),
		seo_title: text('Title SEO della Home (max ~60 caratteri)', {
			description:
				'Dopo Natale: Depa Pastryshop | Pasticceria artigianale a Roccapiemonte (SA). Se vuoto si usa questo.',
		}),
		seo_description: textarea('Description SEO della Home (max ~155 caratteri)', {
			description:
				'Dopo Natale: Pasticceria a Roccapiemonte: sfogliatelle, babà, bignè, il vassoio della domenica e torte per matrimoni e cerimonie. Prenota su WhatsApp.',
		}),
	},
	prenota: {
		messaggio_prenotazione: textarea('Messaggio WhatsApp del modulo: prenotazione (prima riga)'),
		messaggio_evento: textarea('Messaggio WhatsApp del modulo: evento (prima riga)'),
	},
};

async function aggiornaSchema() {
	const { components } = await api('GET', '/components');
	const trova = (n) => components.find((c) => c.name === n);

	for (const c of NUOVI) {
		const esiste = trova(c.name);
		const payload = { component: { is_root: false, is_nestable: true, ...c } };
		if (esiste) {
			payload.component.schema = { ...esiste.schema, ...c.schema };
			await api('PUT', `/components/${esiste.id}`, payload);
		} else await api('POST', '/components', payload);
		console.log('blocco pronto:', c.name);
	}

	for (const [nome, campi] of Object.entries(AGGIUNTE)) {
		const c = trova(nome);
		const schema = { ...c.schema };
		let pos = Math.max(0, ...Object.values(schema).map((v) => v.pos ?? 0)) + 1;
		for (const [k, v] of Object.entries(campi)) if (!schema[k]) schema[k] = { ...v, pos: pos++ };
		await api('PUT', `/components/${c.id}`, { component: { ...c, schema } });
		console.log('campi aggiunti a:', nome);
	}

	// La pagina deve accettare il nuovo blocco "natale" tra le sezioni.
	const page = trova('page');
	const lista = page.schema.body.component_whitelist || [];
	if (!lista.includes('natale')) {
		const schema = { ...page.schema, body: { ...page.schema.body, component_whitelist: [...lista, 'natale'] } };
		await api('PUT', `/components/${page.id}`, { component: { ...page, schema } });
		console.log('pagina: aggiunto "natale" alle sezioni');
	}
}

// ---------- 2. Foto ----------

async function carica(file, nomeFinale, alt) {
	const found = await api('GET', `/assets?search=${encodeURIComponent(nomeFinale)}&per_page=10`);
	const same = found.assets?.find((a) => a.filename.endsWith(`/${nomeFinale}`));
	if (same) return { id: same.id, filename: same.filename, alt, fieldtype: 'asset' };

	const signed = await api('POST', '/assets', { filename: nomeFinale });
	const form = new FormData();
	for (const [k, v] of Object.entries(signed.fields)) form.append(k, v);
	form.append('file', new Blob([await readFile(file)]), nomeFinale);
	const up = await fetch(signed.post_url, { method: 'POST', body: form });
	if (!up.ok) throw new Error(`upload ${nomeFinale} -> ${up.status} ${await up.text()}`);
	await api('GET', `/assets/${signed.id}/finish_upload`);
	await api('PUT', `/assets/${signed.id}`, { asset: { alt } });
	console.log('foto caricata:', nomeFinale);
	return { id: signed.id, filename: signed.pretty_url, alt, fieldtype: 'asset' };
}

// ---------- 3. Contenuti (bozze) ----------

const uid = () => crypto.randomUUID();
const dir = path.join('public', 'images', 'natale');

async function storia(slug) {
	const { stories } = await api('GET', `/stories?with_slug=${slug}`);
	const { story } = await api('GET', `/stories/${stories[0].id}`);
	return story;
}

async function salvaBozza(story) {
	await api('PUT', `/stories/${story.id}`, { story: { content: story.content } });
	console.log('bozza salvata:', story.slug);
}

async function main() {
	const { RISERVA, GUSTI, FESTE } = await import('../src/lib/natale-riserva.mjs');

	await aggiornaSchema();

	// Impostazioni
	const imp = await storia('impostazioni');
	imp.content.consegne ||= 'Consegna su richiesta a Roccapiemonte e Castel San Giorgio.';
	imp.content.seo_title ||= 'Pasticceria e panettone artigianale a Roccapiemonte | Depa Pastryshop';
	imp.content.seo_description ||=
		'Panettone artigianale in sei gusti, fatto a mano a Roccapiemonte: prenotalo entro il 20 dicembre. Torrone, mostaccioli, roccocò e la pasticceria di ogni giorno.';
	await salvaBozza(imp);

	// Home
	const home = await storia('home');
	const body = home.content.body;

	if (!body.some((b) => b.component === 'natale')) {
		const gusti = [];
		for (const g of GUSTI) {
			gusti.push({
				_uid: uid(),
				component: 'gusto_panettone',
				nome: g.nome,
				prezzo: String(g.prezzo),
				foto: await carica(path.join(dir, `${g.src}.jpg`), `depa-panettone-${g.src}.jpg`, `Panettone artigianale ${g.nome}, Depa Pastryshop Roccapiemonte`),
				foto_interno: await carica(path.join(dir, `${g.dettaglio}.jpg`), `depa-panettone-${g.dettaglio}.jpg`, `Interno del panettone ${g.nome}, Depa Pastryshop`),
			});
		}
		const dolci = [];
		for (const d of FESTE) {
			const foto = [];
			for (const file of d.foto) {
				foto.push(await carica(path.join(dir, 'feste', file), `depa-natale-${file}`, `${d.nome} di Depa Pastryshop`));
			}
			dolci.push({ _uid: uid(), component: 'dolce_feste', nome: d.nome, gusti: d.gusti || '', foto });
		}
		const natale = {
			_uid: uid(),
			component: 'natale',
			...RISERVA,
			prenota_entro: `${RISERVA.prenota_entro} 00:00`,
			gusti,
			dolci_feste: dolci,
		};
		const i = body.findIndex((b) => b.component === 'novita');
		if (i >= 0) body.splice(i, 1, natale);
		else body.splice(1, 0, natale);
		console.log('Home: blocco Natale al posto di Novità');
	}

	const prenota = body.find((b) => b.component === 'prenota');
	if (prenota) {
		prenota.messaggio_prenotazione ||= 'Ciao! Vorrei prenotare dei dolci.';
		prenota.messaggio_evento ||= 'Ciao! Vorrei informazioni per un evento.';
	}
	await salvaBozza(home);
	console.log('Fatto. Niente è stato pubblicato.');
}

main().catch((e) => {
	console.error(e.message);
	process.exit(1);
});
