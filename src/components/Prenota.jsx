'use client';

import { useState } from 'react';
import { storyblokEditable } from '@storyblok/react/rsc';
import { Reveal, FadeIn } from './Reveal';
import { useSettings } from '@/components/SettingsProvider';
import { lines } from '@/lib/utils';
import { contattoTelefono, contattoWhatsApp, indicazioniStradali } from '@/lib/analytics';
import { CONSEGNE, indicazioniUrl } from '@/lib/business';

export default function Prenota({ blok }) {
	const settings = useSettings();
	const [motivo, setMotivo] = useState('prenotazione');

	const inviaSuWhatsApp = (event) => {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const apertura =
			motivo === 'prenotazione'
				? blok.messaggio_prenotazione?.trim() || 'Ciao! Vorrei prenotare dei dolci.'
				: blok.messaggio_evento?.trim() || 'Ciao! Vorrei informazioni per un evento.';
		const testo = [
			apertura,
			`Nome: ${data.get('nome')}`,
			`Oggetto: ${data.get('messaggio')}`,
		].join('\n');
		const numero = String(settings.whatsapp || '').replace(/\D/g, '');
		contattoWhatsApp(motivo === 'prenotazione' ? 'modulo-prenotazione' : 'modulo-evento');
		window.open(
			`https://wa.me/${numero}?text=${encodeURIComponent(testo)}`,
			'_blank',
			'noopener',
		);
	};

	return (
		<section
			{...storyblokEditable(blok)}
			id="prenota"
			className="relative bg-depa-panna text-depa-black px-6 md:px-10 py-28 md:py-36 scroll-mt-20"
		>
			<div className="mx-auto max-w-6xl grid md:grid-cols-2 gap-16">
				<div>
					<Reveal>
						<h2 className="text-4xl md:text-6xl font-light mb-6">
							{lines(blok.titolo).map((line) => (
								<span key={line} className="block">
									{line}
								</span>
							))}
						</h2>
					</Reveal>
					<FadeIn delay={0.1}>
						<p className="text-depa-black/60 font-light leading-relaxed max-w-sm mb-10">
							{blok.intro}
						</p>
					</FadeIn>

					<FadeIn delay={0.2} className="space-y-4 text-sm tracking-wide">
						<div>
							<p className="uppercase text-depa-black/40 mb-1">Indirizzo</p>
							<a
								href={indicazioniUrl(settings)}
								onClick={() => indicazioniStradali('indirizzo-prenota')}
								target="_blank"
								rel="noreferrer"
								className="font-light underline underline-offset-4 decoration-depa-senape hover:text-depa-senape"
							>
								{settings.via}, {settings.citta} ({settings.provincia})
							</a>
						</div>
						{settings.orari && (
							<div>
								<p className="uppercase text-depa-black/40 mb-1">Orari</p>
								{lines(settings.orari).map((riga) => (
									<p key={riga} className="font-light">
										{riga}
									</p>
								))}
							</div>
						)}
						{(settings.consegne || CONSEGNE) && (
							<div>
								<p className="uppercase text-depa-black/40 mb-1">Consegne</p>
								<p className="font-light">{settings.consegne || CONSEGNE}</p>
							</div>
						)}
						{settings.telefono && (
							<div>
								<p className="uppercase text-depa-black/40 mb-1">Telefono</p>
								<a
									href={`tel:+39${String(settings.telefono).replace(/\D/g, '')}`}
									onClick={() => contattoTelefono('numero-telefono')}
									className="font-light underline underline-offset-4 decoration-depa-senape hover:text-depa-senape"
								>
									{settings.telefono}
								</a>
							</div>
						)}
						{settings.whatsapp && (
							<div>
								<p className="uppercase text-depa-black/40 mb-1">WhatsApp</p>
								<a
									href={`https://wa.me/${String(settings.whatsapp).replace(/\D/g, '')}`}
									onClick={() => contattoWhatsApp('numero-whatsapp')}
									target="_blank"
									rel="noreferrer"
									className="font-light underline underline-offset-4 decoration-depa-senape hover:text-depa-senape"
								>
									{settings.whatsapp}
								</a>
							</div>
						)}
						<div>
							<p className="uppercase text-depa-black/40 mb-1">Seguici</p>
							<div className="flex gap-4">
								{settings.instagram && (
									<a
										href={settings.instagram}
										target="_blank"
										rel="noreferrer"
										className="underline underline-offset-4 decoration-depa-senape hover:text-depa-senape"
									>
										Instagram
									</a>
								)}
								{settings.facebook && (
									<a
										href={settings.facebook}
										target="_blank"
										rel="noreferrer"
										className="underline underline-offset-4 decoration-depa-senape hover:text-depa-senape"
									>
										Facebook
									</a>
								)}
							</div>
						</div>
					</FadeIn>
				</div>

				<FadeIn delay={0.15}>
					<form
						onSubmit={inviaSuWhatsApp}
						className="flex flex-col gap-5 bg-depa-black text-depa-panna p-5 min-[360px]:p-8 md:p-10 rounded-sm"
					>
						<div className="relative flex gap-2 mb-2">
							{/* Pillola che scorre sotto il pulsante attivo: solo transform, nessuna misura del layout */}
							<span
								aria-hidden
								data-pill
								className={`absolute inset-y-0 left-0 w-[calc(50%-4px)] rounded-full bg-depa-senape transition-transform duration-300 ease-out ${
									motivo === 'evento' ? 'translate-x-[calc(100%+8px)]' : 'translate-x-0'
								}`}
							/>
							{['prenotazione', 'evento'].map((tipo) => (
								<button
									type="button"
									key={tipo}
									onClick={() => setMotivo(tipo)}
									aria-pressed={motivo === tipo}
									className={`relative flex-1 rounded-full px-2 py-2.5 text-[11px] sm:text-xs tracking-[0.08em] sm:tracking-[0.15em] uppercase leading-tight min-[360px]:whitespace-nowrap transition-colors ${
										motivo === tipo
											? 'text-depa-black'
											: 'text-depa-panna/60 hover:text-depa-panna'
									}`}
								>
									<span className="relative">
										{tipo === 'prenotazione' ? 'Prenotazione' : 'Evento privato'}
									</span>
								</button>
							))}
						</div>

						<label className="flex flex-col gap-1.5 text-xs uppercase tracking-wide text-depa-panna/50">
							Nome
							<input
								type="text"
								name="nome"
								required
								className="rounded-none border-b border-depa-panna/20 bg-transparent py-2 text-base text-depa-panna outline-none focus:border-depa-senape"
							/>
						</label>

						<label className="flex flex-col gap-1.5 text-xs uppercase tracking-wide text-depa-panna/50">
							{motivo === 'prenotazione'
								? 'Cosa vuoi prenotare'
								: 'Raccontaci il tuo evento'}
							<textarea
								name="messaggio"
								rows={3}
								required
								className="resize-none rounded-none border-b border-depa-panna/20 bg-transparent py-2 text-base text-depa-panna outline-none focus:border-depa-senape"
							/>
						</label>

						<button
							type="submit"
							className="mt-2 rounded-full bg-depa-senape px-7 py-3.5 text-sm tracking-[0.1em] uppercase text-depa-black hover:bg-depa-oro transition-colors"
						>
							{blok.bottone || 'Invia richiesta'}
						</button>
					</form>
				</FadeIn>
			</div>
		</section>
	);
}
