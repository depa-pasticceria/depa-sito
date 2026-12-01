export default function sitemap() {
	return [
		{
			url: 'https://depapastryshop.com/',
			lastModified: new Date(),
			changeFrequency: 'weekly',
			priority: 1,
		},
		{
			url: 'https://depapastryshop.com/privacy',
			lastModified: new Date('2026-12-01'),
			changeFrequency: 'yearly',
			priority: 0.1,
		},
	];
}
