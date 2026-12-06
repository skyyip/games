// No-backend Stripe Payment Link configuration for voluntary supporter tips.
// Currently points to the Games sandbox (test mode) Payment Link.
// Replace SUPPORT_TIP_URL with your Live Payment Link URL when going live.
export const SUPPORT_TIP_URL = 'https://buy.stripe.com/test_14A9AT8KZ79JbJ76KL48000';

export function buildSupportUrl({ uid = '', email = '', baseUrl = SUPPORT_TIP_URL } = {}) {
  const url = new URL(baseUrl);
  if (uid && /^[a-zA-Z0-9_-]{1,200}$/.test(uid)) {
    url.searchParams.set('client_reference_id', uid);
  }
  if (email && email.includes('@')) {
    url.searchParams.set('prefilled_email', email);
  }
  return url.toString();
}

export function consumeTippedFlag(search = '', replaceUrl = null) {
  const params = new URLSearchParams(search);
  if (params.get('tipped') !== '1') return false;
  params.delete('tipped');
  const rest = params.toString();
  const next = rest ? `?${rest}` : './';
  if (typeof replaceUrl === 'function') replaceUrl(next);
  return true;
}
