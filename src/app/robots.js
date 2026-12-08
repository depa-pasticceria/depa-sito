import { DOMINIO } from '@/lib/business';

// Tutti i motori e gli assistenti AI (GPTBot, ClaudeBot, PerplexityBot, Google-Extended...) sono ammessi:
// per Depa farsi leggere e citare è un obiettivo. Fuori solo le anteprime di Storyblok e le API.
export default function robots() {
	return {
		rules: { userAgent: '*', allow: '/', disallow: ['/preview/', '/api/'] },
		sitemap: `${DOMINIO}/sitemap.xml`,
		host: DOMINIO,
	};
}
