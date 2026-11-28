/**
 * tokenService.js
 * In-memory access token storage for the BarakahPOS client.
 * Keeps the JWT access token in memory (not localStorage) for security.
 * Refresh tokens are handled via httpOnly cookie by the server.
 */

let _accessToken = null;

export function getAccessToken() {
  return _accessToken;
}

export function setAccessToken(token) {
  _accessToken = token;
}

export function clearAccessToken() {
  _accessToken = null;
}
