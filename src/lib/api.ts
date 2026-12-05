/**
 * Centralized API configuration & robust request helpers for SecureSMM.
 * Seamlessly supports both unified full-stack deployments (same-origin /api/...)
 * and separated frontend/backend deployments (via VITE_API_URL environment variable).
 */

const RAW_API_BASE = ((import.meta as any).env?.VITE_API_URL || '').trim();

// Strip trailing slashes and normalize API Base URL
export const API_BASE_URL = (() => {
  if (!RAW_API_BASE) return '';
  if (typeof window !== 'undefined') {
    try {
      const currentHost = window.location.hostname;
      const currentOrigin = window.location.origin;

      // 1. If running on Cloud Run, AI Studio preview, localhost, or same container, ALWAYS use local relative /api routes
      if (
        currentHost === 'localhost' ||
        currentHost === '127.0.0.1' ||
        currentHost.includes('.run.app') ||
        currentHost.includes('webcontainer') ||
        currentHost.includes('google')
      ) {
        return '';
      }

      // 2. If running on securesmm.in, frontend and backend are unified on Vercel
      if (currentHost.includes('securesmm.in')) {
        return '';
      }

      // 3. If RAW_API_BASE matches current origin, use relative paths
      if (RAW_API_BASE === currentOrigin) {
        return '';
      }
    } catch (_) {}
  }

  // 4. Normalize securesmm.in to avoid 308 redirect dropping CORS headers
  let normalized = RAW_API_BASE.replace(/\/+$/, '');
  if (normalized === 'https://securesmm.in' || normalized === 'http://securesmm.in') {
    normalized = 'https://www.securesmm.in';
  }

  return normalized;
})();

/**
 * Returns the fully-qualified API URL for any given path or endpoint.
 * @param path e.g. "/api/public-settings" or "api/auth/login" or "/public-settings"
 */
export function getApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  
  if (API_BASE_URL) {
    // If path already starts with /api, append to base
    if (cleanPath.startsWith('/api/')) {
      return `${API_BASE_URL}${cleanPath}`;
    }
    // If path is e.g. "/public-settings", prefix with /api
    return `${API_BASE_URL}/api${cleanPath}`;
  }
  
  // Same-origin relative path
  if (cleanPath.startsWith('/api/')) {
    return cleanPath;
  }
  return `/api${cleanPath}`;
}

/**
 * Safe JSON parser helper that validates HTTP status and Content-Type header
 * before attempting to parse JSON. Prevents `Unexpected token '<'` / HTML parser crashes.
 */
export async function safeParseResponse<T = any>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  
  if (contentType.includes('application/json')) {
    try {
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || data?.message || `Request failed with status ${res.status}`);
      }
      return data as T;
    } catch (err: any) {
      if (!res.ok && err.message) {
        throw err;
      }
      throw new Error('Invalid JSON format received from server.');
    }
  }

  // Non-JSON response (e.g. HTML 404, plain text error)
  const rawText = await res.text();
  const previewText = rawText.replace(/<[^>]*>?/gm, '').trim().slice(0, 150);
  
  if (!res.ok) {
    throw new Error(previewText || `Server returned HTTP ${res.status} (${res.statusText})`);
  }
  
  throw new Error(`Expected JSON response but server returned ${contentType || 'text'}: ${previewText}`);
}

