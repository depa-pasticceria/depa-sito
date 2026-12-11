// Sezione di Natale: i contenuti arrivano dal blocco "natale" della Home in Storyblok.
// I valori qui sotto sono solo la riserva (Natale 2026, confermati da Mauro il 2026-12-03),
// usati se il blocco non c'è ancora o se un campo è vuoto. Il Tradizionale va sempre per primo.
import { assetUrl } from '@/lib/business';

import { RISERVA, GUSTI, FESTE } from '@/lib/natale-riserva.mjs';

export { RISERVA, GUSTI, FESTE };

// Il blocco della Home che rappresenta il Natale (il vecchio "novita" usa solo la riserva).
export const bloccoNatale = (story) =>
	story?.content?.body?.find((b) => b.component === 'natale' || b.component === 'novita');

// Unisce i campi di Storyblok alla riserva: testi, gusti con prezzi e foto, dolci delle feste.
export function datiNatale(blok) {
	const c = blok?.component === 'natale' ? blok : {};
	const testi = Object.fromEntries(Object.entries(RISERVA).map(([k, v]) => [k, (c[k] || '').trim() || v]));
	testi.prenota_entro = String(c.prenota_entro || RISERVA.prenota_entro).slice(0, 10);

	const gusti = c.gusti?.length
		? c.gusti.map((g) => ({
				id: g._uid,
				nome: g.nome,
				prezzo: g.prezzo ? Number(g.prezzo) : undefined,
				foto: assetUrl(g.foto),
				interno: assetUrl(g.foto_interno),
			}))
		: GUSTI.map((g) => ({
				id: g.src,
				nome: g.nome,
				prezzo: g.prezzo,
				foto: `/images/natale/${g.src}.jpg`,
				interno: `/images/natale/${g.dettaglio}.jpg`,
			}));

	const feste = c.dolci_feste?.length
		? c.dolci_feste.map((d) => ({
				id: d._uid,
				nome: d.nome,
				gusti: d.gusti,
				foto: (d.foto || []).map(assetUrl).filter(Boolean),
			}))
		: FESTE.map((d) => ({ id: d.nome, nome: d.nome, gusti: d.gusti, foto: d.foto.map((f) => `/images/natale/feste/${f}`) }));

	return { ...testi, gusti, feste };
}

// Menu di Natale per schema.org (Bakery.hasMenu): Google collega i panettoni alla pasticceria e alla sua zona.
// Si usa MenuItem e non Product: il sito non vende online, e un Product senza "offers" propri
// genera l'errore "Snippet prodotto" in Search Console (segnalato il 2026-12-11).
export function menuNatale(domain, dati) {
	const assoluta = (src) => (src?.startsWith('/') ? `${domain}${src}` : src);
	return {
		'@type': 'Menu',
		name: `${dati.etichetta}: panettone artigianale e dolci delle feste`,
		hasMenuSection: [
			{
				'@type': 'MenuSection',
				name: 'Panettone artigianale',
				hasMenuItem: dati.gusti.map((g) => ({
					'@type': 'MenuItem',
					name: `Panettone artigianale ${g.nome}`,
					image: assoluta(g.foto),
					offers: g.prezzo
						? {
								'@type': 'Offer',
								price: g.prezzo,
								priceCurrency: 'EUR',
								availability: 'https://schema.org/PreOrder',
								priceValidUntil: dati.prenota_entro,
							}
						: undefined,
				})),
			},
			{
				'@type': 'MenuSection',
				name: 'Dolci delle feste',
				hasMenuItem: dati.feste.map((d) => ({
					'@type': 'MenuItem',
					name: d.nome,
					description: d.gusti ? `Gusti: ${d.gusti}` : undefined,
					image: assoluta(d.foto[0]),
				})),
			},
		],
	};
}
