'use client';

import { useSyncExternalStore } from 'react';

// Un solo consenso per statistiche (Google Analytics) e marketing (Meta Pixel e API Conversions).
// La chiave è nuova rispetto alla prima versione del banner, che parlava solo di statistiche:
// chi aveva già accettato rivede il banner e sceglie anche per Meta.
export const CHIAVE_CONSENSO = 'depa-consenso-v2';

// La scelta vive in localStorage; useSyncExternalStore la legge senza errori di idratazione
// (sul server vale sempre "attesa", quindi il banner non compare nell'HTML statico).
const ascoltatori = new Set();
const iscrivi = (callback) => {
	ascoltatori.add(callback);
	return () => ascoltatori.delete(callback);
};

export function leggiConsenso() {
	try {
		return window.localStorage.getItem(CHIAVE_CONSENSO) || 'nessuna';
	} catch {
		return 'nessuna';
	}
}

const lato_server = () => 'attesa';

export function salvaConsenso(valore) {
	try {
		if (valore === 'nessuna') window.localStorage.removeItem(CHIAVE_CONSENSO);
		else window.localStorage.setItem(CHIAVE_CONSENSO, valore);
	} catch {
		/* navigazione privata: la scelta vale solo per questa visita */
	}
	ascoltatori.forEach((callback) => callback());
}

// Dal footer: riapre il banner per cambiare scelta.
export const riapriConsenso = () => salvaConsenso('nessuna');

export const useConsenso = () => useSyncExternalStore(iscrivi, leggiConsenso, lato_server);

export const consensoDato = () => typeof window !== 'undefined' && leggiConsenso() === 'granted';