export const DEFAULT_PUBLIC_SETTINGS: Record<string, string> = {
  websiteLogo: '',
  favicon: '',
  websiteName: 'SecureSMM',
  defaultLanguage: 'en',
  homepageYoutubeId: '',
  addFundPageContent: '<div class="space-y-4"><p class="text-gray-300">You can add funds via All UPI, PhonePe, Binance Pay, or Crypto.</p></div>',
  orderIdSkip: '0',
  seoKeywords: 'securesmm, secure smm, securesmm.in, secure smm panel, trusted smm panel india, safe smm provider, cheapest smm reseller panel, non drop instagram followers, genuine youtube watch time panel, telegram channel members panel',
  seoDescription: "SecureSMM is India's #1 most secure & trusted main SMM provider. Safe, non-drop Instagram followers, YouTube watch time, Telegram members & Facebook growth with encrypted UPI/QR payments and instant delivery.",
  headerCode: '',
  footerCode: '',
  headerCodeAfterLogin: '',
  whatsappNumber: '8795005604',
  telegramUsername: '@securesmmtursted',
  telegramChannel: 'https://t.me/securesmmtursted',
  activeTheme: 'candid',
  allUpiStatus: 'enabled',
  allUpiTitle: 'All UPI Payments',
  allUpiVpa: 'BHARATPE2H0D0Q1Y4T29351@unitype',
  allUpiMerchantName: 'PRIYA',
  allUpiQrUrl: 'https://cdn.phototourl.com/free/2026-08-19-fb27bf3a-b964-4e34-8c41-baf3080dd047.jpg',
  allUpiInstructions: 'Scan with PhonePe, Google Pay, Paytm, BharatPe, or any UPI app to complete payment.',
  bharatpePhone: '8795005604',
  bharatpeMerchantName: 'PRIYA',
  bharatpeVpa: 'BHARATPE2H0D0Q1Y4T29351@unitype',
  bharatpeStatus: 'linked',
  bharatpeQrUrl: '',
  bharatpeInstructions: 'Scan with PhonePe, Google Pay, Paytm, BHIM, or any UPI app and submit your 12-digit UTR for instant wallet credit.',
  phonepeStatus: 'enabled',
  phonepeTitle: 'PhonePe Only',
  phonepeVpa: '8795005604@ybl',
  phonepeMerchantName: 'SecureSMM PhonePe',
  phonepeQrUrl: '',
  phonepeInstructions: 'Scan using PhonePe App for fast settlement.',
  phonepeBonusStatus: 'enabled',
  phonepeBonusTitle: 'PhonePe Only (QR 2)',
  phonepeBonusVpa: '8795005604@ibl',
  phonepeBonusMerchantName: 'SecureSMM PhonePe QR 2',
  phonepeBonusQrUrl: '',
  phonepeBonusPercent: '2',
  phonepeBonusMinAmount: '1000',
  phonepeBonusInstructions: 'Scan with PhonePe. Automatically receive a 2% bonus on deposits of ₹1,000 or more.',
  binanceStatus: 'enabled',
  binanceTitle: 'Binance Pay',
  binancePayId: '912837465',
  binanceMerchantName: 'SecureSMM Binance',
  binanceQrUrl: '',
  binanceCurrency: 'USDT',
  binanceInstructions: 'Pay via Binance Pay App to ID: 912837465 or scan the Binance QR code.',
  cryptoStatus: 'enabled',
  cryptoTitle: 'Heleket (Crypto)',
  cryptoWalletAddress: 'TX9b57K8wX9q1mN4P2rS8tUvWxYzAbCdEf',
  cryptoNetwork: 'USDT (TRC20) / TRX',
  cryptoMerchantName: 'SecureSMM Crypto Treasury',
  cryptoQrUrl: '',
  cryptoInstructions: 'Send USDT (TRC-20) or TRX to the official wallet address. Submit the transaction ID or hash.',
  paytmStatus: 'enabled',
  paytmTitle: 'Paytm Only',
  paytmVpa: '8795005604@paytm',
  paytmMerchantName: 'SecureSMM Paytm',
  paytmQrUrl: '',
  paytmInstructions: 'Scan with Paytm App.',
  gpayStatus: 'enabled',
  gpayTitle: 'Google Pay',
  gpayVpa: '8795005604@okaxis',
  gpayMerchantName: 'SecureSMM Google Pay',
  gpayQrUrl: '',
  gpayInstructions: 'Scan with Google Pay App.',
  utrAutoCreditStatus: 'enabled',
  minDeposit: '10',
  maxDeposit: '50000',
  bankTransferInstructions: '',
  stripeStatus: 'disabled',
  paypalStatus: 'disabled',
  usdManualStatus: 'disabled',
  razorpayStatus: 'disabled',
  upiStatus: 'enabled',
  inrStripeStatus: 'disabled',
  inrManualStatus: 'disabled',
  upiDirectVpa: '8795005604',
  upiDirectMerchantName: 'Mukul bhatt',
  upiDirectQrUrl: 'upi://pay?pa=BHARATPE2H0D0Q1Y4T29351@unitype&pn=Priya&cu=INR&tn=Pay%20To%20Priya',
  googleLoginStatus: 'enabled',
  googleClientId: (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '',
  adminEmail: 'upyashi3114@gmail.com, bhattg805@gmail.com',
  inrToUsdRate: '0.012',
  inrToEurRate: '0.011',
  inrToPkrRate: '3.32',
  bannerStatus: 'enabled',
  bannerBadge: 'FREE WALLET CREDIT',
  bannerTitle: 'Earn up to ₹ 200 in free credit',
  bannerSubtitle: 'Leave a review for ₹ 25 · make a promo video for ₹ 200',
  bannerBtnText: 'Earn now →',
  bannerBtnLink: 'affiliate',
  greetingNotice: 'Place a new order in a few taps — orders delivered on SecureSMM | Main SMM Provider.',
  childPanelPrice: '₹ 1,500 / month',
  childPanelTitle: 'Rent a Child Panel',
  childPanelDescription: 'Start your own automated SMM panel website connected to our provider API',
  statsOrdersDelivered: '38,450',
  statsRegisteredUsers: '14,820',
  statsActiveServices: '2,840',
  statsOrdersToday: '1,642'
};

function normalizeBrandFields(obj: Record<string, string>): Record<string, string> {
  const out = { ...obj };
  for (const key of Object.keys(out)) {
    if (typeof out[key] === 'string' && /trustysmm/i.test(out[key])) {
      out[key] = out[key]
        .replace(/trustysmm\.in/gi, 'securesmm.in')
        .replace(/TrustySMM/g, 'SecureSMM')
        .replace(/trustysmm/gi, 'SecureSMM');
    }
  }
  if (typeof out.adminEmail === 'string' && /(?:aviral2340b|rujdr368|echoesclub8)/i.test(out.adminEmail)) {
    out.adminEmail = 'upyashi3114@gmail.com, bhattg805@gmail.com';
  }
  if (out.statsOrdersDelivered === '25,000') out.statsOrdersDelivered = '38,450';
  if (out.statsRegisteredUsers === '10,000') out.statsRegisteredUsers = '14,820';
  if (out.statsActiveServices === '2,487') out.statsActiveServices = '2,840';
  if (out.statsOrdersToday === '1,188') out.statsOrdersToday = '1,642';
  return out;
}

/**
 * Resilient fetcher for public settings with caching, fallback, and retry logic.
 */
export async function fetchPublicSettings(): Promise<Record<string, string>> {
  let cached: Record<string, string> = {};
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('securesmm_public_settings') || localStorage.getItem('trustysmm_public_settings');
      if (stored) {
        cached = normalizeBrandFields(JSON.parse(stored));
      }
    } catch (_) {}
  }

  const endpointsToTry: string[] = ['/api/public-settings'];
  const primaryUrl = getApiUrl('/api/public-settings');
  if (primaryUrl !== '/api/public-settings' && !endpointsToTry.includes(primaryUrl)) {
    endpointsToTry.push(primaryUrl);
  }

  for (const url of endpointsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await res.json();
            if (data && typeof data === 'object') {
              const merged = normalizeBrandFields({ ...DEFAULT_PUBLIC_SETTINGS, ...cached, ...data });
              if (typeof window !== 'undefined') {
                try {
                  localStorage.setItem('securesmm_public_settings', JSON.stringify(merged));
                  if (merged.websiteLogo) localStorage.setItem('websiteLogo', merged.websiteLogo);
                  if (merged.websiteName) localStorage.setItem('websiteName', merged.websiteName);
                } catch (_) {}
              }
              return merged;
            }
          }
        }
      } catch (err) {
        // Retry delay if first attempt fails
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 400));
        }
      }
    }
  }

  // Fallback to cache or defaults
  return { ...DEFAULT_PUBLIC_SETTINGS, ...cached };
}

