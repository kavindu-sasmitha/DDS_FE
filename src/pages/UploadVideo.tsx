import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import api from "../service/api";

interface VideoRecord {
  _id: string;
  title: string;
  description?: string;
  videoUrl: string;
  category: string;
}

interface UploadVideoProps {
  onCountChange?: () => void;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "response" in err) {
    const resp = (err as { response?: { data?: { message?: string } } }).response;
    if (resp?.data?.message) return resp.data.message;
  }
  return fallback;
}

function getCategoryStyle(category: string): string {
  switch (category) {
    case "PRACTICAL":
      return "bg-emerald-50 text-brand-700 border-emerald-200";
    case "THEORY":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "ROAD_RULES":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default function UploadVideo({ onCountChange }: UploadVideoProps) {
  const { t } = useTranslation();
  const [videoForm, setVideoForm] = useState({
    title: "",
    description: "",
    videoUrl: "",
    category: "PRACTICAL",
  });
  const [videoSuccess, setVideoSuccess] = useState("");
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState("");

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/videos/get-all?page=1&limit=100");
      setVideos(res.data?.data || []);
    } catch (err) {
      console.error("Failed to fetch videos:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchVideos();
  }, [fetchVideos]);

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setVideoSuccess("");
    try {
      await api.post("/videos/add", videoForm);
      setVideoSuccess(t("admin.uploadVideo.addSuccess"));
      setVideoForm({
        title: "",
        description: "",
        videoUrl: "",
        category: "PRACTICAL",
      });
      await fetchVideos();
      onCountChange?.();
    } catch (err) {
      console.error(err);
      alert(t("admin.uploadVideo.addFailed"));
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!window.confirm(t("admin.uploadVideo.deleteConfirm"))) return;
    try {
      await api.delete(`/videos/delete/${videoId}`);
      setDeleteSuccess(t("admin.uploadVideo.deleteSuccess"));
      await fetchVideos();
      onCountChange?.();
      setTimeout(() => setDeleteSuccess(""), 3000);
    } catch (err: unknown) {
      console.error(err);
      alert(getErrorMessage(err, t("admin.uploadVideo.deleteFailed")));
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Upload Form Card */}
      <div className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/85 p-6 shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-brand-700 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <h2 className="font-display text-base font-bold text-ink">
            {t("admin.uploadVideo.title")}
          </h2>
        </div>

        {videoSuccess && (
          <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-2xl mb-4 text-xs font-semibold">
            {videoSuccess}
          </div>
        )}

        <form onSubmit={handleAddVideo} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.uploadVideo.clipTitle")}
            </label>
            <input
              type="text"
              required
              value={videoForm.title}
              onChange={(e) =>
                setVideoForm({ ...videoForm, title: e.target.value })
              }
              placeholder={t("admin.uploadVideo.clipTitlePlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink placeholder-slate-400 outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.uploadVideo.description")}
            </label>
            <textarea
              rows={3}
              required
              value={videoForm.description}
              onChange={(e) =>
                setVideoForm({ ...videoForm, description: e.target.value })
              }
              placeholder={t("admin.uploadVideo.descriptionPlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink placeholder-slate-400 outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10 transition-all resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.uploadVideo.videoUrl")}
            </label>
            <input
              type="url"
              required
              value={videoForm.videoUrl}
              onChange={(e) =>
                setVideoForm({ ...videoForm, videoUrl: e.target.value })
              }
              placeholder={t("admin.uploadVideo.videoUrlPlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink placeholder-slate-400 outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.uploadVideo.category")}
            </label>
            <select
              value={videoForm.category}
              onChange={(e) =>
                setVideoForm({ ...videoForm, category: e.target.value })
              }
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10 transition-all"
            >
              <option value="PRACTICAL">
                {t("admin.uploadVideo.categories.PRACTICAL")}
              </option>
              <option value="THEORY">
                {t("admin.uploadVideo.categories.THEORY")}
              </option>
              <option value="ROAD_RULES">
                {t("admin.uploadVideo.categories.ROAD_RULES")}
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-forest-900 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm cursor-pointer mt-2"
          >
            {t("admin.uploadVideo.publishBtn")}
          </button>
        </form>
      </div>

      {/* Uploaded Videos Table Card */}
      <div className="xl:col-span-7 bg-white rounded-3xl border border-slate-200/85 overflow-hidden shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-ink">
            {t("admin.uploadVideo.listTitle")}
          </h2>
          <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 tabular-nums">
            {videos.length}
          </span>
        </div>

        {deleteSuccess && (
          <div className="mx-6 mt-4 text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs font-semibold">
            {deleteSuccess}
          </div>
        )}

        {loading ? (
          <div className="px-6 py-12 text-center text-xs font-semibold text-slate-500 animate-pulse">
            {t("admin.uploadVideo.loading")}
          </div>
        ) : videos.length === 0 ? (
          <div className="px-6 py-14 text-center text-xs font-medium text-slate-400">
            {t("admin.uploadVideo.empty")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-canvas text-slate-500 border-b border-slate-100">
                  <th className="px-6 py-3.5 font-semibold">
                    {t("admin.uploadVideo.colTitle")}
                  </th>
                  <th className="px-6 py-3.5 font-semibold">
                    {t("admin.uploadVideo.colCategory")}
                  </th>
                  <th className="px-6 py-3.5 font-semibold">
                    {t("admin.uploadVideo.colUrl")}
                  </th>
                  <th className="px-6 py-3.5 font-semibold text-right">
                    {t("admin.uploadVideo.colAction")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {videos.map((video) => (
                  <tr
                    key={video._id}
                    className="hover:bg-canvas/70 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-ink max-w-[220px] truncate">
                      {video.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryStyle(
                          video.category
                        )}`}
                      >
                        {t(`admin.uploadVideo.categories.${video.category}`, {
                          defaultValue: video.category,
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-[180px] truncate">
                      <a
                        href={video.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-700 hover:underline font-medium"
                      >
                        {video.videoUrl}
                      </a>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDeleteVideo(video._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/70 font-semibold text-[11px] transition-colors cursor-pointer"
                      >
                        {t("common.delete")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
