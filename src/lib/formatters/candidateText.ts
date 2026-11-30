export const INDIAN_STATES_AND_UTS = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

const INDIAN_STATE_LOOKUP = new Map<string, string>(
  INDIAN_STATES_AND_UTS.map((state) => [state.toLowerCase(), state])
);

const TITLE_CASE_LOWER_JOINERS = new Set(["and", "of", "the", "in", "on", "at"]);

const JOB_TITLE_ACRONYMS = new Set([
  "AI",
  "ML",
  "UI",
  "UX",
  "IT",
  "HR",
  "QA",
  "SAP",
  "SEO",
  "AWS",
  "SQL",
  "BPO",
  "CA",
  "MBA",
  "CEO",
  "CTO",
  "VP",
  "LLM",
  "RAG",
  "API",
]);

const CANONICAL_SKILLS: Record<string, string> = {
  sql: "SQL",
  aws: "AWS",
  gcp: "GCP",
  html: "HTML",
  css: "CSS",
  api: "API",
  rest: "REST",
  graphql: "GraphQL",
  llm: "LLM",
  llms: "LLMs",
  rag: "RAG",
  ui: "UI",
  ux: "UX",
  "ui/ux": "UI/UX",
  "node.js": "Node.js",
  nodejs: "Node.js",
  "next.js": "Next.js",
  nextjs: "Next.js",
  "react.js": "React.js",
  reactjs: "React.js",
  typescript: "TypeScript",
  javascript: "JavaScript",
  postgresql: "PostgreSQL",
  postgres: "PostgreSQL",
  mongodb: "MongoDB",
  fastapi: "FastAPI",
  "power bi": "Power BI",
  "ms excel": "MS Excel",
  "ci/cd": "CI/CD",
  ml: "ML",
  ai: "AI",
  nlp: "NLP",
  hr: "HR",
  hris: "HRIS",
  sap: "SAP",
  kpi: "KPI",
  kpis: "KPIs",
  okr: "OKR",
  okrs: "OKRs",
  seo: "SEO",
  sem: "SEM",
  crm: "CRM",
  erp: "ERP",
  qa: "QA",
  bi: "BI",
  etl: "ETL",
  b2b: "B2B",
  b2c: "B2C",
  "c++": "C++",
  "c#": "C#",
};

function collapseSpaces(raw: string): string {
  return String(raw ?? "").trim().replace(/\s+/g, " ");
}

function titleCaseSegment(segment: string, isFirst: boolean): string {
  const lower = segment.toLowerCase();
  if (!isFirst && TITLE_CASE_LOWER_JOINERS.has(lower)) {
    return lower;
  }
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/**
 * Trims extra whitespace and converts plain names/locations to clean Title Case.
 */
export function normalizeTitleCase(raw: string): string {
  const cleaned = collapseSpaces(raw);
  if (!cleaned) return "";

  return cleaned
    .split(" ")
    .map((word, index) =>
      word
        .split("-")
        .map((part, partIdx) => titleCaseSegment(part, index === 0 && partIdx === 0))
        .join("-")
    )
    .join(" ");
}

/**
 * Normalizes an Indian State/UT or foreign Country/Region, preserving exact
 * official Indian state casing if matched.
 */
export function normalizeStateOrCountry(raw: string): string {
  const cleaned = collapseSpaces(raw);
  if (!cleaned) return "";
  const exactIndian = INDIAN_STATE_LOOKUP.get(cleaned.toLowerCase());
  if (exactIndian) return exactIndian;
  return normalizeTitleCase(cleaned);
}

/**
 * Smart Title Case for job titles that preserves common uppercase acronyms.
 */
export function normalizeJobTitle(raw: string): string {
  const cleaned = collapseSpaces(raw);
  if (!cleaned) return "";

  return cleaned
    .split(" ")
    .map((word, wordIdx) =>
      word
        .split("/")
        .map((slashPart, slashIdx) =>
          slashPart
            .split("-")
            .map((part, dashIdx) => {
              const upper = part.toUpperCase();
              if (JOB_TITLE_ACRONYMS.has(upper)) {
                return upper;
              }
              return titleCaseSegment(
                part,
                wordIdx === 0 && slashIdx === 0 && dashIdx === 0
              );
            })
            .join("-")
        )
        .join("/")
    )
    .join(" ");
}

/**
 * Normalizes a single skill tag, preserving canonical tech casings and Title
 * Casing regular words.
 */
export function normalizeSkillLabel(raw: string): string {
  const cleaned = collapseSpaces(raw);
  if (!cleaned) return "";

  const lower = cleaned.toLowerCase();
  if (Object.hasOwn(CANONICAL_SKILLS, lower)) {
    return CANONICAL_SKILLS[lower];
  }

  return cleaned
    .split(" ")
    .map((word) => {
      const wLower = word.toLowerCase();
      if (Object.hasOwn(CANONICAL_SKILLS, wLower)) {
        return CANONICAL_SKILLS[wLower];
      }
      return wLower.charAt(0).toUpperCase() + wLower.slice(1);
    })
    .join(" ");
}

export function normalizeEmail(raw: string): string {
  return String(raw ?? "").trim().toLowerCase();
}
