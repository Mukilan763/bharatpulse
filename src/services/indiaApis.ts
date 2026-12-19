export interface PostOffice {
  Name: string;
  Description: string | null;
  BranchType: string;
  DeliveryStatus: string;
  Circle: string;
  District: string;
  Division: string;
  Region: string;
  Block: string;
  State: string;
  Country: string;
  Pincode: string;
}

export interface PincodeResponse {
  Message: string;
  Status: string;
  PostOffice: PostOffice[] | null;
}

export interface IfscDetails {
  BANK: string;
  IFSC: string;
  BRANCH: string;
  ADDRESS: string;
  STATE: string;
  CITY: string;
  DISTRICT: string;
  CENTRE: string;
  MICR: string;
  CONTACT: string;
  UPI: boolean;
  RTGS: boolean;
  NEFT: boolean;
  IMPS: boolean;
  SWIFT: string | null;
  BANKCODE: string;
}

export interface MutualFundSearchResult {
  schemeCode: number;
  schemeName: string;
}

export interface MutualFundDetail {
  meta: {
    fund_house: string;
    scheme_type: string;
    scheme_category: string;
    scheme_code: number;
    scheme_name: string;
  };
  data: Array<{
    date: string;
    nav: string;
  }>;
  status: string;
}

export interface GstCodeItem {
  code: string;
  description: string;
  type: string;
  section?: string | null;
  heading?: string | null;
}

export interface EvCity {
  city: string;
  district: string;
  state: string;
  state_code: string;
  stations: number;
}

export interface EvStation {
  id: string;
  operator: string;
  ownership: string;
  state: string;
  state_code: string;
  district: string;
  city: string;
  address: string;
  latitude?: number;
  longitude?: number;
  max_power_kw?: number;
  standards?: string[];
  currents?: string[];
  total_chargers?: number;
}

export interface EvStationsPage {
  stations: EvStation[];
  total: number;
  page: number;
  totalPages: number;
}

export interface IndianCityPreset {
  name: string;
  state: string;
  lat: number;
  lon: number;
}

export interface WeatherAndAqi {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  usAqi: number;
  pm25: number;
  pm10: number;
}

export interface FxRatesResponse {
  amount: number;
  base: string;
  date: string;
  rates: Record<string, number>;
}

export interface MspCrop {
  crop_slug: string;
  crop_name: string;
  category: string;
  season: string;
  crop_year: number;
  marketing_season: string;
  fixed_price: number;
  unit: string;
  previous_year_price?: number;
  yoy_change?: number;
  yoy_change_pct?: number;
}

export interface GiTagItem {
  sl_no: number;
  app_no: string;
  name: string;
  status: string;
  filing_date: string;
  goods: string;
  state?: string;
  states?: string[];
}

export interface IsroSpacecraft {
  id: number;
  name: string;
}

export interface IsroLauncher {
  id: string;
}

export interface LgdState {
  code: string;
  name: string;
  name_local?: string;
  type: string;
  census_2011_code?: string;
}

export interface LgdSearchItem {
  level: string;
  code: string;
  name: string;
  state_code?: string;
  district_code?: string;
}

export interface LgdSearchResults {
  states: LgdSearchItem[];
  districts: LgdSearchItem[];
  subdistricts: LgdSearchItem[];
  blocks: LgdSearchItem[];
}

export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics: Array<{ text?: string; audio?: string }>;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      example?: string;
      synonyms?: string[];
    }>;
    synonyms?: string[];
  }>;
}

export interface NetworkIpInfo {
  ip: string;
  type: string;
  country: string;
  country_code: string;
  region: string;
  city: string;
  latitude: number;
  longitude: number;
  postal?: string;
  connection?: {
    isp?: string;
    org?: string;
    asn?: number;
  };
  timezone?: {
    id?: string;
    utc?: string;
    current_time?: string;
  };
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const responseCache = new Map<string, { data: unknown; expiresAt: number }>();
const inflightRequests = new Map<string, Promise<unknown>>();

async function fetchJson<T>(url: string, ttlMs = CACHE_TTL_MS): Promise<T> {
  const now = Date.now();
  const cached = responseCache.get(url);
  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  const existing = inflightRequests.get(url);
  if (existing) {
    return existing as Promise<T>;
  }

  const request = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      const data = (await res.json()) as T;
      if (ttlMs > 0) {
        responseCache.set(url, { data, expiresAt: Date.now() + ttlMs });
      }
      return data;
    } finally {
      clearTimeout(timer);
      inflightRequests.delete(url);
    }
  })();

  inflightRequests.set(url, request);
  return request;
}

