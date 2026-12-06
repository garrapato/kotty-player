// ChicagoFLF: public-domain revival of the classic Macintosh system font
// (see src/assets/ChicagoFLF-LICENSE.txt). It is inlined as a data URL so the
// component stays a single file.
//
// Fonts declared with @font-face inside a shadow root are ignored by Chrome,
// so the face is registered on the document with the FontFace API instead.
// Shadow trees can use any font registered on their document.
import fontUrl from '../assets/ChicagoFLF.ttf?inline';

export const FONT_FAMILY = 'ChicagoFLF';
let registered = false;

export function registerFont(fonts = globalThis.document?.fonts) {
  if (registered || !fonts || typeof FontFace === 'undefined') return;
  registered = true;
  const face = new FontFace(FONT_FAMILY, `url(${fontUrl})`, { display: 'block' });
  fonts.add(face);
  face.load().catch(error => console.warn('[kotty-player] Could not load ChicagoFLF:', error));
}
