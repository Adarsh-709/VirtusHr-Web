export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface IndustryItem {
  id: string;
  name: string;
  iconName:
    | "technology"
    | "healthcare"
    | "manufacturing"
    | "finance"
    | "education"
    | "logistics"
    | "hospitality";
}

export const SITE_INFO = {
  name: "VirtusHR",
  fullName: "Virtus HR Solutions",
  tagline: "Strength in People",
  email: "info@virtushrsolutions.com",
  phoneDisplay: "+91 99039 86126",
  phoneHref: "+919903986126",
  whatsappNumber: "919903986126",
};

export const NAV_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/about" },
  { label: "Jobs", href: "/#jobs" },
  { label: "HR Consulting", href: "/hr-consulting" },
  { label: "HR Services", href: "/hr-services" },
  { label: "Industries", href: "/industries" },
  { label: "Resources", href: "/resources" },
  { label: "Contact", href: "/contact" },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "hr-consulting",
    title: "HR Consulting",
    description:
      "Strategic advisory and execution across the full HR spectrum — organizational design, performance systems, policy frameworks, compensation restructuring, ESOP design, and HR transformation.",
  },
  {
    id: "recruitment-staffing",
    title: "Recruitment & Staffing",
    description:
      "Find the right talent faster with structured sourcing, screening, and RPO solutions built to connect leading employers with dependable professionals across India.",
  },
  {
    id: "hire-from-india",
    title: "Hire from India",
    description:
      "Access India's skilled workforce for your operations. We handle ethical candidate sourcing, transparent terms, and compliant onboarding from start to finish.",
  },
];

export const INDUSTRIES: IndustryItem[] = [
  { id: "technology", name: "Technology", iconName: "technology" },
  { id: "healthcare", name: "Healthcare", iconName: "healthcare" },
  { id: "manufacturing", name: "Manufacturing", iconName: "manufacturing" },
  { id: "finance", name: "Finance", iconName: "finance" },
  { id: "education", name: "Education", iconName: "education" },
  { id: "logistics", name: "Logistics", iconName: "logistics" },
  { id: "hospitality", name: "Hospitality", iconName: "hospitality" },
];
