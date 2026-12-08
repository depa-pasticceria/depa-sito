// Valori di riserva della sezione di Natale (Natale 2026, confermati da Mauro il 2026-12-03).
// Senza import: li usa sia il sito sia scripts/storyblok-contenuti.mjs. Il Tradizionale va sempre per primo.
export const RISERVA = {
	etichetta: 'Natale 2026',
	titolo: 'Panettone',
	titolo_evidenza: 'a modo mio',
	// "panettone artigianale" + "Roccapiemonte" nel testo visibile: è la ricerca da intercettare.
	sottotitolo: 'Il nostro panettone artigianale in sei gusti, fatto a mano nel laboratorio di Roccapiemonte.',
	bottone: 'Prenota il tuo panettone',
	messaggio_whatsapp: 'Ciao, vorrei prenotare un panettone',
	scadenza: 'Prenota entro domenica 20 dicembre',
	prenota_entro: '2026-12-20',
	titolo_feste: 'Per la tavola delle feste',
	bottone_feste: 'Prenota ora',
	messaggio_feste: 'Ciao, vorrei prenotare i dolci di Natale',
};

// Foto Briavisual su fondo chiaro (Pan-33, 34, 32, 30, 31, 35); interno = Pan-18, 16, 21, 20, 19, 17.
export const GUSTI = [
	{ src: 'crema-tradizionale', dettaglio: 'interno-tradizionale', nome: 'Tradizionale', prezzo: 30 },
	{ src: 'crema-albicocca', dettaglio: 'interno-albicocca', nome: 'Albicocca Pellecchiella', prezzo: 35 },
	{ src: 'crema-pistacchio', dettaglio: 'interno-pistacchio', nome: 'Pistacchio', prezzo: 35 },
	{ src: 'crema-frutti-di-bosco', dettaglio: 'interno-frutti-di-bosco', nome: 'Frutti di bosco', prezzo: 35 },
	{ src: 'crema-cioccolato', dettaglio: 'interno-cioccolato', nome: 'Cioccolato 70%', prezzo: 35 },
	{ src: 'crema-noci-e-fichi', dettaglio: 'interno-noci-e-fichi', nome: 'Cioccolato, noci e fichi', prezzo: 35 },
];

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

