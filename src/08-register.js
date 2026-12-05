
/* ------------------------------------------------------------------ */
/*  Registrierung                                                      */
/* ------------------------------------------------------------------ */
Object.assign(FrigateSurveillanceCard.prototype, PlaybackMixin, ZoomMixin, EventsMixin);

if (!customElements.get(TAG)) customElements.define(TAG, FrigateSurveillanceCard);
if (!customElements.get(CAM_TAG)) customElements.define(CAM_TAG, FrigateSurveillanceCameraCard);

window.customCards = window.customCards || [];
const DOC_URL = 'https://github.com/meisterr750/Frigate-Surveillance-Card';
if (!window.customCards.some((c) => c.type === TAG)) {
  window.customCards.push({
    type: TAG,
    name: 'Frigate Surveillance Card',
    description: 'Vollflächige Überwachungs-Oberfläche für Frigate: Live-Raster, Zeitleiste und Ereignisse.',
    preview: false,
    documentationURL: DOC_URL,
  });
}
if (!window.customCards.some((c) => c.type === CAM_TAG)) {
  window.customCards.push({
    type: CAM_TAG,
    name: 'Frigate Kamera',
    description: 'Eine Frigate-Kamera live – mit Status (REC, Bewegung, Objekte), PTZ, Vollbild und auf Wunsch den letzten Ereignissen.',
    preview: true,
    documentationURL: DOC_URL,
  });
}

console.info(
  `%c FRIGATE-SURVEILLANCE-CARD %c v${VERSION} `,
  'color:#fff;background:#2b8cff;font-weight:700;border-radius:3px 0 0 3px',
  'color:#2b8cff;background:#1a1e24;font-weight:700;border-radius:0 3px 3px 0',
);
})();
