// =====================================================
// Post Audience
// =====================================================

export type AudienceType =
  | "public"
  | "academic"
  | "faculty"
  | "specialty";

// =====================================================
// Academic Post Type
// =====================================================

export type AcademicPostType =
  | "lesson"
  | "summary"
  | "exam"
  | "question";

// =====================================================
// Create Post Input
// =====================================================

export interface CreatePostInput {
  content: string;

  image?: File | null;

  pdf?: File | null;

  // Required when creating a post
  audienceType: AudienceType;

  academicType?: AcademicPostType | null;

  universityId?: string | null;

  facultyId?: string | null;

  specialtyId?: string | null;

  levelId?: string | null;

  semesterId?: string | null;

  moduleId?: string | null;
}

// =====================================================
// Post
// =====================================================

export interface Post {
  id: string;

  author: {
    id: string;
    name: string;
    avatar?: string;
    role?: string;
  };

  content: string;

  image?: string;

  images_urls?: string[];

  pdf?: string;

  // ===================================================
  // Academic Community
  // ===================================================

  audienceType?: AudienceType;

  academicType?: AcademicPostType | null;

  universityId?: string | null;

  facultyId?: string | null;

  specialtyId?: string | null;

  levelId?: string | null;

  semesterId?: string | null;

  moduleId?: string | null;

  // ===================================================
  // Engagement
  // ===================================================

  likes: number;

  likedByMe: boolean;

  comments: number;

  shares: number;

  createdAt: string;

  isOwner: boolean;
}