const USE_LOCAL_PROXY =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
  window.location.port !== '';

function apiUrl(proxyPath: string, directUrl: string): string {
  return USE_LOCAL_PROXY ? proxyPath : directUrl;
}

export async function lookupPincode(pin: string): Promise<PostOffice[]> {
  const clean = pin.trim();
  const data = await fetchJson<PincodeResponse[]>(
    apiUrl(
      `/proxy/pincode/pincode/${encodeURIComponent(clean)}`,
      `https://api.postalpincode.in/pincode/${encodeURIComponent(clean)}`
    )
  );
  const first = data[0];
  if (!first || first.Status !== 'Success' || !first.PostOffice) {
    throw new Error(first?.Message || 'No post offices found for this PIN code.');
  }
  return first.PostOffice;
}

export async function lookupPostOfficeByName(name: string): Promise<PostOffice[]> {
  const clean = name.trim();
  const data = await fetchJson<PincodeResponse[]>(
    apiUrl(
      `/proxy/pincode/postoffice/${encodeURIComponent(clean)}`,
      `https://api.postalpincode.in/postoffice/${encodeURIComponent(clean)}`
    )
  );
  const first = data[0];
  if (!first || first.Status !== 'Success' || !first.PostOffice) {
    throw new Error(first?.Message || 'No post offices found matching that name.');
  }
  return first.PostOffice;
}

export async function lookupIfsc(ifsc: string): Promise<IfscDetails> {
  const clean = ifsc.trim().toUpperCase();
  return fetchJson<IfscDetails>(
    apiUrl(`/proxy/ifsc/${encodeURIComponent(clean)}`, `https://ifsc.razorpay.com/${encodeURIComponent(clean)}`)
  );
}

export async function searchMutualFunds(query: string): Promise<MutualFundSearchResult[]> {
  const clean = query.trim();
  return fetchJson<MutualFundSearchResult[]>(
    apiUrl(
      `/proxy/mfapi/mf/search?q=${encodeURIComponent(clean)}`,
      `https://api.mfapi.in/mf/search?q=${encodeURIComponent(clean)}`
    )
  );
}

export async function getMutualFundDetail(schemeCode: number): Promise<MutualFundDetail> {
  return fetchJson<MutualFundDetail>(
    apiUrl(`/proxy/mfapi/mf/${schemeCode}`, `https://api.mfapi.in/mf/${schemeCode}`)
  );
}

export async function searchGstHsn(query: string): Promise<GstCodeItem[]> {
  const clean = query.trim();
  // If numeric, try direct HSN code lookup as well as search
  if (/^\d{4,8}$/.test(clean)) {
    try {
      const direct = await fetchJson<{ success: boolean; data: GstCodeItem | GstCodeItem[] }>(
        `https://gst-hsn-sac-api.vercel.app/v1/hsn/${encodeURIComponent(clean)}`
      );
      if (direct.data) {
        return Array.isArray(direct.data) ? direct.data : [direct.data];
      }
    } catch {
      // fall through to search
    }
  }
  const res = await fetchJson<{ success: boolean; data: GstCodeItem[] }>(
    `https://gst-hsn-sac-api.vercel.app/v1/hsn/search?q=${encodeURIComponent(clean)}`
  );
  return res.data || [];
}

export async function lookupSacCode(code: string): Promise<GstCodeItem | null> {
  const clean = code.trim();
  const res = await fetchJson<{ success: boolean; data: GstCodeItem }>(
    `https://gst-hsn-sac-api.vercel.app/v1/sac/${encodeURIComponent(clean)}`
  );
  return res.data || null;
}

export async function getEvCities(): Promise<EvCity[]> {
  const res = await fetchJson<{ success: boolean; data: EvCity[] }>(
    'https://ev-charging-stations-api.vercel.app/v1/cities'
  );
  return res.data || [];
}

export async function getEvStations(
  city?: string,
  state?: string,
  limit = 100,
  page = 1
): Promise<EvStationsPage> {
  const params = new URLSearchParams({
    limit: String(limit),
    page: String(page),
  });
  if (city) params.set('city', city);
  if (state) params.set('state', state);
  const res = await fetchJson<{
    success: boolean;
    data: EvStation[];
    meta?: { total?: number; page?: number; total_pages?: number };
  }>(`https://ev-charging-stations-api.vercel.app/v1/stations?${params.toString()}`);
  const stations = res.data || [];
  return {
    stations,
    total: res.meta?.total ?? stations.length,
    page: res.meta?.page ?? page,
    totalPages: res.meta?.total_pages ?? 1,
  };
}

