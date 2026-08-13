export type AudienceType =
  | "public"
  | "academic"
  | "faculty"
  | "specialty";

export type AcademicPostType =
  | "lesson"
  | "summary"
  | "exam"
  | "question";

export interface Post {
  id: string;

  author: {
    id: string;
    name: string;
    avatar?: string;
  };

  content: string;

  image?: string;

  images_urls?: string[];

  pdf?: string;

  // =========================
  // Academic Community
  // =========================

  audienceType?: AudienceType;

  academicType?: AcademicPostType | null;

  universityId?: string | null;

  facultyId?: string | null;

  specialtyId?: string | null;

  levelId?: string | null;

  semesterId?: string | null;

  moduleId?: string | null;

  // =========================
  // Engagement
  // =========================

  likes: number;

  likedByMe: boolean;

  comments: number;

  shares: number;

  createdAt: string;

  isOwner: boolean;
}