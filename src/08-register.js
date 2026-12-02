
/* ------------------------------------------------------------------ */
/*  Registrierung                                                      */
/* ------------------------------------------------------------------ */
Object.assign(FrigateSurveillanceCard.prototype, PlaybackMixin, EventsMixin);

if (!customElements.get(TAG)) customElements.define(TAG, FrigateSurveillanceCard);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === TAG)) {
  window.customCards.push({
    type: TAG,
    name: 'Frigate Surveillance Card',
    description: 'Vollflächige Überwachungs-Oberfläche für Frigate: Live-Raster, Zeitleiste und Ereignisse.',
    preview: false,
  });
}

console.info(
  `%c FRIGATE-SURVEILLANCE-CARD %c v${VERSION} `,
  'color:#fff;background:#2b8cff;font-weight:700;border-radius:3px 0 0 3px',
  'color:#2b8cff;background:#1a1e24;font-weight:700;border-radius:0 3px 3px 0',
);
})();
