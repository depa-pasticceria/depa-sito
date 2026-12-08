import './globals.css';
import StoryblokProvider from '@/components/StoryblokProvider';
import { SettingsProvider } from '@/components/SettingsProvider';
import ScrollProgress from '@/components/ScrollProgress';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MotionProvider from '@/components/MotionProvider';
import Analytics from '@/components/Analytics';
import { museo } from '@/lib/fonts';
import { getSettings, storyVersion } from '@/lib/settings';
import { getPage } from '@/lib/stories';
import { bloccoNatale, catalogoNatale, datiNatale } from '@/lib/natale';
import { DOMINIO, bakeryJsonLd } from '@/lib/business';

const domain = DOMINIO;

// Title e description della Home si modificano in Storyblok (Impostazioni: "Title SEO" e "Description SEO").
// Questi sono solo i valori di riserva, se i campi sono vuoti.
const SEO_RISERVA = {
	title: 'Depa Pastryshop | Pasticceria artigianale a Roccapiemonte (SA)',
	description:
		'Pasticceria a Roccapiemonte: sfogliatelle, babà, bignè, il vassoio della domenica e torte per matrimoni e cerimonie. Prenota su WhatsApp.',
};

export async function generateMetadata() {
	const settings = await getSettings();
	const title = settings.seo_title?.trim() || SEO_RISERVA.title;
	const description = settings.seo_description?.trim() || SEO_RISERVA.description;
	return {
		metadataBase: new URL(domain),
		title,
		description,
		openGraph: {
			title,
			description,
			url: domain,
			siteName: settings.nome,
			locale: 'it_IT',
			type: 'website',
			images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Bignè di Depa Pastryshop su tagliere di legno' }],
		},
		twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
		alternates: { canonical: '/' },
		// Verifica del dominio in Meta Business (Brand safety > Domini)
		other: { 'facebook-domain-verification': 'kiigw1ukch0yg29iazc4hpwjkzmk60' },
	};
}

export const viewport = {
	themeColor: '#121210',
};

export default async function RootLayout({ children }) {
	const settings = await getSettings();

	// Dati del negozio da Storyblok (impostazioni) + lib/business.js; gli orari si leggono dal campo "orari".
	// Il catalogo di Natale c'è finché nella Home c'è il blocco Natale: togliendo il blocco sparisce anche qui.
	const home = await getPage('home', storyVersion).catch(() => null);
	const natale = bloccoNatale(home);
	const jsonLd = bakeryJsonLd(settings, natale ? { hasOfferCatalog: catalogoNatale(domain, datiNatale(natale)) } : {});

	return (
		<StoryblokProvider>
			<html lang="it" className={museo.variable}>
				<body className="grain bg-depa-black text-depa-panna antialiased">
					<script
						type="application/ld+json"
						dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
					/>
					<SettingsProvider value={settings}>
						<MotionProvider>
							<ScrollProgress />
							<Header />
							{children}
							<Footer />
						</MotionProvider>
						<Analytics />
					</SettingsProvider>
				</body>
			</html>
		</StoryblokProvider>
	);
}
