import { supabase } from "../../../lib/supabaseClient";

import type { Post } from "../types/post";
import type { FeedFilter } from "../types/feed";

interface GetPostsOptions {
  semesterId?: string;
  universityId?: string;
  limit?: number;
}

interface ProfileRow {
  user_id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
}

interface LikeRow {
  post_id: string;
  user_id: string;
}

interface CommentRow {
  post_id: string;
}

export async function getPosts(
  filter: FeedFilter = "all",
  options?: GetPostsOptions
): Promise<Post[]> {
  // =====================================================
  // Current User
  // =====================================================

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // =====================================================
  // Current Profile
  // =====================================================

  let currentProfile: {
    faculty_id: string | null;
    specialty_id: string | null;
    level_id: string | null;
    module_id: string | null;
  } | null = null;

  if (user) {
    const {
      data: profile,
      error: profileError,
    } = await supabase
      .from("profiles")
      .select(`
        faculty_id,
        specialty_id,
        level_id,
        module_id
      `)
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error(
        "GET POSTS PROFILE ERROR:",
        profileError
      );
    }

    currentProfile = profile ?? null;
  }

  // =====================================================
  // Base Query
  // =====================================================

  let query = supabase
    .from("posts")
    .select("*")
    .order("created_at", {
      ascending: false,
    });

  // =====================================================
  // Semester Filter
  // =====================================================

  if (options?.semesterId) {
    query = query.eq(
      "semester_id",
      options.semesterId
    );
  }

  // =====================================================
  // University Filter
  // =====================================================

  if (options?.universityId) {
    query = query.eq(
      "university_id",
      options.universityId
    );
  }

  // =====================================================
  // Limit
  // =====================================================

  if (
    options?.limit &&
    options.limit > 0
  ) {
    query = query.limit(
      options.limit
    );
  }

  // =====================================================
  // Fetch Posts
  // =====================================================

  const {
    data: rawPosts,
    error,
  } = await query;

  if (error) {
    console.error(
      "GET POSTS ERROR:",
      error
    );

    throw error;
  }

  if (
    !rawPosts ||
    rawPosts.length === 0
  ) {
    return [];
  }

  // =====================================================
  // Feed Filters
  // =====================================================

  let posts = rawPosts;

  // =====================================================
  // Faculty Feed
  // =====================================================

  if (filter === "faculty") {
    posts = rawPosts.filter(
      (post) =>
        post.audience_type ===
          "public" ||
        (
          post.audience_type ===
            "faculty" &&
          post.faculty_id ===
            currentProfile?.faculty_id
        )
    );
  }

  // =====================================================
  // Specialty Feed
  // =====================================================

  if (filter === "specialty") {
    posts = rawPosts.filter(
      (post) =>
        // Public
        post.audience_type ===
          "public" ||

        // Faculty
        (
          post.audience_type ===
            "faculty" &&
          post.faculty_id ===
            currentProfile?.faculty_id
        ) ||

        // Specialty
        (
          post.audience_type ===
            "specialty" &&
          post.specialty_id ===
            currentProfile?.specialty_id
        )
    );
  }

  // =====================================================
  // No Posts After Filtering
  // =====================================================

  if (posts.length === 0) {
    return [];
  }

  // =====================================================
  // IDs
  // =====================================================

  const userIds = [
    ...new Set(
      posts.map(
        (post) => post.user_id
      )
    ),
  ];

  const postIds = posts.map(
    (post) => post.id
  );

  // =====================================================
  // Profiles
  // =====================================================

  let profiles: ProfileRow[] = [];

  if (userIds.length > 0) {
    const {
      data,
      error: profilesError,
    } = await supabase
      .from("profiles")
      .select(
        "user_id,full_name,username,avatar_url"
      )
      .in(
        "user_id",
        userIds
      );

    if (profilesError) {
      console.error(
        "GET POST PROFILES ERROR:",
        profilesError
      );
    }

    profiles = data ?? [];
  }

  // =====================================================
  // Likes
  // =====================================================

  let likes: LikeRow[] = [];

  if (postIds.length > 0) {
    const {
      data,
      error: likesError,
    } = await supabase
      .from("likes")
      .select(
        "post_id,user_id"
      )
      .in(
        "post_id",
        postIds
      );

    if (likesError) {
      console.error(
        "GET POST LIKES ERROR:",
        likesError
      );
    }

    likes = data ?? [];
  }

  // =====================================================
  // Comments
  // =====================================================

  let comments: CommentRow[] = [];

  if (postIds.length > 0) {
    const {
      data,
      error: commentsError,
    } = await supabase
      .from("comments")
      .select(
        "post_id"
      )
      .in(
        "post_id",
        postIds
      );

    if (commentsError) {
      console.error(
        "GET POST COMMENTS ERROR:",
        commentsError
      );
    }

    comments = data ?? [];
  }

  // =====================================================
  // Profiles Map
  // =====================================================

  const profilesMap =
    new Map<string, ProfileRow>();

  profiles.forEach(
    (profile) => {
      profilesMap.set(
        profile.user_id,
        profile
      );
    }
  );

  // =====================================================
  // Likes Count
  // =====================================================

  const likesCount =
    new Map<string, number>();

  likes.forEach(
    (like) => {
      likesCount.set(
        like.post_id,
        (
          likesCount.get(
            like.post_id
          ) ?? 0
        ) + 1
      );
    }
  );

  // =====================================================
  // Comments Count
  // =====================================================

  const commentsCount =
    new Map<string, number>();

  comments.forEach(
    (comment) => {
      commentsCount.set(
        comment.post_id,
        (
          commentsCount.get(
            comment.post_id
          ) ?? 0
        ) + 1
      );
    }
  );

  // =====================================================
  // Convert Database Posts → App Posts
  // =====================================================

  return posts.map(
    (post): Post => {
      const profile =
        profilesMap.get(
          post.user_id
        );

      return {
        // =================================================
        // Basic
        // =================================================

        id: post.id,

        content:
          post.content ?? "",

        // =================================================
        // Author
        // =================================================

        author: {
          id: post.user_id,

          name:
            profile?.full_name ??
            profile?.username ??
            "مستخدم",

          avatar:
            profile?.avatar_url ??
            undefined,
        },

        // =================================================
        // Media
        // =================================================

        image:
          post.image_url ??
          undefined,

        images_urls:
          post.images_urls ??
          [],

        pdf:
          post.pdf_url ??
          undefined,

        // =================================================
        // Academic Context
        // =================================================

        audienceType:
          post.audience_type ??
          "public",

        academicType:
          post.academic_type ??
          null,

        universityId:
          post.university_id ??
          null,

        facultyId:
          post.faculty_id ??
          null,

        specialtyId:
          post.specialty_id ??
          null,

        levelId:
          post.level_id ??
          null,

        semesterId:
          post.semester_id ??
          null,

        moduleId:
          post.module_id ??
          null,

        // =================================================
        // Engagement
        // =================================================

        likes:
          likesCount.get(
            post.id
          ) ?? 0,

        likedByMe:
          user
            ? likes.some(
                (like) =>
                  like.post_id ===
                    post.id &&
                  like.user_id ===
                    user.id
              )
            : false,

        comments:
          commentsCount.get(
            post.id
          ) ?? 0,

        shares: 0,

        // =================================================
        // Owner
        // =================================================

        isOwner:
          user?.id ===
          post.user_id,

        // =================================================
        // Date
        // =================================================

        createdAt:
          new Date(
            post.created_at
          ).toLocaleString(
            "ar-DZ"
          ),
      };
    }
  );
}