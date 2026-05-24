/**
 * Legal page URLs for Privacy Policy and Terms & Conditions.
 *
 * EXPO_PUBLIC_LEGAL_BASE_URL is set in eas.json production.env for production
 * AAB builds. In Expo Go (development), the env var is not injected, so we
 * fall back to the live deployed URL automatically.
 */
const FALLBACK = "https://mobile-asset-manager-mohammedhass148.replit.app";
const BASE = (process.env.EXPO_PUBLIC_LEGAL_BASE_URL ?? "").replace(/\/$/, "") || FALLBACK;

export const PRIVACY_POLICY_URL = `${BASE}/privacy-policy`;
export const TERMS_URL = `${BASE}/terms`;
