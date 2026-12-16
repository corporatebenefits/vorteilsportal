/**
 * Build-Variante. `VITE_UNTERNEHMEN=yourcompany` (`npm run build:testumgebung`) baut die Testumgebung für den Branch
 * `test-environment`: neutrales Unternehmen „yourcompany“ statt Mercedes-Benz und nur das Vorteilsportal – ohne die
 * weiteren cb-Produkte (Experiences/Tickets, mystay+). Der Wert wird beim Build fest eingesetzt; nicht genutzte Teile
 * fallen aus dem Bundle.
 */
export const testumgebung = import.meta.env.VITE_UNTERNEHMEN === 'yourcompany';
