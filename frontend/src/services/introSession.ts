const INTRO_SEEN_KEY = 'miralune:introSeen';

/** La intro se muestra una vez por sesión; `?intro=1` en la URL la fuerza. */
export function shouldShowIntro(): boolean {
  if (new URLSearchParams(window.location.search).get('intro') === '1') {
    return true;
  }
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) !== 'true';
  } catch {
    return false; // Almacenamiento bloqueado: no repetir la intro en cada carga.
  }
}

export function markIntroSeen(): void {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
  } catch {
    // Sin sessionStorage no se puede recordar; no afecta al usuario.
  }
}
