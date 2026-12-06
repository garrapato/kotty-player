const KEY = 'kotty-player.spotify.';
const apiError = (status, message) => Object.assign(new Error(message), { status });
const SCOPES = 'streaming user-read-private user-read-email playlist-read-private playlist-read-collaborative user-library-read user-read-playback-state user-modify-playback-state';
let refreshing, sessionVersion = 0;
const read = name => JSON.parse(sessionStorage.getItem(KEY + name) || 'null');
const write = (name, value) => sessionStorage.setItem(KEY + name, JSON.stringify(value));
const random = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, '0')).join('');
// The app lives at the site root, so the Redirect URI is the folder (e.g. https://player.kotty.ai/).
export const redirectUri = () => new URL('./', location.href).href.split('?')[0].split('#')[0];
export const clientId = () => sessionStorage.getItem(KEY + 'clientId') || '';
export const hasScope = scope => (read('token')?.scope || '').split(' ').includes(scope);
export const signedIn = () => Boolean(read('token'));
export function forget() {
  sessionVersion++;
  for (const name of ['token', 'pending']) sessionStorage.removeItem(KEY + name);
}
async function tokenRequest(body) {
  const version = sessionVersion;
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });
  if (!response.ok) throw new Error('Spotify no pudo renovar o completar la sesión. Vuelve a conectar tu cuenta.');
  const token = await response.json();
  if (version !== sessionVersion) throw new Error('La sesión fue desconectada. Vuelve a conectar si deseas continuar.');
  write('token', { ...token, scope: token.scope ?? read('token')?.scope, refresh_token: token.refresh_token || read('token')?.refresh_token,
    expires_at: Date.now() + token.expires_in * 1000 });
  return token.access_token;
}
export async function authorize(id) {
  if (!/^[a-f0-9]{32}$/i.test(id)) throw new Error('Introduce el Client ID de 32 caracteres; no el Client Secret.');
  const uri = new URL(redirectUri());
  if (uri.protocol !== 'https:' && !['127.0.0.1', '[::1]'].includes(uri.hostname)) {
    throw new Error('Abre esta prueba en http://127.0.0.1:8080/. Spotify no acepta localhost como retorno.');
  }
  const verifier = random(), state = random();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  sessionStorage.setItem(KEY + 'clientId', id);
  write('pending', { verifier, state, uri: uri.href, created: Date.now() });
  const url = new URL('https://accounts.spotify.com/authorize');
  url.search = new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: uri.href,
    scope: SCOPES, state, code_challenge_method: 'S256', code_challenge: challenge });
  location.assign(url);
}
/** Completes the return from Spotify. Resolves true when a new session was authorized. */
export async function finishAuthorization() {
  const params = new URLSearchParams(location.search);
  if (!params.has('code') && !params.has('error')) return false;
  const pending = read('pending');
  sessionStorage.removeItem(KEY + 'pending');
  history.replaceState(null, '', location.pathname);
  if (!pending || pending.state !== params.get('state') || Date.now() - pending.created > 600000) {
    throw new Error('El retorno de Spotify no corresponde a esta sesión o expiró. Vuelve a conectar.');
  }
  if (params.has('error')) throw new Error('No se autorizó el acceso a Spotify. Puedes intentarlo de nuevo.');
  await tokenRequest({ grant_type: 'authorization_code', code: params.get('code'), redirect_uri: pending.uri,
    client_id: clientId(), code_verifier: pending.verifier });
  return true;
}
export async function accessToken(force = false) {
  const token = read('token');
  if (!token) throw new Error('Conecta tu cuenta de Spotify primero.');
  if (!force && token.expires_at > Date.now() + 60000) return token.access_token;
  if (!refreshing) refreshing = tokenRequest({ grant_type: 'refresh_token', refresh_token: token.refresh_token,
    client_id: clientId() }).catch(error => { forget(); throw error; }).finally(() => { refreshing = undefined; });
  return refreshing;
}
export async function api(path, options = {}, retry = true) {
  const url = new URL(path, 'https://api.spotify.com/v1/');
  if (url.origin !== 'https://api.spotify.com' || !url.pathname.startsWith('/v1/')) throw new Error('URL de API no válida.');
  const response = await fetch(url, { ...options, headers: { ...options.headers,
    Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' } });
  if (response.status === 401 && retry) { await accessToken(true); return api(path, options, false); }
  if (response.status === 429) throw apiError(response.status, `Spotify limitó las consultas. Reintenta después de ${response.headers.get('Retry-After') || 'unos'} segundos.`);
  if (response.status === 403) {
    if (/^\/v1\/playlists\/[^/]+\/items$/.test(url.pathname)) {
      throw apiError(response.status, 'Spotify no permite leer las canciones de esta playlist. Debes ser su propietario o colaborador; guardarla en tu biblioteca no basta.');
    }
    throw apiError(response.status, 'Spotify denegó el acceso. Revisa Premium, usuarios autorizados de la app y los permisos.');
  }
  if (!response.ok) throw apiError(response.status, `Spotify respondió ${response.status}. Comprueba la cuenta, permisos y dispositivo de reproducción.`);
  // Player commands only acknowledge success. Some responses contain text
  // instead of JSON even with status 200; their bodies are not application data.
  const isPlayerCommand = ['PUT', 'POST'].includes(options.method?.toUpperCase()) && url.pathname.startsWith('/v1/me/player');
  if (response.status === 204 || isPlayerCommand) return null;
  try { return await response.json(); }
  catch { throw new Error('Spotify devolvió una respuesta que no es JSON al consultar los datos. Reintenta; si persiste, revisaremos esta lista.'); }
}
export async function pages(path) {
  const items = [], visited = new Set();
  while (path) {
    if (visited.has(path)) throw new Error('Spotify devolvió una paginación repetida.');
    visited.add(path);
    const page = await api(path);
    items.push(...page.items);
    path = page.next;
  }
  return items;
}
