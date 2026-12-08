import { getStoryblokApi } from '@/lib/storyblok';
import { DOMINIO } from '@/lib/business';

// Le pagine arrivano da Storyblok: una nuova pagina pubblicata entra nella sitemap da sola,
// con la data reale dell'ultima pubblicazione.
export const revalidate = 3600;

async function paginePubblicate() {
	try {
		const { data } = await getStoryblokApi().get('cdn/stories', {
			version: 'published',
			per_page: 100,
			filter_query: { component: { in: 'page' } },
		});
		return data.stories;
	} catch {
		return [];
	}
}

export default async function sitemap() {
	const stories = await paginePubblicate();
	const pagine = stories.map((story) => {
		const home = story.full_slug === 'home';
		return {
			url: home ? `${DOMINIO}/` : `${DOMINIO}/${story.full_slug.replace(/\/$/, '')}`,
			lastModified: new Date(story.published_at || story.updated_at || Date.now()),
			changeFrequency: home ? 'weekly' : 'monthly',
			priority: home ? 1 : 0.7,
		};
	});
	if (!pagine.some((p) => p.url === `${DOMINIO}/`)) {
		pagine.unshift({ url: `${DOMINIO}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 });
	}

	return [
		...pagine,
		{
			url: `${DOMINIO}/privacy`,
			lastModified: new Date('2026-12-08'),
			changeFrequency: 'yearly',
			priority: 0.1,
		},
	];
}
