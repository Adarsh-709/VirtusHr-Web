export interface MatchableCandidate {
  id: string;
  full_name: string;
  current_job_title: string;
  total_experience: string;
  industry: string;
  preferred_industry: string;
  key_skills: string[];
  current_city: string | null;
  current_state: string | null;
  current_city_state: string;
  availability: string;
  status: string;
  created_at: string | null;
}

export interface MatchableRequisition {
  id: string;
  job_title: string;
  industry: string;
  location: string;
  work_mode: string;
  experience_range: string;
  mandatory_skills: string[];
  hiring_timeline: string;
}

export interface RecommendedCandidateSummary {
  id: string;
  full_name: string;
  current_job_title: string;
  total_experience: string;
  current_city: string | null;
  current_state: string | null;
  current_city_state: string;
  availability: string;
  status: string;
}

export interface CandidateRecommendation {
  candidate: RecommendedCandidateSummary;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  reasons: string[];
}

const EXCLUDED_STATUSES = new Set([
  "placed",
  "hired",
  "rejected",
  "closed",
  "withdrawn",
]);

const SKILL_ALIASES = new Map<string, string>([
  ["reactjs", "react"],
  ["react.js", "react"],
  ["nextjs", "nextjs"],
  ["next.js", "nextjs"],
  ["nodejs", "nodejs"],
  ["node.js", "nodejs"],
  ["js", "javascript"],
  ["ts", "typescript"],
  ["oops", "oop"],
  ["object oriented programming", "oop"],
  ["object-oriented programming", "oop"],
  ["data structures", "dsa"],
  ["data structures and algorithms", "dsa"],
  ["data structures & algorithms", "dsa"],
  ["postgres", "postgresql"],
  ["mongo", "mongodb"],
  ["py", "python"],
  ["ml", "machine learning"],
  ["ai", "artificial intelligence"],
  ["aws", "amazon web services"],
  ["k8s", "kubernetes"],
  ["excel", "ms excel"],
  ["powerbi", "power bi"],
]);

const TITLE_STOP_WORDS = new Set([
  "senior",
  "sr",
  "junior",
  "jr",
  "lead",
  "associate",
  "intern",
  "trainee",
  "i",
  "ii",
  "iii",
  "the",
  "and",
  "of",
  "for",
  "in",
  "at",
]);

const INDUSTRY_STOP_WORDS = new Set([
  "and",
  "of",
  "the",
  "to",
  "in",
  "for",
  "open",
  "any",
  "industry",
  "other",
  "services",
]);

const CITY_ALIASES = new Map<string, string>([
  ["bangalore", "bengaluru"],
  ["bengaluru", "bengaluru"],
  ["gurgaon", "gurugram"],
  ["gurugram", "gurugram"],
  ["bombay", "mumbai"],
  ["mumbai", "mumbai"],
  ["calcutta", "kolkata"],
  ["kolkata", "kolkata"],
  ["madras", "chennai"],
  ["chennai", "chennai"],
  ["delhi", "delhi"],
  ["new delhi", "delhi"],
  ["ncr", "delhi"],
  ["delhi ncr", "delhi"],
  ["nct of delhi", "delhi"],
  ["pondicherry", "puducherry"],
  ["puducherry", "puducherry"],
  ["cochin", "kochi"],
  ["kochi", "kochi"],
  ["trivandrum", "thiruvananthapuram"],
  ["thiruvananthapuram", "thiruvananthapuram"],
  ["vizag", "visakhapatnam"],
  ["visakhapatnam", "visakhapatnam"],
  ["baroda", "vadodara"],
  ["vadodara", "vadodara"],
  ["mysore", "mysuru"],
  ["mysuru", "mysuru"],
]);

const TIMELINE_MAX_DAYS = new Map<string, number>([
  ["immediate", 0],
  ["immediately", 0],
  ["within 15 days", 15],
  ["15 days", 15],
  ["within 30 days", 30],
  ["30 days", 30],
  ["within 60 days", 60],
  ["60 days", 60],
  ["flexible", Number.POSITIVE_INFINITY],
]);

const AVAILABILITY_DAYS = new Map<string, number>([
  ["immediate", 0],
  ["immediately", 0],
  ["15 days notice", 15],
  ["15 days", 15],
  ["30 days notice", 30],
  ["30 days", 30],
  ["60 days notice", 60],
  ["60 days", 60],
  ["90 days notice", 90],
  ["90 days", 90],
]);

