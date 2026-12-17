import teacher1 from "../../assets/images/teacher1.png";

export const CONTACT = {
  phoneHref: "tel:0472288800",
};

export const NAV_LINKS = [
  { key: "packages", href: "#packages" },
  { key: "portal", href: "#portal" },
  { key: "process", href: "#process" },
  { key: "instructors", href: "#instructors" },
  { key: "faq", href: "#faq" },
] as const;

export const STAT_KEYS = ["students", "passRate", "vehicles", "experience"] as const;

export const ADVANTAGE_IDS = ["dual-control", "flexible", "portal", "rmv-ready"] as const;

export type PackageId = "basic" | "standard" | "premium";

export interface PackageConfig {
  id: PackageId;
  popular?: boolean;
  hasBadge?: boolean;
}

export const PACKAGE_CONFIGS: PackageConfig[] = [
  { id: "basic" },
  { id: "standard", popular: true, hasBadge: true },
  { id: "premium", hasBadge: true },
];

export interface InstructorConfig {
  key: "prabath" | "nimeshi";
  licenseCode: string;
  image: string;
  imagePosition: string;
}

export const INSTRUCTOR_CONFIGS: InstructorConfig[] = [
  {
    key: "prabath",
    licenseCode: "RMV/DIR/748",
    image: teacher1,
    imagePosition: "object-[center_12%]",
  },
  {
    key: "nimeshi",
    licenseCode: "RMV/DIR/902",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1200&auto=format&fit=crop",
    imagePosition: "object-top",
  },
];

export const MOCK_QUIZ_CORRECT_INDEX = 1;
