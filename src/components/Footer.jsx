'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSettings } from '@/components/SettingsProvider';
import { usePathname } from 'next/navigation';
import { imageSrc, lines, linkSezione } from '@/lib/utils';
import { riapriConsenso } from '@/lib/consenso';

export default function Footer() {
	const settings = useSettings();
	const percorso = usePathname();
	const navItems = [
		...settings.menu,
		{
			_uid: 'cta',
			etichetta: settings.cta_etichetta,
			link: settings.cta_link,
		},
	];

	return (
		<footer className="bg-depa-black px-6 md:px-10 py-12 border-t border-depa-panna/10">
			<div className="mx-auto max-w-7xl">
				<div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
					<div className="relative h-8 w-24">
						<Image
							src={imageSrc(
								settings.logo,
								'/images/logo/depa-mark-bianco-transparent.png',
							)}
							alt={settings.nome}
							fill
							sizes="112px"
							className="object-contain object-left"
						/>
					</div>

					<nav className="flex flex-wrap gap-x-8 gap-y-2 text-xs tracking-[0.15em] uppercase text-depa-panna/50">
						{navItems.map((item) => (
							<a
								key={item._uid}
								href={linkSezione(item.link, percorso)}
								className="hover:text-depa-panna"
							>
								{item.etichetta}
							</a>
						))}
					</nav>

					<p className="text-xs text-depa-panna/55">
						&copy; {new Date().getFullYear()} {settings.nome} &middot;{' '}
						{settings.citta} ({settings.provincia})
					</p>
				</div>

				<div className="mt-8 pt-6 border-t border-depa-panna/5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-[11px] text-depa-panna/60">
					<p>Passa a trovarci anche da: {lines(settings.zone_servite).join(' · ')}.</p>
					<div className="flex gap-5">
						<Link href="/privacy" className="underline underline-offset-4 decoration-depa-panna/30 hover:text-depa-panna">
							Privacy e cookie
						</Link>
						<button
							type="button"
							onClick={riapriConsenso}
							className="underline underline-offset-4 decoration-depa-panna/30 hover:text-depa-panna"
						>
							Preferenze cookie
						</button>
					</div>
				</div>
			</div>
		</footer>
	);
}
