/* Schermo intero, dove il browser lo permette. */

export function schermoIntero() {
  try {
    const richiesta = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    richiesta?.catch?.(() => {});
  } catch {
    /* non supportato */
  }
}
