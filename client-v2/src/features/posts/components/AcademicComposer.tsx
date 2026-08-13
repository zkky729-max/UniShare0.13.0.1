import { useRef, useState } from "react";
import { useFeed } from "../context/FeedContext";
import type { AcademicPostType } from "../types/post";

interface AcademicComposerProps {
  semesterId: string;
}

const postTypes: {
  value: AcademicPostType;
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    value: "lesson",
    label: "درس",
    icon: "📚",
    description: "شارك درسًا أو محاضرة",
  },
  {
    value: "summary",
    label: "ملخص",
    icon: "📝",
    description: "شارك ملخصًا مفيدًا",
  },
  {
    value: "exam",
    label: "امتحان",
    icon: "📄",
    description: "شارك امتحانًا أو نموذجًا",
  },
  {
    value: "question",
    label: "سؤال",
    icon: "❓",
    description: "اطرح سؤالًا على زملائك",
  },
];

export default function AcademicComposer({
  semesterId,
}: AcademicComposerProps) {
  const { createPost } = useFeed();

  const [academicType, setAcademicType] =
    useState<AcademicPostType>("lesson");

  const [content, setContent] = useState("");

  const [images, setImages] = useState<File[]>([]);

  const [pdf, setPdf] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState<string | null>(null);

  const imageInputRef =
    useRef<HTMLInputElement | null>(null);

  const pdfInputRef =
    useRef<HTMLInputElement | null>(null);

  function handleImagesChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files ?? []);

    setImages(files);

    event.target.value = "";
  }

  function handlePdfChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0] ?? null;

    setPdf(file);

    event.target.value = "";
  }

  function removeImage(index: number) {
    setImages((current) =>
      current.filter(
        (_, imageIndex) =>
          imageIndex !== index
      )
    );
  }

  function removePdf() {
    setPdf(null);
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage(null);

    if (!semesterId) {
      setMessage(
        "تعذر تحديد السداسي الحالي."
      );

      return;
    }

    if (!content.trim()) {
      setMessage(
        academicType === "question"
          ? "اكتب سؤالك أولًا."
          : "اكتب محتوى المنشور أولًا."
      );

      return;
    }

    try {
      setLoading(true);

      await createPost({
        content: content.trim(),
        images,
        pdf,

        // المنشور أكاديمي،
        // والسداسي يتم تحديده بواسطة semesterId
        audienceType: "academic",

        academicType,
        semesterId,
      });

      setContent("");
      setImages([]);
      setPdf(null);

      setMessage(
        "تم نشر المحتوى بنجاح 🎉"
      );
    } catch (error) {
      console.error(
        "ACADEMIC POST ERROR:",
        error
      );

      setMessage(
        error instanceof Error
          ? error.message
          : "حدث خطأ أثناء نشر المنشور."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}

      <div className="border-b border-gray-100 bg-gradient-to-r from-indigo-50 via-white to-purple-50 px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-xl shadow-sm">
            ✨
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              شارك شيئًا مفيدًا
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              محتواك سيظهر داخل السياق الأكاديمي للسداسي الحالي.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 p-5 sm:p-6"
      >
        {/* Post Type */}

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">
              ماذا تريد أن تشارك؟
            </h3>

            <span className="text-xs text-gray-400">
              اختر نوع المحتوى
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {postTypes.map((type) => {
              const selected =
                academicType === type.value;

              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() =>
                    setAcademicType(type.value)
                  }
                  className={`
                    group rounded-2xl border p-4 text-right
                    transition-all duration-200
                    ${
                      selected
                        ? "border-indigo-500 bg-indigo-50 shadow-sm ring-1 ring-indigo-500"
                        : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-gray-50"
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`
                        flex h-10 w-10 items-center justify-center
                        rounded-xl text-lg
                        ${
                          selected
                            ? "bg-indigo-600 text-white"
                            : "bg-gray-100"
                        }
                      `}
                    >
                      {type.icon}
                    </div>

                    <div className="min-w-0">
                      <div
                        className={`
                          font-semibold
                          ${
                            selected
                              ? "text-indigo-700"
                              : "text-gray-800"
                          }
                        `}
                      >
                        {type.label}
                      </div>

                      <div className="mt-0.5 text-[11px] text-gray-400">
                        {type.description}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-900">
            {academicType === "question"
              ? "ما سؤالك؟"
              : "ماذا تريد أن تشارك؟"}
          </label>

          <textarea
            value={content}
            onChange={(event) =>
              setContent(event.target.value)
            }
            rows={5}
            placeholder={
              academicType === "lesson"
                ? "اكتب عنوان الدرس أو أهم المعلومات التي تريد مشاركتها..."
                : academicType === "summary"
                ? "شارك ملخصك وأهم النقاط التي يمكن أن تساعد زملاءك..."
                : academicType === "exam"
                ? "اكتب وصفًا للامتحان أو المعلومات المهمة حوله..."
                : "اكتب سؤالك بالتفصيل، ربما يساعدك أحد زملائك..."
            }
            className="
              w-full resize-none rounded-2xl border
              border-gray-200 bg-gray-50 px-4 py-3
              text-sm text-gray-900 outline-none
              transition
              placeholder:text-gray-400
              focus:border-indigo-400
              focus:bg-white
              focus:ring-4
              focus:ring-indigo-100
            "
          />

          <div className="mt-2 flex justify-end">
            <span className="text-xs text-gray-400">
              {content.length} حرف
            </span>
          </div>
        </div>

        {/* Attachments */}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() =>
              imageInputRef.current?.click()
            }
            className="
              inline-flex items-center gap-2 rounded-xl
              border border-gray-200 bg-white px-4 py-2.5
              text-sm font-medium text-gray-700
              transition hover:border-indigo-300
              hover:bg-indigo-50 hover:text-indigo-700
            "
          >
            🖼️
            <span>إضافة صور</span>
          </button>

          <button
            type="button"
            onClick={() =>
              pdfInputRef.current?.click()
            }
            className="
              inline-flex items-center gap-2 rounded-xl
              border border-gray-200 bg-white px-4 py-2.5
              text-sm font-medium text-gray-700
              transition hover:border-indigo-300
              hover:bg-indigo-50 hover:text-indigo-700
            "
          >
            📎
            <span>إرفاق PDF</span>
          </button>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleImagesChange}
          />

          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={handlePdfChange}
          />
        </div>

        {/* Image previews */}

        {images.length > 0 && (
          <div className="rounded-2xl bg-gray-50 p-3">
            <div className="mb-3 text-xs font-semibold text-gray-500">
              الصور المرفقة
            </div>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((image, index) => (
                <div
                  key={`${image.name}-${index}`}
                  className="group relative overflow-hidden rounded-xl border bg-white"
                >
                  <img
                    src={URL.createObjectURL(image)}
                    alt={image.name}
                    className="aspect-square w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      removeImage(index)
                    }
                    className="
                      absolute right-1.5 top-1.5
                      flex h-7 w-7 items-center justify-center
                      rounded-full bg-black/70
                      text-sm text-white
                      transition hover:bg-red-600
                    "
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PDF */}

        {pdf && (
          <div className="flex items-center justify-between rounded-2xl border border-red-100 bg-red-50 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100">
                📄
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-800">
                  {pdf.name}
                </p>

                <p className="text-xs text-gray-500">
                  {(pdf.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={removePdf}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100"
            >
              إزالة
            </button>
          </div>
        )}

        {/* Footer */}

        <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-green-50 text-green-600">
              🔒
            </span>

            <span>
              منشور أكاديمي مرتبط بهذا السداسي
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="
              inline-flex items-center justify-center
              gap-2 rounded-xl bg-indigo-600
              px-6 py-3 text-sm font-semibold
              text-white shadow-sm
              transition
              hover:bg-indigo-700
              hover:shadow-md
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                جارٍ النشر...
              </>
            ) : (
              <>
                نشر المنشور
                <span>🚀</span>
              </>
            )}
          </button>
        </div>

        {/* Message */}

        {message && (
          <div
            className={`
              rounded-xl px-4 py-3 text-sm
              ${
                message.includes("بنجاح")
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }
            `}
          >
            {message}
          </div>
        )}
      </form>
    </section>
  );
}