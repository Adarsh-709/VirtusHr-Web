import indiaMap from "@svg-maps/india";
import type { Candidate } from "@/types/admin";

export interface IndiaStateStat {
  id: string;
  name: string;
  count: number;
  percentage: number;
}

export interface IndiaStateSummary {
  countsById: Record<string, number>;
  totalCandidates: number;
  resolvedCount: number;
  topStates: IndiaStateStat[];
}

export const INDIA_STATE_NAMES: Record<string, string> = Object.fromEntries(
  indiaMap.locations.map((loc) => [loc.id, loc.name])
);

const STATE_NAME_ALIASES: Record<string, string> = {
  // Canonical IDs + names + legacy spellings
  an: "an",
  "andaman and nicobar islands": "an",
  "andaman and nicobar": "an",
  "andaman nicobar": "an",
  ap: "ap",
  "andhra pradesh": "ap",
  ar: "ar",
  "arunachal pradesh": "ar",
  as: "as",
  assam: "as",
  br: "br",
  bihar: "br",
  ch: "ch",
  chandigarh: "ch",
  ct: "ct",
  cg: "ct",
  chhattisgarh: "ct",
  dn: "dn",
  "dadra and nagar haveli": "dn",
  "dadra and nagar haveli and daman and diu": "dn",
  dd: "dd",
  "daman and diu": "dd",
  dl: "dl",
  delhi: "dl",
  "new delhi": "dl",
  "nct of delhi": "dl",
  "delhi ncr": "dl",
  ga: "ga",
  goa: "ga",
  gj: "gj",
  gujarat: "gj",
  hr: "hr",
  haryana: "hr",
  hp: "hp",
  "himachal pradesh": "hp",
  jk: "jk",
  "jammu and kashmir": "jk",
  "jammu kashmir": "jk",
  ladakh: "jk",
  jh: "jh",
  jharkhand: "jh",
  ka: "ka",
  karnataka: "ka",
  kl: "kl",
  kerala: "kl",
  ld: "ld",
  lakshadweep: "ld",
  mp: "mp",
  "madhya pradesh": "mp",
  mh: "mh",
  maharashtra: "mh",
  mn: "mn",
  manipur: "mn",
  ml: "ml",
  meghalaya: "ml",
  mz: "mz",
  mizoram: "mz",
  nl: "nl",
  nagaland: "nl",
  or: "or",
  od: "or",
  odisha: "or",
  orissa: "or",
  py: "py",
  puducherry: "py",
  pondicherry: "py",
  pb: "pb",
  punjab: "pb",
  rj: "rj",
  rajasthan: "rj",
  sk: "sk",
  sikkim: "sk",
  tn: "tn",
  "tamil nadu": "tn",
  tamilnadu: "tn",
  tg: "tg",
  ts: "tg",
  telangana: "tg",
  tr: "tr",
  tripura: "tr",
  up: "up",
  "uttar pradesh": "up",
  ut: "ut",
  uk: "ut",
  ua: "ut",
  uttarakhand: "ut",
  uttaranchal: "ut",
  wb: "wb",
  "west bengal": "wb",
};

