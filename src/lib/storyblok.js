import Page from '@/components/Page';
import Hero from '@/components/Hero';
import Prodotti from '@/components/Prodotti';
import Storia from '@/components/Storia';
import Eventi from '@/components/Eventi';
import Prenota from '@/components/Prenota';
import Galleria from '@/components/Galleria';
import Natale from '@/components/Natale';
import Vassoio from '@/components/Vassoio';
import { apiPlugin, storyblokInit } from '@storyblok/react/rsc';

export const getStoryblokApi = storyblokInit({
	accessToken: process.env.STORYBLOK_DELIVERY_API_TOKEN,
	use: [apiPlugin],
	components: {
		page: Page,
		hero: Hero,
		prodotti: Prodotti,
		storia: Storia,
		eventi: Eventi,
		prenota: Prenota,
		galleria: Galleria,
		// Durante le feste il blocco "novita" della Home mostra la sezione di Natale.
		novita: Natale,
		natale: Natale,
		vassoio: Vassoio,
	},
	apiOptions: {
		/** Set the correct region for your space. Learn more: https://www.storyblok.com/docs/packages/storyblok-js#example-region-parameter */
		region: process.env.STORYBLOK_REGION || 'eu',
		/** The following code is only required when creating a Storyblok space directly via the Blueprints feature. */
		endpoint: process.env.STORYBLOK_API_BASE_URL
			? `${new URL(process.env.STORYBLOK_API_BASE_URL).origin}/v2`
			: undefined,
	},
});
