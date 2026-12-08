// Dati del negozio: unica fonte per dati strutturati, llms.txt, indicazioni e pagine legali.
// Nome, indirizzo, telefoni, orari e social si modificano in Storyblok (story "impostazioni"):
// qui stanno solo i dati che non cambiano e le funzioni che li combinano.

export const DOMINIO = 'https://depapastryshop.com';

// Dati legali (visibili nella pagina privacy).
export const TITOLARE = { nome: 'DEPA di De Pascale Antonio', piva: 'IT06151640650' };

export const SEDE = {
	cap: '84086',
	paese: 'IT',
	// Pin della scheda Google (all'altezza del civico 102, dove Street View vede il negozio).
	// Se il pin su Google Business Profile viene spostato, aggiornare anche qui.
	geo: { lat: 40.7666468, lng: 14.6748861 },
};

// Consegne (Mauro, 8/12/2026): solo su richiesta, solo in questi due comuni, entro circa 5 km.
export const CONSEGNE = 'Consegna su richiesta a Roccapiemonte e Castel San Giorgio.';

// Chiave pubblica IndexNow: deve coincidere con il file public/<chiave>.txt
export const INDEXNOW_KEY = 'dc6698adcc1fa8b56c6794cb0478263c';

const GIORNI = {
	lunedi: 'Monday',
	martedi: 'Tuesday',
	mercoledi: 'Wednesday',
	giovedi: 'Thursday',
	venerdi: 'Friday',
	sabato: 'Saturday',
	domenica: 'Sunday',
};
const ORDINE = Object.keys(GIORNI);

const normalizza = (s) =>
	s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const ora = (h) => {
	const [hh, mm = '00'] = h.split(/[:.]/);
	return `${hh.padStart(2, '0')}:${mm.padEnd(2, '0')}`;
};

// Trasforma gli orari scritti in Storyblok ("Martedì-sabato 8-20", "Domenica 8-14", "Lunedì chiuso")
// nel formato schema.org. Se una riga non si capisce restituisce [], così Google non riceve orari sbagliati.
export function orariStrutturati(testo = '') {
	const risultato = [];
	for (const riga of testo.split('\n').map((r) => normalizza(r.trim())).filter(Boolean)) {
		if (/chius/.test(riga)) continue;
		const m = riga.match(
			/^([a-z]+)(?:\s*(?:-|–|a|al)\s*([a-z]+))?\s+(\d{1,2}(?:[:.]\d{2})?)\s*(?:-|–)\s*(\d{1,2}(?:[:.]\d{2})?)$/,
		);
		const da = m && ORDINE.indexOf(m[1]);
		const a = m && (m[2] ? ORDINE.indexOf(m[2]) : da);
		if (!m || da < 0 || a < 0 || a < da) return [];
		const giorni = ORDINE.slice(da, a + 1).map((g) => GIORNI[g]);
		risultato.push({
			'@type': 'OpeningHoursSpecification',
			dayOfWeek: giorni.length === 1 ? giorni[0] : giorni,
			opens: ora(m[3]),
			closes: ora(m[4]),
		});
	}
	return risultato;
}

// "081 2596684" -> "+390812596684"
export const telefonoInternazionale = (numero = '') => {
	const cifre = String(numero).replace(/\D/g, '');
	if (!cifre) return undefined;
	return cifre.startsWith('39') && cifre.length > 10 ? `+${cifre}` : `+39${cifre}`;
};

export const indirizzoCompleto = (s) => `${s.via}, ${SEDE.cap} ${s.citta} (${s.provincia})`;

// Ricerca per nome e indirizzo: Google apre la scheda del negozio, non solo il punto sulla mappa.
const ricercaMaps = (s) => encodeURIComponent(`${s.nome}, ${s.via}, ${SEDE.cap} ${s.citta}`);
export const mappaUrl = (s) => `https://www.google.com/maps/search/?api=1&query=${ricercaMaps(s)}`;
export const indicazioniUrl = (s) => `https://www.google.com/maps/dir/?api=1&destination=${ricercaMaps(s)}`;

export const assetUrl = (asset) => {
	const src = asset?.filename;
	if (!src) return undefined;
	return src.startsWith('//') ? `https:${src}` : src;
};

const righe = (testo = '') => testo.split('\n').map((r) => r.trim()).filter(Boolean);

// Dati strutturati Bakery per tutte le pagine (layout).
export function bakeryJsonLd(s, extra = {}) {
	const orari = orariStrutturati(s.orari);
	return {
		'@context': 'https://schema.org',
		'@type': 'Bakery',
		'@id': `${DOMINIO}/#bakery`,
		name: s.nome,
		legalName: TITOLARE.nome,
		vatID: TITOLARE.piva,
		url: `${DOMINIO}/`,
		// Logo scuro: Google lo mostra su fondo bianco (quello di Storyblok è bianco su trasparente).
		logo: `${DOMINIO}/images/logo/depa-logo-nero-transparent.png`,
		image: `${DOMINIO}/og.jpg`,
		description: `Pasticceria artigianale a ${s.citta} (${s.provincia}): pasticceria fresca, torte, dolci per cerimonie e il vassoio della domenica, da prenotare su WhatsApp e ritirare in negozio.`,
		telephone: telefonoInternazionale(s.telefono),
		priceRange: '€€',
		address: {
			'@type': 'PostalAddress',
			streetAddress: s.via,
			postalCode: SEDE.cap,
			addressLocality: s.citta,
			addressRegion: s.provincia,
			addressCountry: SEDE.paese,
		},
		geo: { '@type': 'GeoCoordinates', latitude: SEDE.geo.lat, longitude: SEDE.geo.lng },
		hasMap: mappaUrl(s),
		openingHoursSpecification: orari.length ? orari : undefined,
		areaServed: righe(s.zone_servite).map((name) => ({ '@type': 'City', name })),
		sameAs: [s.instagram, s.facebook].filter(Boolean),
		...extra,
	};
}
