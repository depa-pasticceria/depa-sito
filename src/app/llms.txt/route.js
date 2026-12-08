import { getSettings, storyVersion } from '@/lib/settings';
import { getPage } from '@/lib/stories';
import { CONSEGNE, DOMINIO, indirizzoCompleto, indicazioniUrl } from '@/lib/business';
import { bloccoNatale, datiNatale } from '@/lib/natale';

// Riassunto in Markdown per gli assistenti AI (https://llmstxt.org).
// Si genera dagli stessi dati del sito (Storyblok + lib), quindi non va mai aggiornato a mano.
export const revalidate = 3600;

const righe = (testo = '') => testo.split('\n').map((r) => r.trim()).filter(Boolean);
const pulisci = (testo = '') => righe(testo).join(' ');
const blocco = (body, nome) => body.find((b) => b.component === nome);

const dataItaliana = (iso) =>
	new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });

export async function GET() {
	const s = await getSettings();
	const home = await getPage('home', storyVersion).catch(() => null);
	const body = home?.content?.body ?? [];

	const prodotti = blocco(body, 'prodotti');
	const vassoio = blocco(body, 'vassoio');
	const storia = blocco(body, 'storia');
	const eventi = blocco(body, 'eventi');

	const out = [];
	out.push(`# ${s.nome}`, '');
	out.push(
		`> Pasticceria artigianale a ${s.citta} (${s.provincia}). Pasticceria fresca, torte, dolci per cerimonie e il vassoio della domenica, da prenotare su WhatsApp e ritirare in negozio. Il sito è una vetrina: non vende online.`,
		'',
	);

	out.push('## Contatti e orari', '');
	out.push(`- Indirizzo: ${indirizzoCompleto(s)}`);
	out.push(`- Indicazioni stradali: ${indicazioniUrl(s)}`);
	if (s.telefono) out.push(`- Telefono: ${s.telefono}`);
	if (s.whatsapp) out.push(`- WhatsApp (prenotazioni): ${s.whatsapp}, https://wa.me/${s.whatsapp.replace(/\D/g, '')}`);
	if (s.orari) out.push(`- Orari: ${righe(s.orari).join('; ')}`);
	if (s.instagram) out.push(`- Instagram: ${s.instagram}`);
	if (s.facebook) out.push(`- Facebook: ${s.facebook}`);
	const zone = righe(s.zone_servite).filter((z) => z !== s.citta);
	if (zone.length) out.push(`- Comuni vicini: ${zone.join(', ')}`);
	out.push('');

	out.push('## Come prenotare', '');
	out.push(
		`Si prenota su WhatsApp o per telefono e si ritira in negozio. ${s.consegne?.trim() || CONSEGNE} Per matrimoni, battesimi e comunioni si chiedono informazioni su WhatsApp indicando occasione e numero di invitati.`,
		'',
	);

	// Natale: c'è finché nella Home c'è il blocco Natale.
	const blokNatale = bloccoNatale(home);
	if (blokNatale) {
		const n = datiNatale(blokNatale);
		out.push(`## ${n.etichetta}`, '');
		out.push(`Panettone artigianale, da prenotare entro il ${dataItaliana(n.prenota_entro)}:`, '');
		for (const g of n.gusti) out.push(`- ${g.nome}${g.prezzo ? `: ${g.prezzo} €` : ''}`);
		out.push('', `${n.titolo_feste}:`, '');
		for (const d of n.feste) out.push(`- ${d.nome}${d.gusti ? ` (${d.gusti})` : ''}`);
		out.push('');
	}

	if (prodotti) {
		out.push('## Prodotti', '');
		if (prodotti.intro) out.push(pulisci(prodotti.intro), '');
		for (const p of prodotti.prodotti ?? []) {
			out.push(`- ${p.nome}${p.descrizione ? `: ${pulisci(p.descrizione)}` : ''}`);
		}
		out.push('');
	}

	if (vassoio?.testo) {
		out.push(`## ${pulisci(vassoio.titolo || 'Il vassoio della domenica')}`, '', pulisci(vassoio.testo), '');
	}

	if (eventi?.intro) {
		const tipi = (eventi.eventi ?? []).map((e) => e.nome).filter(Boolean);
		out.push('## Dolci per eventi', '', pulisci(eventi.intro));
		if (tipi.length) out.push('', `Occasioni: ${tipi.join(', ')}.`);
		out.push('');
	}

	if (storia?.paragrafi?.length) {
		out.push('## Chi siamo', '');
		for (const p of storia.paragrafi) if (p.testo) out.push(pulisci(p.testo), '');
	}

	out.push('## Pagine', '');
	out.push(`- [Home](${DOMINIO}/): prodotti, vassoio della domenica, eventi, contatti`);
	out.push(`- [Privacy e cookie](${DOMINIO}/privacy)`);
	out.push('');

	return new Response(out.join('\n'), {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
	});
}