function normalizeSkill(raw: string): string {
  const cleaned = String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.,;:!?]+$/g, "");

  if (!cleaned) return "";
  return SKILL_ALIASES.get(cleaned) ?? cleaned;
}

function parseExperienceInterval(
  raw: string | null | undefined
): [number, number] | null {
  const normalized = String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ");

  if (!normalized) return null;

  if (normalized.includes("fresher") || normalized.includes("student")) {
    return [0, 0];
  }

  if (/^(?:<|less than|under)\s*1\b/.test(normalized)) {
    return [0, 0.9];
  }

  const rangeMatch = /(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/.exec(normalized);
  if (rangeMatch) {
    const min = Number(rangeMatch[1]);
    const max = Number(rangeMatch[2]);
    if (Number.isFinite(min) && Number.isFinite(max) && min <= max) {
      return [min, max];
    }
  }

  const plusMatch = /(\d+(?:\.\d+)?)\s*\+/.exec(normalized);
  if (plusMatch) {
    const min = Number(plusMatch[1]);
    if (Number.isFinite(min)) {
      return [min, 99];
    }
  }

  const singleMatch = /(\d+(?:\.\d+)?)/.exec(normalized);
  if (singleMatch) {
    const val = Number(singleMatch[1]);
    if (Number.isFinite(val)) {
      return [val, val];
    }
  }

  return null;
}

function tokenizeIndustry(raw: string): Set<string> {
  const tokens = String(raw ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !INDUSTRY_STOP_WORDS.has(t));
  return new Set(tokens);
}

function scoreIndustry(
  reqIndustry: string,
  candIndustry: string,
  candPreferredIndustry: string
): { score: number; matchedIndustryLabel: string | null; exact: boolean } {
  const reqNorm = String(reqIndustry ?? "").trim().toLowerCase();
  if (!reqNorm) {
    return { score: 0, matchedIndustryLabel: null, exact: false };
  }

  const candidates = [
    String(candIndustry ?? "").trim(),
    String(candPreferredIndustry ?? "").trim(),
  ].filter(Boolean);

  for (const candRaw of candidates) {
    if (candRaw.toLowerCase() === reqNorm) {
      return { score: 15, matchedIndustryLabel: candRaw, exact: true };
    }
  }

  const reqTokens = tokenizeIndustry(reqIndustry);
  if (reqTokens.size === 0) {
    return { score: 0, matchedIndustryLabel: null, exact: false };
  }

  for (const candRaw of candidates) {
    const candTokens = tokenizeIndustry(candRaw);
    for (const token of reqTokens) {
      if (candTokens.has(token)) {
        return { score: 7, matchedIndustryLabel: candRaw, exact: false };
      }
    }
  }

  return { score: 0, matchedIndustryLabel: null, exact: false };
}

function tokenizeTitle(raw: string): string[] {
  const seen = new Set<string>();
  const tokens: string[] = [];

  for (const part of String(raw ?? "")
    .toLowerCase()
    .split(/[^a-z0-9+#]+/)) {
    const clean = part.trim();
    if (!clean || TITLE_STOP_WORDS.has(clean) || seen.has(clean)) continue;
    seen.add(clean);
    tokens.push(clean);
  }

  return tokens;
}

function normalizeLocationToken(raw: string): string {
  const cleaned = String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[.,;:!?]+$/g, "")
    .replace(/\s+/g, " ");
  if (!cleaned) return "";
  return CITY_ALIASES.get(cleaned) ?? cleaned;
}

function extractLocationTokens(raw: string): Set<string> {
  const result = new Set<string>();
  const text = String(raw ?? "").trim();
  if (!text) return result;

  const full = normalizeLocationToken(text);
  if (full) result.add(full);

  for (const seg of text.split(/[,;|/()-]+/)) {
    const normSeg = normalizeLocationToken(seg);
    if (normSeg) result.add(normSeg);
    for (const word of seg.trim().split(/\s+/)) {
      const normWord = normalizeLocationToken(word);
      if (normWord && normWord.length >= 3) {
        result.add(normWord);
      }
    }
  }

  return result;
}

function scoreLocation(
  reqLocation: string,
  reqWorkMode: string,
  candidate: MatchableCandidate
): { score: number; reason: string | null } {
  if (String(reqWorkMode ?? "").trim().toLowerCase() === "remote") {
    return { score: 10, reason: "Remote role" };
  }

  const reqTokens = extractLocationTokens(reqLocation);
  if (reqTokens.size === 0) {
    return { score: 0, reason: null };
  }

  const candCityRaw = String(candidate.current_city ?? "").trim();
  const candStateRaw = String(candidate.current_state ?? "").trim();
  const combinedRaw = String(candidate.current_city_state ?? "").trim();

  const candCityNorm = normalizeLocationToken(candCityRaw);
  const candStateNorm = normalizeLocationToken(candStateRaw);

  // Derive fallback city/state parts when legacy combined string is present
  const combinedParts = combinedRaw
    .split(/[,;|/()-]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const effectiveCityRaw = candCityRaw || combinedParts[0] || "";
  const effectiveCityNorm =
    candCityNorm || normalizeLocationToken(combinedParts[0] ?? "");
  const effectiveStateRaw =
    candStateRaw ||
    (combinedParts.length > 1 ? combinedParts[combinedParts.length - 1] : "");
  const effectiveStateNorm =
    candStateNorm || normalizeLocationToken(effectiveStateRaw);

  if (effectiveCityNorm && reqTokens.has(effectiveCityNorm)) {
    return {
      score: 10,
      reason: `Based in ${effectiveCityRaw}`,
    };
  }

  // Also check if candidate's combined string shares an alias/city token
  for (const tok of extractLocationTokens(combinedRaw)) {
    if (effectiveStateNorm && tok === effectiveStateNorm) continue;
    if (reqTokens.has(tok)) {
      return {
        score: 10,
        reason: `Based in ${effectiveCityRaw || combinedRaw}`,
      };
    }
  }

  if (effectiveStateNorm && reqTokens.has(effectiveStateNorm)) {
    return {
      score: 5,
      reason: `Based in ${effectiveStateRaw}`,
    };
  }

  return { score: 0, reason: null };
}

function parseTimelineDays(raw: string): number | null {
  const cleaned = String(raw ?? "").trim().toLowerCase();
  if (!cleaned) return null;
  const direct = TIMELINE_MAX_DAYS.get(cleaned);
  if (direct !== undefined) return direct;
  const numMatch = /(\d+)\s*days?/.exec(cleaned);
  if (numMatch) return Number(numMatch[1]);
  return null;
}

function parseAvailabilityDays(raw: string): number | null {
  const cleaned = String(raw ?? "").trim().toLowerCase();
  if (!cleaned) return null;
  const direct = AVAILABILITY_DAYS.get(cleaned);
  if (direct !== undefined) return direct;
  const numMatch = /(\d+)\s*days?/.exec(cleaned);
  if (numMatch) return Number(numMatch[1]);
  return null;
}

/**
 * Pure, deterministic rule-based matcher ranking active candidates for a requisition.
 * Returns at most 5 candidates scoring strictly above 40 points.
 */
export function getRecommendedCandidates(
  requisition: MatchableRequisition,
  candidates: ReadonlyArray<MatchableCandidate>
): CandidateRecommendation[] {
  const uniqueMandatorySkills: Array<{ label: string; canonical: string }> = [];
  const seenMandatory = new Set<string>();

  for (const rawSkill of requisition.mandatory_skills ?? []) {
    const label = String(rawSkill ?? "").trim();
    const canonical = normalizeSkill(label);
    if (!label || !canonical || seenMandatory.has(canonical)) continue;
    seenMandatory.add(canonical);
    uniqueMandatorySkills.push({ label, canonical });
  }

  const reqExp = parseExperienceInterval(requisition.experience_range);
  const reqTitleTokens = tokenizeTitle(requisition.job_title);
  const reqTimelineDays = parseTimelineDays(requisition.hiring_timeline);

  const scored: Array<
    CandidateRecommendation & { createdAtMs: number }
  > = [];

  for (const candidate of candidates) {
    const statusLower = String(candidate.status ?? "").trim().toLowerCase();
    if (EXCLUDED_STATUSES.has(statusLower)) continue;

    // 1. Mandatory Skills (45 pts)
    const candSkillSet = new Set<string>();
    for (const rawSkill of candidate.key_skills ?? []) {
      const norm = normalizeSkill(rawSkill);
      if (norm) candSkillSet.add(norm);
    }

    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    for (const reqSkill of uniqueMandatorySkills) {
      if (candSkillSet.has(reqSkill.canonical)) {
        matchedSkills.push(reqSkill.label);
      } else {
        missingSkills.push(reqSkill.label);
      }
    }

    const hasMandatorySkills = uniqueMandatorySkills.length > 0;
    const skillScore = hasMandatorySkills
      ? (matchedSkills.length / uniqueMandatorySkills.length) * 45
      : 0;

    // 2. Experience Fit (15 pts)
    let expScore = 0;
    let expReason: string | null = null;
    const candExp = parseExperienceInterval(candidate.total_experience);
    if (reqExp && candExp) {
      const [reqMin, reqMax] = reqExp;
      const [candMin, candMax] = candExp;
      if (candMin <= reqMax && candMax >= reqMin) {
        expScore = 15;
        expReason = `Experience fits (${candidate.total_experience})`;
      } else if (
        candMin <= reqMax + 1 &&
        candMax >= Math.max(0, reqMin - 1)
      ) {
        expScore = 8;
        expReason = `Near target experience (${candidate.total_experience})`;
      }
    }

    // 3. Industry Alignment (15 pts)
    const industryResult = scoreIndustry(
      requisition.industry,
      candidate.industry,
      candidate.preferred_industry
    );

    // 4. Role / Job Title Overlap (10 pts)
    let titleScore = 0;
    if (reqTitleTokens.length > 0) {
      const candTitleSet = new Set(tokenizeTitle(candidate.current_job_title));
      let overlapCount = 0;
      for (const token of reqTitleTokens) {
        if (candTitleSet.has(token)) overlapCount += 1;
      }
      titleScore = (overlapCount / reqTitleTokens.length) * 10;
    }

    // 5. Location & Work Mode (10 pts)
    const locationResult = scoreLocation(
      requisition.location,
      requisition.work_mode,
      candidate
    );

    // 6. Hiring Timeline / Notice Period Fit (5 pts)
    let timelineScore = 0;
    let timelineReason: string | null = null;
    const candAvailDays = parseAvailabilityDays(candidate.availability);
    if (reqTimelineDays !== null && candAvailDays !== null) {
      if (candAvailDays <= reqTimelineDays) {
        timelineScore = 5;
        timelineReason = "Available within hiring timeline";
      } else if (candAvailDays <= reqTimelineDays + 15) {
        timelineScore = 2;
      }
    }

    const nonSkillSum =
      expScore +
      industryResult.score +
      titleScore +
      locationResult.score +
      timelineScore;

    const rawTotal = hasMandatorySkills
      ? skillScore + nonSkillSum
      : (nonSkillSum / 55) * 100;

    const score = Math.min(100, Math.max(0, Math.round(rawTotal)));
    if (score <= 40) continue;

    // Build 2–4 crisp human-readable explanations ordered by significance
    const reasonEntries: Array<{ weight: number; text: string }> = [];
    if (hasMandatorySkills && matchedSkills.length > 0) {
      reasonEntries.push({
        weight: skillScore,
        text: `Matches ${matchedSkills.length} of ${uniqueMandatorySkills.length} mandatory skill${
          uniqueMandatorySkills.length === 1 ? "" : "s"
        }`,
      });
    }
    if (expReason) {
      reasonEntries.push({ weight: expScore, text: expReason });
    }
    if (industryResult.matchedIndustryLabel) {
      reasonEntries.push({
        weight: industryResult.score,
        text: industryResult.exact
          ? `Industry match: ${requisition.industry}`
          : `Related sector: ${industryResult.matchedIndustryLabel}`,
      });
    }
    if (locationResult.reason) {
      reasonEntries.push({
        weight: locationResult.score,
        text: locationResult.reason,
      });
    }
    if (timelineReason) {
      reasonEntries.push({
        weight: timelineScore,
        text: timelineReason,
      });
    }
    if (titleScore >= 5 && candidate.current_job_title.trim()) {
      reasonEntries.push({
        weight: titleScore,
        text: `Role alignment: ${candidate.current_job_title.trim()}`,
      });
    }

    const reasons = reasonEntries
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 4)
      .map((entry) => entry.text);

    scored.push({
      candidate: {
        id: candidate.id,
        full_name: candidate.full_name,
        current_job_title: candidate.current_job_title,
        total_experience: candidate.total_experience,
        current_city: candidate.current_city,
        current_state: candidate.current_state,
        current_city_state: candidate.current_city_state,
        availability: candidate.availability,
        status: candidate.status,
      },
      score,
      matchedSkills,
      missingSkills,
      reasons,
      createdAtMs: Date.parse(candidate.created_at ?? "") || 0,
    });
  }

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.matchedSkills.length !== a.matchedSkills.length) {
        return b.matchedSkills.length - a.matchedSkills.length;
      }
      return b.createdAtMs - a.createdAtMs;
    })
    .slice(0, 5)
    .map(({ createdAtMs: _createdAtMs, ...rest }) => rest);
}
