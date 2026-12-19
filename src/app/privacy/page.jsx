import { getSettings } from '@/lib/settings';
import { TITOLARE, indirizzoCompleto } from '@/lib/business';

// Legge indirizzo e telefoni da Storyblok: si riallinea entro un'ora (o subito, con il webhook).
export const revalidate = 3600;

export const metadata = {
	title: 'Privacy e cookie | Depa Pastryshop',
	description: 'Informativa sul trattamento dei dati personali e sui cookie del sito Depa Pastryshop.',
	alternates: { canonical: '/privacy' },
	// Pagina obbligatoria ma senza valore di ricerca: fuori dalla SERP, link seguiti.
	robots: { index: false, follow: true },
};


const COOKIE = [
	{
		nome: 'depa-consenso-v2',
		fornitore: 'Depa Pastryshop',
		scopo: 'Ricorda la tua scelta sui cookie (memoria locale del browser)',
		durata: 'Finché non la cambi o cancelli i dati del browser',
		tipo: 'Tecnico',
	},
	{
		nome: '_ga, _ga_*',
		fornitore: 'Google Analytics',
		scopo: 'Statistiche sulle visite: pagine viste, durata, provenienza',
		durata: '2 anni',
		tipo: 'Statistico, con consenso',
	},
	{
		nome: '_fbp, _fbc',
		fornitore: 'Meta',
		scopo: 'Misura dei risultati degli annunci su Facebook e Instagram',
		durata: '90 giorni',
		tipo: 'Marketing, con consenso',
	},
	{
		nome: 'depa-visitatore',
		fornitore: 'Depa Pastryshop per Meta',
		scopo: 'Codice casuale che collega le visite dello stesso browser (memoria locale)',
		durata: 'Finché non cancelli i dati del browser',
		tipo: 'Marketing, con consenso',
	},
];

function Sezione({ titolo, children }) {
	return (
		<section className="mt-12">
			<h2 className="text-lg tracking-wide uppercase text-depa-senape">{titolo}</h2>
			<div className="mt-4 space-y-4 font-light leading-relaxed text-depa-panna/80">{children}</div>
		</section>
	);
}

