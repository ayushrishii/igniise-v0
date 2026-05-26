export type IntelligenceType =
  | "architecture-read"
  | "signal-brief"
  | "structural-alert";

export interface IntelligenceImage {
  src: string;
  alt: string;
}

export interface IntelligenceMeta {
  slug: string;
  type: IntelligenceType;
  title: string;
  publishedAt: string; // ISO 8601
  updatedAt: string;
  excerpt: string;
  readTime: number; // minutes
  image?: IntelligenceImage;
}
