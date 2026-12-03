'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { storyblokEditable } from '@storyblok/react/rsc';
import { useSettings } from '@/components/SettingsProvider';
import { contattoWhatsApp } from '@/lib/analytics';
import { GUSTI, FESTE } from '@/lib/natale';

// Sezione di Natale: prende il posto del blocco "novita" finché durano le feste.
// Si stacca dal resto del sito (scuro) con un fondo panna; il Natale è nei dettagli: il rosso della
// box per titolo e pulsanti, il pattern delle "d" appena visibile e solo verso i bordi, lontano dai testi.
// Niente animazioni d'ingresso: scorrendo veloce si legge tutto subito.
const ROSSO_BOX = '#921a22';

const TESTI = {
	etichetta: 'Natale 2026',
	titolo: ['Panettone', 'a modo mio'],
	// "panettone artigianale" + "Roccapiemonte" nel testo visibile: è la ricerca da intercettare.
	sottotitolo: 'Il nostro panettone artigianale in sei gusti, fatto a mano nel laboratorio di Roccapiemonte.',
	bottone: 'Prenota il tuo panettone',
	scadenza: 'Prenota entro domenica 20 dicembre',
	messaggio: 'Ciao, vorrei prenotare un panettone',
	feste: 'Per la tavola delle feste',
	bottoneFeste: 'Prenota ora',
	messaggioFeste: 'Ciao, vorrei prenotare i dolci di Natale',
};

function Bottone({ href, sorgente, children }) {
	return (
		<a
			href={href}
			onClick={() => contattoWhatsApp(sorgente)}
			target="_blank"
			rel="noreferrer"
			className="inline-flex w-full sm:w-auto items-center justify-center rounded-full px-9 py-4 text-sm tracking-[0.14em] uppercase font-normal text-depa-panna transition-[filter] hover:brightness-110"
			style={{ backgroundColor: ROSSO_BOX }}
		>
			{children}
		</a>
	);
}

// Le foto di un dolce si alternano in dissolvenza; ogni riquadro parte sfasato rispetto agli altri.
function Dissolvenza({ foto, nome, sfasamento }) {
	const [attiva, setAttiva] = useState(0);

	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let intervallo;
		const avvio = setTimeout(() => {
			setAttiva((i) => (i + 1) % foto.length);
			intervallo = setInterval(() => setAttiva((i) => (i + 1) % foto.length), 3600);
		}, 2400 + sfasamento);
		return () => {
			clearTimeout(avvio);
			clearInterval(intervallo);
		};
	}, [foto.length, sfasamento]);

	return (
		<div className="relative aspect-square overflow-hidden rounded-sm bg-depa-panna-dim">
			{foto.map((src, i) => {
				// Nel DOM solo la foto attuale, quella che sta sfumando e la prossima (già scaricata):
				// le altre si caricano quando tocca a loro.
				const n = foto.length;
				if (i !== attiva && i !== (attiva + 1) % n && i !== (attiva - 1 + n) % n) return null;
				return (
				<Image
					key={src}
					src={`/images/natale/feste/${src}`}
					alt={i === attiva ? `${nome} di Depa Pastryshop` : ''}
					aria-hidden={i !== attiva || undefined}
					fill
					quality={80}
					sizes="(min-width: 768px) 300px, 32vw"
					className={`object-cover transition-opacity duration-[1400ms] ease-in-out ${i === attiva ? 'opacity-100' : 'opacity-0'}`}
				/>
				);
			})}
		</div>
	);
}

// Il dettaglio si apre centrato sopra il panettone; quelli ai bordi della fila si allineano al bordo,
// così il riquadro non esce dallo schermo (3 per fila su tablet, 6 su computer).
function posizioneDettaglio(i) {
	const md = i % 3 === 0 ? 'md:left-0' : i % 3 === 2 ? 'md:right-0' : 'md:left-1/2 md:-translate-x-1/2';
	const lg =
		i % 6 === 0
			? 'lg:left-0 lg:right-auto lg:translate-x-0'
			: i % 6 === 5
				? 'lg:right-0 lg:left-auto lg:translate-x-0'
				: 'lg:left-1/2 lg:right-auto lg:-translate-x-1/2';
	return `${md} ${lg}`;
}

