import { BASE_URL } from '@/services/api';

let _cachedUrl = '';
let _cachedLogoUrl = '';

/**
 * লোগো URL তৈরি করে cache busting সহ
 * একই logoUrl হলে same URL return করে (browser cache কাজ করে)
 */
export function getLogoUrl(logoUrl) {
  if (!logoUrl) return null;
  if (logoUrl === _cachedLogoUrl) return _cachedUrl;
  _cachedLogoUrl = logoUrl;
  _cachedUrl = `${BASE_URL}${logoUrl}?v=${Date.now()}`;
  return _cachedUrl;
}