export const MAJOR_INDIAN_CITIES: IndianCityPreset[] = [
  { name: 'New Delhi', state: 'Delhi', lat: 28.6139, lon: 77.209 },
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lon: 72.8777 },
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lon: 77.5946 },
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lon: 80.2707 },
  { name: 'Hyderabad', state: 'Telangana', lat: 17.385, lon: 78.4867 },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lon: 88.3639 },
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lon: 73.8567 },
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lon: 72.5714 },
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lon: 75.7873 },
  { name: 'Kochi', state: 'Kerala', lat: 9.9312, lon: 76.2673 },
];

export async function getWeatherAndAqi(lat: number, lon: number): Promise<WeatherAndAqi> {
  const [weather, aqi] = await Promise.all([
    fetchJson<{
      current: {
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m: number;
        wind_speed_10m: number;
        weather_code: number;
      };
    }>(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code`
    ),
    fetchJson<{
      current: {
        us_aqi: number;
        pm2_5: number;
        pm10: number;
      };
    }>(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10`
    ),
  ]);

  return {
    temperature: weather.current.temperature_2m,
    apparentTemperature: weather.current.apparent_temperature,
    humidity: weather.current.relative_humidity_2m,
    windSpeed: weather.current.wind_speed_10m,
    weatherCode: weather.current.weather_code,
    usAqi: aqi.current.us_aqi,
    pm25: aqi.current.pm2_5,
    pm10: aqi.current.pm10,
  };
}

export async function searchIndianCities(name: string): Promise<IndianCityPreset[]> {
  const res = await fetchJson<{
    results?: Array<{ name: string; admin1?: string; latitude: number; longitude: number }>;
  }>(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.trim())}&count=6&language=en&countryCode=IN`
  );
  return (res.results || []).map((r) => ({
    name: r.name,
    state: r.admin1 || 'India',
    lat: r.latitude,
    lon: r.longitude,
  }));
}

export async function getFxRates(base = 'INR'): Promise<FxRatesResponse> {
  return fetchJson<FxRatesResponse>(
    apiUrl(
      `/proxy/fx/v1/latest?base=${encodeURIComponent(base)}`,
      `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(base)}`
    )
  );
}

export async function getMspCurrent(): Promise<MspCrop[]> {
  const res = await fetchJson<{ success: boolean; data: MspCrop[] }>(
    'https://msp-benchmarks-api.vercel.app/v1/msp/current'
  );
  return res.data || [];
}

export async function getGiTags(limit = 30, offset = 0): Promise<GiTagItem[]> {
  const res = await fetchJson<{ success: boolean; data: GiTagItem[] }>(
    `https://india-gi-tags-api.vercel.app/v1/gi?limit=${limit}&offset=${offset}`
  );
  return res.data || [];
}

export async function getIsroData(): Promise<{
  spacecrafts: IsroSpacecraft[];
  launchers: IsroLauncher[];
}> {
  const [sc, ln] = await Promise.all([
    fetchJson<{ spacecrafts: IsroSpacecraft[] }>(
      apiUrl('/proxy/isro/api/spacecrafts', 'https://isro.vercel.app/api/spacecrafts')
    ),
    fetchJson<{ launchers: IsroLauncher[] }>(
      apiUrl('/proxy/isro/api/launchers', 'https://isro.vercel.app/api/launchers')
    ),
  ]);
  return {
    spacecrafts: sc.spacecrafts || [],
    launchers: ln.launchers || [],
  };
}

export async function getLgdStates(): Promise<LgdState[]> {
  const res = await fetchJson<{ success: boolean; data: LgdState[] }>(
    'https://india-lgd-index-api.vercel.app/v1/states'
  );
  return res.data || [];
}

export async function searchLgd(query: string): Promise<LgdSearchResults> {
  const res = await fetchJson<{
    success: boolean;
    data: { query: string; results: LgdSearchResults };
  }>(`https://india-lgd-index-api.vercel.app/v1/search?q=${encodeURIComponent(query.trim())}`);
  return (
    res.data?.results || {
      states: [],
      districts: [],
      subdistricts: [],
      blocks: [],
    }
  );
}

export async function lookupDictionaryWord(word: string): Promise<DictionaryEntry[]> {
  return fetchJson<DictionaryEntry[]>(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`
  );
}

export async function getNetworkIpInfo(): Promise<NetworkIpInfo> {
  return fetchJson<NetworkIpInfo>('https://ipwho.is/', 60 * 1000);
}
