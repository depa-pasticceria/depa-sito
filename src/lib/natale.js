// Dati di Natale 2026, usati dalla sezione in Home e dai dati strutturati per Google (layout).
// Prezzi e gusti confermati da Mauro il 2026-12-03. Il Tradizionale va sempre per primo.

export const PRENOTA_ENTRO = '2026-12-20';

// Foto Briavisual su fondo chiaro (Pan-33, 34, 32, 30, 31, 35), fondo portato a bianco.
// dettaglio: l'interno (Pan-18, 16, 21, 20, 19, 17), si apre al passaggio del mouse. Cioccolato 70% = Pan-19 e noci e fichi = Pan-17 da confermare con Mauro.
export const GUSTI = [
	{ src: 'crema-tradizionale', dettaglio: 'interno-tradizionale', nome: 'Tradizionale', prezzo: 30 },
	{ src: 'crema-albicocca', dettaglio: 'interno-albicocca', nome: 'Albicocca Pellecchiella', prezzo: 35 },
	{ src: 'crema-pistacchio', dettaglio: 'interno-pistacchio', nome: 'Pistacchio', prezzo: 35 },
	{ src: 'crema-frutti-di-bosco', dettaglio: 'interno-frutti-di-bosco', nome: 'Frutti di bosco', prezzo: 35 },
	{ src: 'crema-cioccolato', dettaglio: 'interno-cioccolato', nome: 'Cioccolato 70%', prezzo: 35 },
	{ src: 'crema-noci-e-fichi', dettaglio: 'interno-noci-e-fichi', nome: 'Cioccolato, noci e fichi', prezzo: 35 },
];

// Foto quadrate in dissolvenza: primi piani e dolci interi da più angolazioni (Dol Nat 18 esclusa, venuta male).
// La prima foto di ogni dolce è quella che lo fa riconoscere subito.
export const FESTE = [
	{
		nome: 'Torrone morbido',
		gusti: 'nocciola, pistacchio, caffè, marron glacé',
		foto: ['torrone-16.jpg', 'torrone-6.jpg', 'torrone-15.jpg', 'torrone-5.jpg', 'torrone-17.jpg', 'torrone-7.jpg', 'torrone-4.jpg'],
	},
	{
		nome: 'Mostaccioli',
		gusti: 'classico, pera e castagne, noci e fichi, limone',
		foto: [
			'mostaccioli-30.jpg', 'mostaccioli-27.jpg', 'mostaccioli-32.jpg', 'mostaccioli-25.jpg', 'mostaccioli-31.jpg', 'mostaccioli-24.jpg',
			'mostaccioli-35.jpg', 'mostaccioli-29.jpg', 'mostaccioli-28.jpg', 'mostaccioli-33.jpg', 'mostaccioli-26.jpg', 'mostaccioli-34.jpg',
		],
	},
	{
		nome: 'Roccocò',
		foto: ['roccoco-41.jpg', 'roccoco-42.jpg', 'roccoco-37.jpg', 'roccoco-39.jpg', 'roccoco-36.jpg', 'roccoco-38.jpg', 'roccoco-40.jpg'],
	},
];

// Catalogo per schema.org: Google collega i panettoni alla pasticceria e alla sua zona.
export function catalogoNatale(domain) {
	const marca = { '@type': 'Brand', name: 'Depa Pastryshop' };
	return {
		'@type': 'OfferCatalog',
		name: 'Natale 2026: panettone artigianale e dolci delle feste',
		itemListElement: [
			...GUSTI.map((g) => ({
				'@type': 'Offer',
				price: g.prezzo,
				priceCurrency: 'EUR',
				availability: 'https://schema.org/PreOrder',
				priceValidUntil: PRENOTA_ENTRO,
				itemOffered: {
					'@type': 'Product',
					name: `Panettone artigianale ${g.nome}`,
					image: `${domain}/images/natale/${g.src}.jpg`,
					brand: marca,
				},
			})),
			...FESTE.map((d) => ({
				'@type': 'Offer',
				itemOffered: {
					'@type': 'Product',
					name: d.nome,
					description: d.gusti ? `Gusti: ${d.gusti}` : undefined,
					image: `${domain}/images/natale/feste/${d.foto[0]}`,
					brand: marca,
				},
			})),
		],
	};
}
