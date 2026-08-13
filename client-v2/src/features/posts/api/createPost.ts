import { supabase } from "../../../lib/supabaseClient";

import type {
  AudienceType,
  AcademicPostType,
} from "../types/post";

interface CreatePostData {
  content: string;

  images?: File[];

  pdf?: File | null;

  audienceType: AudienceType;

  academicType?: AcademicPostType | null;

  semesterId?: string | null;
}

export async function createPost({
  content,
  images = [],
  pdf = null,
  audienceType,
  academicType = null,
  semesterId = null,
}: CreatePostData) {
  // =====================================================
  // Validation
  // =====================================================

  const cleanContent = content.trim();

  if (!cleanContent) {
    throw new Error("محتوى المنشور مطلوب.");
  }

  // المنشورات الأكاديمية يجب أن ترتبط بسداسي
  if (
    audienceType === "academic" &&
    !semesterId
  ) {
    throw new Error(
      "معرف السداسي مطلوب لهذا المنشور."
    );
  }

  // =====================================================
  // Current User
  // =====================================================

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error(
      "AUTH ERROR:",
      userError
    );

    throw userError;
  }

  if (!user) {
    throw new Error(
      "يجب تسجيل الدخول أولًا."
    );
  }

  // =====================================================
  // Current Profile
  // =====================================================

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
    .single();

  if (profileError) {
    console.error(
      "PROFILE ERROR:",
      profileError
    );

    throw profileError;
  }

  // =====================================================
  // Upload Images
  // =====================================================

  const imageUrls: string[] = [];

  for (const image of images) {
    const safeName =
      image.name
        .replace(/\s+/g, "-")
        .replace(/[^a-zA-Z0-9._-]/g, "");

    const imageName =
      `${user.id}/${Date.now()}-${safeName}`;

    const {
      error: uploadError,
    } = await supabase.storage
      .from("posts")
      .upload(
        imageName,
        image,
        {
          upsert: false,
        }
      );

    if (uploadError) {
      console.error(
        "IMAGE UPLOAD ERROR:",
        uploadError
      );

      throw uploadError;
    }

    const {
      data: publicUrlData,
    } = supabase.storage
      .from("posts")
      .getPublicUrl(
        imageName
      );

    imageUrls.push(
      publicUrlData.publicUrl
    );
  }

  // =====================================================
  // Upload PDF
  // =====================================================

  let pdfUrl: string | null = null;

  let pdfName: string | null = null;

  if (pdf) {
    const safePdfName =
      pdf.name
        .replace(/\s+/g, "-")
        .replace(/[^a-zA-Z0-9._-]/g, "");

    const storagePdfName =
      `${user.id}/${Date.now()}-${safePdfName}`;

    const {
      error: pdfUploadError,
    } = await supabase.storage
      .from("posts")
      .upload(
        storagePdfName,
        pdf,
        {
          upsert: false,
        }
      );

    if (pdfUploadError) {
      console.error(
        "PDF UPLOAD ERROR:",
        pdfUploadError
      );

      throw pdfUploadError;
    }

    const {
      data: publicPdfData,
    } = supabase.storage
      .from("posts")
      .getPublicUrl(
        storagePdfName
      );

    pdfUrl =
      publicPdfData.publicUrl;

    pdfName = pdf.name;
  }

  // =====================================================
  // Academic Context
  // =====================================================

  // audience_type في قاعدة البيانات الحالية:
  //
  // public
  // academic
  //
  // لذلك لا نستخدم:
  // faculty / specialty / level / semester / module
  // كقيم لـ audience_type.

  const isAcademic =
    audienceType === "academic";

  // =====================================================
  // Insert Post
  // =====================================================

  const { data, error } =
    await supabase
      .from("posts")
      .insert({
        user_id: user.id,

        content: cleanContent,

        images_urls: imageUrls,

        pdf_url: pdfUrl,

        pdf_name: pdfName,

        audience_type:
          audienceType,

        academic_type:
          academicType,

        // السياق الأكاديمي الحالي
        faculty_id:
          isAcademic
            ? profile?.faculty_id ?? null
            : null,

        specialty_id:
          isAcademic
            ? profile?.specialty_id ?? null
            : null,

        level_id:
          isAcademic
            ? profile?.level_id ?? null
            : null,

        semester_id:
          isAcademic
            ? semesterId
            : null,

        module_id:
          null,
      })
      .select("*")
      .single();

  if (error) {
    console.error(
      "CREATE POST ERROR:",
      error
    );

    throw error;
  }

  console.log(
    "ACADEMIC POST CREATED:",
    data
  );

  return data;
}