export default function Natale({ blok }) {
	const settings = useSettings();
	const numero = String(settings.whatsapp || '').replace(/\D/g, '');
	const wa = (testo) => `https://wa.me/${numero}?text=${encodeURIComponent(testo)}`;

	return (
		<section
			{...storyblokEditable(blok)}
			id="natale"
			className="relative overflow-hidden bg-depa-panna text-depa-graphite scroll-mt-20"
		>
			{/* Pattern della box: rosso, in trasparenza, solo verso i bordi */}
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0"
				style={{
					backgroundColor: ROSSO_BOX,
					opacity: 0.09,
					maskImage:
						'url(/images/pattern-box-panettone.png), radial-gradient(ellipse 75% 65% at 50% 45%, transparent 55%, #000 100%)',
					maskSize: '240px 240px, 100% 100%',
					maskRepeat: 'repeat, no-repeat',
					maskComposite: 'intersect',
					WebkitMaskImage:
						'url(/images/pattern-box-panettone.png), radial-gradient(ellipse 75% 65% at 50% 45%, transparent 55%, #000 100%)',
					WebkitMaskSize: '240px 240px, 100% 100%',
					WebkitMaskRepeat: 'repeat, no-repeat',
					WebkitMaskComposite: 'source-in',
				}}
			/>
			{/* Filo rosso in alto, come il nastro della box */}
			<div aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: ROSSO_BOX }} />

			<div className="relative">
				{/* Panettone */}
				<div className="px-6 md:px-10 pt-16 md:pt-24 text-center">
					<p className="text-xs md:text-sm tracking-[0.35em] uppercase" style={{ color: ROSSO_BOX }}>
						{TESTI.etichetta}
					</p>
					<h2 className="mt-5 font-light leading-[0.95] text-[14vw] sm:text-7xl lg:text-8xl">
						<span className="block">{TESTI.titolo[0]}</span>
						<span className="block" style={{ color: ROSSO_BOX }}>
							{TESTI.titolo[1]}
						</span>
					</h2>
					<p className="mx-auto mt-6 max-w-xl text-lg md:text-xl font-light leading-snug text-depa-graphite/75 text-balance">
						{TESTI.sottotitolo}
					</p>
					{numero && (
						<div className="mt-8">
							<Bottone href={wa(TESTI.messaggio)} sorgente="natale-panettone">
								{TESTI.bottone}
							</Bottone>
							<p className="mt-3 text-xs tracking-[0.15em] uppercase text-depa-graphite/55">{TESTI.scadenza}</p>
						</div>
					)}
				</div>

				<ul className="mx-auto mt-10 md:mt-14 grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 px-6 md:grid-cols-3 md:px-10 lg:grid-cols-6 lg:gap-x-6">
					{GUSTI.map((gusto, i) => (
						<li key={gusto.src} className="group relative text-center hover:z-10">
							{/* Da computer, al passaggio del mouse si apre l'interno del panettone, più grande */}
							<div
								aria-hidden
								className={`pointer-events-none absolute bottom-[92%] z-10 hidden w-[340px] lg:w-[380px] origin-bottom scale-95 opacity-0 transition-[opacity,scale] duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 md:block ${posizioneDettaglio(i)}`}
							>
								<div className="relative aspect-[4/3] overflow-hidden rounded-sm shadow-[0_30px_60px_-20px_rgba(28,27,24,0.55)] ring-1 ring-black/5">
									<Image
										src={`/images/natale/${gusto.dettaglio}.jpg`}
										alt=""
										fill
										quality={85}
										sizes="380px"
										className="object-cover"
									/>
								</div>
							</div>
							<div
								className="relative aspect-square bg-depa-panna transition-transform duration-300 ease-out group-hover:-translate-y-1"
								style={{
									maskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)',
									WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)',
								}}
							>
								<Image
									src={`/images/natale/${gusto.src}.jpg`}
									alt={`Panettone artigianale ${gusto.nome}, Depa Pastryshop Roccapiemonte`}
									fill
									quality={90}
									sizes="(min-width: 1024px) 200px, (min-width: 768px) 30vw, 46vw"
									className="object-cover mix-blend-multiply"
								/>
							</div>
							<p className="-mt-1 text-base leading-tight">{gusto.nome}</p>
						</li>
					))}
				</ul>

				{/* Gli altri dolci delle feste */}
				<div className="mx-auto mt-16 md:mt-24 max-w-4xl px-6 md:px-10">
					<div className="mx-auto mb-12 h-px w-16 md:mb-16" style={{ backgroundColor: ROSSO_BOX }} />
					<div className="text-center">
						<h3 className="font-light text-4xl md:text-6xl leading-tight text-balance">{TESTI.feste}</h3>
						<ul className="mt-5 space-y-1.5 text-base md:text-lg font-light leading-snug text-depa-graphite/75">
							{FESTE.map((d) => (
								<li key={d.nome}>
									<span style={{ color: ROSSO_BOX }}>{d.nome}</span>
									{d.gusti && <span>: {d.gusti}</span>}
								</li>
							))}
						</ul>
					</div>

					<ul className="mt-10 md:mt-12 grid grid-cols-3 gap-2 sm:gap-4 md:gap-6">
						{FESTE.map((d, i) => (
							<li key={d.nome}>
								<Dissolvenza foto={d.foto} nome={d.nome} sfasamento={i * 1200} />
								<p className="mt-2 md:mt-3 text-center text-sm md:text-lg leading-tight">{d.nome}</p>
							</li>
						))}
					</ul>
				</div>

				{numero && (
					<div className="px-6 pt-12 pb-16 md:pt-14 md:pb-24 text-center">
						<Bottone href={wa(TESTI.messaggioFeste)} sorgente="natale-dolci">
							{TESTI.bottoneFeste}
						</Bottone>
					</div>
				)}
			</div>
		</section>
	);
}
