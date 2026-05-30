export type IntelligenceType =
  | "architecture-read"
  | "signal-brief"
  | "structural-alert";

export interface IntelligenceImage {
  src: string;
  alt: string;
}

export interface IntelligenceMeta {
  id?: string;
  slug: string;
  type: IntelligenceType;
  title: string;
  publishedAt: string; // ISO 8601
  updatedAt: string;
  excerpt: string;
  readTime: number; // minutes
  image?: IntelligenceImage | null;
  status?: "draft" | "published";
}

export interface IntelligenceFull extends IntelligenceMeta {
  body: string;
  author?: string;
}
