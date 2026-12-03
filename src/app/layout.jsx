import './globals.css';
import StoryblokProvider from '@/components/StoryblokProvider';
import { SettingsProvider } from '@/components/SettingsProvider';
import ScrollProgress from '@/components/ScrollProgress';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MotionProvider from '@/components/MotionProvider';
import Analytics from '@/components/Analytics';
import { museo } from '@/lib/fonts';
import { getSettings } from '@/lib/settings';
import { lines } from '@/lib/utils';
import { catalogoNatale } from '@/lib/natale';

const domain = 'https://depapastryshop.com';
// Titolo e descrizione di Natale (fino al 25/12): dopo le feste tornare a
// 'Depa Pastryshop | Pasticceria artigianale a Roccapiemonte (SA)' e alla descrizione sotto commentata.
const title = 'Pasticceria e panettone artigianale a Roccapiemonte | Depa Pastryshop';
const description =
	'Panettone artigianale in sei gusti, fatto a mano a Roccapiemonte: prenotalo entro il 20 dicembre. Torrone, mostaccioli, roccocò e la pasticceria di ogni giorno.';
// 'Pasticceria a Roccapiemonte: sfogliatelle, babà, bignè al pistacchio, il vassoio della domenica e torte per matrimoni e cerimonie. Prenota su WhatsApp.';

export const metadata = {
	metadataBase: new URL(domain),
	title,
	description,
	openGraph: {
		title,
		description,
		url: domain,
		siteName: 'Depa Pastryshop',
		locale: 'it_IT',
		type: 'website',
		images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Bignè di Depa Pastryshop su tagliere di legno' }],
	},
	twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
	alternates: { canonical: '/' },
	// Verifica del dominio in Meta Business (Brand safety > Domini)
	other: { 'facebook-domain-verification': 'kiigw1ukch0yg29iazc4hpwjkzmk60' },
};

export const viewport = {
	themeColor: '#121210',
};

export default async function RootLayout({ children }) {
	const settings = await getSettings();

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Bakery',
		name: settings.nome,
		url: domain,
		image: `${domain}/og.jpg`,
		address: {
			'@type': 'PostalAddress',
			streetAddress: settings.via,
			postalCode: '84086',
			addressLocality: settings.citta,
			addressRegion: settings.provincia,
			addressCountry: 'IT',
		},
		telephone: settings.telefono ? `+39 ${settings.telefono}` : undefined,
		// Orari verificati (bio Instagram, confermati da Mauro)
		openingHoursSpecification: [
			{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '08:00', closes: '20:00' },
			{ '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '08:00', closes: '14:00' },
		],
		areaServed: lines(settings.zone_servite).map((name) => ({
			'@type': 'City',
			name,
		})),
		sameAs: [settings.instagram, settings.facebook].filter(Boolean),
		// Panettoni e dolci delle feste: da togliere dopo Natale insieme alla sezione
		hasOfferCatalog: catalogoNatale(domain),
	};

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