export default async function Privacy() {
	const settings = await getSettings();

	return (
		<main className="px-6 md:px-10 pt-36 pb-28">
			<article className="mx-auto max-w-3xl">
				<p className="text-xs tracking-[0.3em] uppercase text-depa-senape">Informativa</p>
				<h1 className="mt-4 text-4xl md:text-5xl font-light">Privacy e cookie</h1>
				<p className="mt-6 font-light text-depa-panna/60">
					Ai sensi degli articoli 13 e 14 del Regolamento UE 2016/679 (GDPR). Ultimo aggiornamento: 8 dicembre 2026.
				</p>

				<Sezione titolo="Titolare del trattamento">
					<p>
						{TITOLARE.nome}, P.IVA {TITOLARE.piva}, con sede in {indirizzoCompleto(settings)}.
						<br />
						Telefono {settings.telefono}, WhatsApp {settings.whatsapp}.
					</p>
				</Sezione>

				<Sezione titolo="Quali dati trattiamo">
					<p>
						<strong className="font-normal text-depa-panna">Dati di navigazione.</strong> Per mostrarti il sito, i server
						registrano dati tecnici come indirizzo IP, tipo di browser, data e ora della richiesta. Servono al
						funzionamento e alla sicurezza del sito.
					</p>
					<p>
						<strong className="font-normal text-depa-panna">Statistiche e annunci, solo con il tuo consenso.</strong> Se
						accetti i cookie, il sito usa Google Analytics per contare le visite e il Pixel di Meta, insieme alla sua API
						Conversions, per capire quante persone arrivano dagli annunci su Facebook e Instagram e quante poi ci
						contattano. Vengono registrate le pagine visitate e i clic sui pulsanti di contatto (WhatsApp, telefono, modulo
						di prenotazione, indicazioni stradali), con indirizzo IP, tipo di browser e i codici dei cookie indicati più sotto.
					</p>
					<p>
						<strong className="font-normal text-depa-panna">Richieste di prenotazione.</strong> Il modulo del sito non
						salva nulla: prepara un messaggio che invii tu dal tuo WhatsApp. Nome e richiesta arrivano a noi in chat e li
						usiamo solo per risponderti e preparare il tuo ordine.
					</p>
				</Sezione>

				<Sezione titolo="Perché e su quale base">
					<ul className="list-disc pl-5 space-y-2">
						<li>Funzionamento e sicurezza del sito: legittimo interesse (art. 6.1.f GDPR).</li>
						<li>Statistiche e misura degli annunci: tuo consenso (art. 6.1.a GDPR), che puoi ritirare in ogni momento.</li>
						<li>Risposta alle tue richieste e gestione degli ordini: esecuzione di misure richieste da te (art. 6.1.b GDPR).</li>
					</ul>
				</Sezione>

				<Sezione titolo="A chi arrivano i dati">
					<p>I dati sono trattati da fornitori che operano per nostro conto o come titolari autonomi:</p>
					<ul className="list-disc pl-5 space-y-2">
						<li>Vercel Inc., che ospita il sito.</li>
						<li>Google Ireland Ltd, per Google Analytics.</li>
						<li>
							Meta Platforms Ireland Ltd, per il Pixel e l&apos;API Conversions. Per la raccolta e la trasmissione dei dati
							tramite il Pixel, noi e Meta siamo contitolari; Meta tratta poi i dati come titolare autonomo, secondo la
							propria{' '}
							<a
								href="https://www.facebook.com/privacy/policy/"
								target="_blank"
								rel="noreferrer"
								className="underline underline-offset-4 decoration-depa-senape hover:text-depa-panna"
							>
								informativa
							</a>
							.
						</li>
						<li>WhatsApp Ireland Ltd, per le conversazioni che avvii con noi.</li>
					</ul>
					<p>
						Alcuni di questi fornitori possono trasferire dati negli Stati Uniti. Il trasferimento avviene sulla base dell&apos;EU-US
						Data Privacy Framework o delle clausole contrattuali standard approvate dalla Commissione europea.
					</p>
				</Sezione>

				<Sezione titolo="Cookie e memoria del browser">
					<p>
						Al primo accesso ti chiediamo se accetti i cookie statistici e di marketing. Finché non accetti, nessuno di
						questi cookie viene salvato e nessun dato parte verso Google o Meta. Puoi cambiare scelta quando vuoi dal link
						&quot;Preferenze cookie&quot; in fondo a ogni pagina.
					</p>
					<div className="overflow-x-auto">
						<table className="w-full min-w-[560px] text-left text-sm">
							<thead className="text-xs uppercase tracking-wide text-depa-panna/50">
								<tr>
									<th className="py-2 pr-4 font-normal">Nome</th>
									<th className="py-2 pr-4 font-normal">Fornitore</th>
									<th className="py-2 pr-4 font-normal">A cosa serve</th>
									<th className="py-2 pr-4 font-normal">Durata</th>
									<th className="py-2 font-normal">Tipo</th>
								</tr>
							</thead>
							<tbody>
								{COOKIE.map((riga) => (
									<tr key={riga.nome} className="border-t border-depa-panna/10 align-top">
										<td className="py-3 pr-4 whitespace-nowrap">{riga.nome}</td>
										<td className="py-3 pr-4">{riga.fornitore}</td>
										<td className="py-3 pr-4">{riga.scopo}</td>
										<td className="py-3 pr-4">{riga.durata}</td>
										<td className="py-3">{riga.tipo}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<p>Puoi anche cancellare o bloccare i cookie dalle impostazioni del tuo browser.</p>
				</Sezione>

				<Sezione titolo="Per quanto tempo">
					<p>
						I dati statistici e di marketing restano per la durata dei cookie indicata sopra e, presso Google e Meta, per i
						tempi previsti dalle loro politiche. Le conversazioni WhatsApp restano per il tempo necessario a gestire il tuo
						ordine e i rapporti con te.
					</p>
				</Sezione>

				<Sezione titolo="I tuoi diritti">
					<p>
						Puoi chiedere di accedere ai tuoi dati, correggerli, cancellarli, limitarne l&apos;uso, opporti al trattamento,
						riceverli in un formato leggibile e ritirare il consenso (articoli 15-22 GDPR). Scrivici su WhatsApp, chiamaci o
						passa in negozio. Puoi anche presentare reclamo al Garante per la protezione dei dati personali
						(garanteprivacy.it).
					</p>
				</Sezione>
			</article>
		</main>
	);
}
