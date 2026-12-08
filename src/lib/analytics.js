import { metaEvento } from '@/lib/meta';

// Google Analytics 4 (ID di misurazione pubblico, non è un segreto).
export const GA_ID = 'G-9LKHKDYL26';

export { CHIAVE_CONSENSO } from '@/lib/consenso';

// Invia un evento a GA4 solo se è presente (e solo se il visitatore ha dato il consenso: ci pensa Consent Mode).
export function evento(nome, parametri = {}) {
	if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
		window.gtag('event', nome, parametri);
	}
}

// Contatto verso il negozio via WhatsApp: è la conversione principale del sito.
// Su Meta il modulo compilato vale come Lead, il pulsante diretto come Contact.
export function contattoWhatsApp(sorgente) {
	evento('generate_lead', { method: 'whatsapp', lead_source: sorgente });
	metaEvento(sorgente.startsWith('modulo') ? 'Lead' : 'Contact', {
		content_name: sorgente,
		content_category: 'whatsapp',
	});
}

export function contattoTelefono(sorgente) {
	evento('generate_lead', { method: 'telefono', lead_source: sorgente });
	metaEvento('Contact', { content_name: sorgente, content_category: 'telefono' });
}

// Indicazioni stradali verso il negozio: obiettivo del sito sono le visite in pasticceria.
export function indicazioniStradali(sorgente) {
	evento('click_directions', { lead_source: sorgente });
	metaEvento('FindLocation', { content_name: sorgente });
}