/**
 * Robust fetch wrapper with automatic URL resolution, JSON headers, and safe parsing.
 */
export async function apiFetch<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = getApiUrl(endpoint);
  
  const headers = new Headers(options.headers || {});
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json, text/plain, */*');
  }
  if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });
    return safeParseResponse<T>(response);
  } catch (err: any) {
    // If external absolute URL failed, retry with local relative URL
    if (url.startsWith('http') && typeof window !== 'undefined') {
      const cleanPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      const relativeUrl = cleanPath.startsWith('/api/') ? cleanPath : `/api${cleanPath}`;
      try {
        const fallbackRes = await fetch(relativeUrl, {
          ...options,
          headers,
        });
        return safeParseResponse<T>(fallbackRes);
      } catch (_) {}
    }
    throw err;
  }
}

// =========================================================================
// FAST CLIENT-SIDE STALE-WHILE-REVALIDATE CATALOG CACHE & PREFETCHING
// =========================================================================
const CATALOG_CACHE_TTL_MS = 60_000; // 60s client freshness window
const LS_PUBLIC_SERVICES = 'securesmm_public_services_v1';
const LS_USER_CATEGORIES = 'securesmm_user_categories_v1';
const LS_USER_SERVICES = 'securesmm_user_services_v1';

interface CacheEntry<T> {
  data: T;
  ts: number;
}

let memPublicServices: CacheEntry<any[]> | null = null;
let memUserCategories: CacheEntry<any[]> | null = null;
let memUserServices: CacheEntry<any[]> | null = null;

let inflightPublicServices: Promise<any[]> | null = null;
let inflightUserCategories: Promise<any[]> | null = null;
let inflightUserServices: Promise<any[]> | null = null;

function readStorageCache<T>(key: string): CacheEntry<T> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.data) && typeof parsed.ts === 'number') {
      return parsed as CacheEntry<T>;
    }
  } catch (_) {}
  return null;
}

function writeStorageCache<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify({ data, ts: Date.now() }));
  } catch (_) {}
}

export function getCachedPublicServices(): any[] {
  if (memPublicServices?.data) return memPublicServices.data;
  const stored = readStorageCache<any[]>(LS_PUBLIC_SERVICES);
  if (stored?.data) {
    memPublicServices = stored;
    return stored.data;
  }
  return [];
}

export async function fetchPublicServices(forceRefresh = false): Promise<any[]> {
  const now = Date.now();
  if (!forceRefresh && memPublicServices && now - memPublicServices.ts < CATALOG_CACHE_TTL_MS && memPublicServices.data.length > 0) {
    return memPublicServices.data;
  }
  if (!forceRefresh && !memPublicServices) {
    const stored = readStorageCache<any[]>(LS_PUBLIC_SERVICES);
    if (stored && now - stored.ts < CATALOG_CACHE_TTL_MS && stored.data.length > 0) {
      memPublicServices = stored;
      return stored.data;
    }
  }

  if (inflightPublicServices) return inflightPublicServices;

  inflightPublicServices = (async () => {
    try {
      const data = await apiFetch<any[]>('/api/services/public');
      if (Array.isArray(data)) {
        memPublicServices = { data, ts: Date.now() };
        writeStorageCache(LS_PUBLIC_SERVICES, data);
        return data;
      }
      return getCachedPublicServices();
    } catch (err) {
      console.error('Failed to fetch public services:', err);
      return getCachedPublicServices();
    } finally {
      inflightPublicServices = null;
    }
  })();

  return inflightPublicServices;
}

export function getCachedUserCategories(): any[] {
  if (memUserCategories?.data) return memUserCategories.data;
  const stored = readStorageCache<any[]>(LS_USER_CATEGORIES);
  if (stored?.data) {
    memUserCategories = stored;
    return stored.data;
  }
  return [];
}

export async function fetchUserCategories(token: string, forceRefresh = false): Promise<any[]> {
  const now = Date.now();
  if (!forceRefresh && memUserCategories && now - memUserCategories.ts < CATALOG_CACHE_TTL_MS && memUserCategories.data.length > 0) {
    return memUserCategories.data;
  }
  if (!forceRefresh && !memUserCategories) {
    const stored = readStorageCache<any[]>(LS_USER_CATEGORIES);
    if (stored && now - stored.ts < CATALOG_CACHE_TTL_MS && stored.data.length > 0) {
      memUserCategories = stored;
      return stored.data;
    }
  }

  if (inflightUserCategories) return inflightUserCategories;

  inflightUserCategories = (async () => {
    try {
      const data = await apiFetch<any[]>('/api/user/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (Array.isArray(data)) {
        memUserCategories = { data, ts: Date.now() };
        writeStorageCache(LS_USER_CATEGORIES, data);
        return data;
      }
      return getCachedUserCategories();
    } catch (err) {
      console.error('Failed to fetch user categories:', err);
      return getCachedUserCategories();
    } finally {
      inflightUserCategories = null;
    }
  })();

  return inflightUserCategories;
}

export function getCachedUserServices(): any[] {
  if (memUserServices?.data) return memUserServices.data;
  const stored = readStorageCache<any[]>(LS_USER_SERVICES);
  if (stored?.data) {
    memUserServices = stored;
    return stored.data;
  }
  return [];
}

export async function fetchUserServices(token: string, forceRefresh = false): Promise<any[]> {
  const now = Date.now();
  if (!forceRefresh && memUserServices && now - memUserServices.ts < CATALOG_CACHE_TTL_MS && memUserServices.data.length > 0) {
    return memUserServices.data;
  }
  if (!forceRefresh && !memUserServices) {
    const stored = readStorageCache<any[]>(LS_USER_SERVICES);
    if (stored && now - stored.ts < CATALOG_CACHE_TTL_MS && stored.data.length > 0) {
      memUserServices = stored;
      return stored.data;
    }
  }

  if (inflightUserServices) return inflightUserServices;

  inflightUserServices = (async () => {
    try {
      const data = await apiFetch<any[]>('/api/user/services', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (Array.isArray(data)) {
        memUserServices = { data, ts: Date.now() };
        writeStorageCache(LS_USER_SERVICES, data);
        return data;
      }
      return getCachedUserServices();
    } catch (err) {
      console.error('Failed to fetch user services:', err);
      return getCachedUserServices();
    } finally {
      inflightUserServices = null;
    }
  })();

  return inflightUserServices;
}

export function invalidateClientCatalogCache(): void {
  memPublicServices = null;
  memUserCategories = null;
  memUserServices = null;
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(LS_PUBLIC_SERVICES);
      localStorage.removeItem(LS_USER_CATEGORIES);
      localStorage.removeItem(LS_USER_SERVICES);
    } catch (_) {}
  }
}