const CITY_TO_STATE_ID: Record<string, string> = {
  // West Bengal
  siliguri: "wb",
  kolkata: "wb",
  calcutta: "wb",
  howrah: "wb",
  durgapur: "wb",
  asansol: "wb",
  jalpaiguri: "wb",
  darjeeling: "wb",
  kharagpur: "wb",
  bardhaman: "wb",
  haldia: "wb",
  malda: "wb",
  "salt lake": "wb",
  rajarhat: "wb",
  "new town": "wb",
  barrackpore: "wb",
  hooghly: "wb",
  nadia: "wb",
  "cooch behar": "wb",
  bankura: "wb",
  // Maharashtra
  mumbai: "mh",
  "navi mumbai": "mh",
  thane: "mh",
  pune: "mh",
  pimpri: "mh",
  chinchwad: "mh",
  nagpur: "mh",
  nashik: "mh",
  aurangabad: "mh",
  "chhatrapati sambhajinagar": "mh",
  solapur: "mh",
  kolhapur: "mh",
  amravati: "mh",
  satara: "mh",
  sangli: "mh",
  jalgaon: "mh",
  panvel: "mh",
  kalyan: "mh",
  vasai: "mh",
  // Karnataka
  bangalore: "ka",
  bengaluru: "ka",
  mysore: "ka",
  mysuru: "ka",
  mangalore: "ka",
  mangaluru: "ka",
  hubli: "ka",
  hubballi: "ka",
  dharwad: "ka",
  belgaum: "ka",
  belagavi: "ka",
  udupi: "ka",
  tumkur: "ka",
  shivamogga: "ka",
  davangere: "ka",
  bellary: "ka",
  whitefield: "ka",
  // Telangana
  hyderabad: "tg",
  secunderabad: "tg",
  warangal: "tg",
  nizamabad: "tg",
  karimnagar: "tg",
  khammam: "tg",
  gachibowli: "tg",
  // Tamil Nadu
  chennai: "tn",
  madras: "tn",
  coimbatore: "tn",
  madurai: "tn",
  tiruchirappalli: "tn",
  trichy: "tn",
  salem: "tn",
  tirunelveli: "tn",
  vellore: "tn",
  erode: "tn",
  thoothukudi: "tn",
  thanjavur: "tn",
  hosur: "tn",
  // Delhi
  delhi: "dl",
  "new delhi": "dl",
  dwarka: "dl",
  rohini: "dl",
  saket: "dl",
  // Uttar Pradesh
  noida: "up",
  "greater noida": "up",
  ghaziabad: "up",
  lucknow: "up",
  kanpur: "up",
  varanasi: "up",
  agra: "up",
  meerut: "up",
  prayagraj: "up",
  allahabad: "up",
  bareilly: "up",
  aligarh: "up",
  moradabad: "up",
  gorakhpur: "up",
  jhansi: "up",
  mathura: "up",
  // Haryana
  gurugram: "hr",
  gurgaon: "hr",
  faridabad: "hr",
  panipat: "hr",
  ambala: "hr",
  karnal: "hr",
  hisar: "hr",
  rohtak: "hr",
  sonipat: "hr",
  panchkula: "hr",
  manesar: "hr",
  // Gujarat
  ahmedabad: "gj",
  surat: "gj",
  vadodara: "gj",
  baroda: "gj",
  rajkot: "gj",
  gandhinagar: "gj",
  bhavnagar: "gj",
  jamnagar: "gj",
  vapi: "gj",
  ankleshwar: "gj",
  bharuch: "gj",
  // Rajasthan
  jaipur: "rj",
  jodhpur: "rj",
  udaipur: "rj",
  kota: "rj",
  ajmer: "rj",
  bikaner: "rj",
  alwar: "rj",
  bhilwara: "rj",
  bhiwadi: "rj",
  // Kerala
  kochi: "kl",
  cochin: "kl",
  ernakulam: "kl",
  thiruvananthapuram: "kl",
  trivandrum: "kl",
  kozhikode: "kl",
  calicut: "kl",
  thrissur: "kl",
  kollam: "kl",
  kannur: "kl",
  kottayam: "kl",
  // Andhra Pradesh
  visakhapatnam: "ap",
  vizag: "ap",
  vijayawada: "ap",
  guntur: "ap",
  tirupati: "ap",
  nellore: "ap",
  kakinada: "ap",
  rajahmundry: "ap",
  kurnool: "ap",
  amaravati: "ap",
  // Madhya Pradesh
  indore: "mp",
  bhopal: "mp",
  jabalpur: "mp",
  gwalior: "mp",
  ujjain: "mp",
  dewas: "mp",
  // Punjab & Chandigarh
  ludhiana: "pb",
  amritsar: "pb",
  jalandhar: "pb",
  patiala: "pb",
  mohali: "pb",
  bathinda: "pb",
  zirakpur: "pb",
  chandigarh: "ch",
  // Bihar & Jharkhand & Odisha & Chhattisgarh
  patna: "br",
  gaya: "br",
  bhagalpur: "br",
  muzaffarpur: "br",
  ranchi: "jh",
  jamshedpur: "jh",
  dhanbad: "jh",
  bokaro: "jh",
  bhubaneswar: "or",
  cuttack: "or",
  rourkela: "or",
  puri: "or",
  raipur: "ct",
  bhilai: "ct",
  bilaspur: "ct",
  // Uttarakhand & Himachal Pradesh & Goa & J&K
  dehradun: "ut",
  haridwar: "ut",
  rishikesh: "ut",
  haldwani: "ut",
  roorkee: "ut",
  rudrapur: "ut",
  shimla: "hp",
  dharamshala: "hp",
  baddi: "hp",
  solan: "hp",
  panaji: "ga",
  panjim: "ga",
  margao: "ga",
  "vasco da gama": "ga",
  srinagar: "jk",
  jammu: "jk",
  leh: "jk",
  // North East & Union Territories
  guwahati: "as",
  dispur: "as",
  silchar: "as",
  dibrugarh: "as",
  jorhat: "as",
  gangtok: "sk",
  agartala: "tr",
  shillong: "ml",
  imphal: "mn",
  aizawl: "mz",
  kohima: "nl",
  dimapur: "nl",
  itanagar: "ar",
  puducherry: "py",
  pondicherry: "py",
  "port blair": "an",
  silvassa: "dn",
  daman: "dd",
  kavaratti: "ld",
};

const MULTI_WORD_KEYS = [
  ...Object.keys(STATE_NAME_ALIASES),
  ...Object.keys(CITY_TO_STATE_ID),
]
  .filter((key) => key.length >= 4 && key.includes(" "))
  .sort((a, b) => b.length - a.length);

function normalizeLocationText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchStateOrCityToken(rawToken: string): string | null {
  const norm = normalizeLocationText(rawToken);
  if (!norm) return null;

  if (STATE_NAME_ALIASES[norm]) return STATE_NAME_ALIASES[norm];
  if (CITY_TO_STATE_ID[norm]) return CITY_TO_STATE_ID[norm];

  for (const phrase of MULTI_WORD_KEYS) {
    if (norm.includes(phrase)) {
      return STATE_NAME_ALIASES[phrase] ?? CITY_TO_STATE_ID[phrase] ?? null;
    }
  }

  // Fallback word-level scan (ignoring ambiguous 2-letter abbreviations inside prose)
  const words = norm.split(" ");
  for (const word of words) {
    if (word.length >= 3 && CITY_TO_STATE_ID[word]) {
      return CITY_TO_STATE_ID[word];
    }
    if (word.length >= 3 && STATE_NAME_ALIASES[word]) {
      return STATE_NAME_ALIASES[word];
    }
  }

  return null;
}

/**
 * Resolves a candidate record to a canonical `@svg-maps/india` state ID.
 * Prefers `currentState` first, then falls back cleanly to `currentCityState`.
 */
export function resolveCandidateStateId(
  candidate: Pick<Candidate, "currentState" | "currentCity" | "currentCityState">
): string | null {
  const directState = candidate.currentState?.trim();
  if (directState) {
    const matched = matchStateOrCityToken(directState);
    if (matched) return matched;
  }

  const directCity = candidate.currentCity?.trim();
  if (directCity) {
    const matched = matchStateOrCityToken(directCity);
    if (matched) return matched;
  }

  const combined = candidate.currentCityState?.trim();
  if (!combined) return null;

  // Check comma/delimiter segments right-to-left so "City, State" checks state first.
  const segments = combined
    .split(/[,;|/()-]+/)
    .map((seg) => seg.trim())
    .filter(Boolean);

  for (let i = segments.length - 1; i >= 0; i--) {
    const matched = matchStateOrCityToken(segments[i]);
    if (matched) return matched;
  }

  return matchStateOrCityToken(combined);
}

/**
 * Computes candidate counts and percentage shares across Indian states,
 * returning the Top 6 populated states sorted descending by candidate count.
 */
export function summarizeIndiaStates(
  candidates: Candidate[]
): IndiaStateSummary {
  const countsById: Record<string, number> = {};
  let resolvedCount = 0;

  for (const cand of candidates) {
    const stateId = resolveCandidateStateId(cand);
    if (!stateId || !INDIA_STATE_NAMES[stateId]) continue;
    countsById[stateId] = (countsById[stateId] ?? 0) + 1;
    resolvedCount += 1;
  }

  const denominator = candidates.length;
  const topStates: IndiaStateStat[] = Object.entries(countsById)
    .filter(([, count]) => count > 0)
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return (INDIA_STATE_NAMES[a[0]] ?? a[0]).localeCompare(
        INDIA_STATE_NAMES[b[0]] ?? b[0]
      );
    })
    .slice(0, 6)
    .map(([id, count]) => ({
      id,
      name: INDIA_STATE_NAMES[id] ?? id.toUpperCase(),
      count,
      percentage: denominator > 0 ? Math.round((count / denominator) * 100) : 0,
    }));

  return {
    countsById,
    totalCandidates: candidates.length,
    resolvedCount,
    topStates,
  };
}
