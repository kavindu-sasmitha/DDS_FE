import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import api from "../service/api";

export default function UploadVideo() {
  const { t } = useTranslation();
  const [videoForm, setVideoForm] = useState({
    title: "",
    description: "",
    videoUrl: "",
    category: "PRACTICAL",
  });
  const [videoSuccess, setVideoSuccess] = useState("");
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState("");

  // Fetch all videos (Updated to match Backend Route: /get-all)
  const fetchVideos = async () => {
    setLoading(true);
    try {
      // Backend එකේ pagination තියෙන නිසා ඔක්කොම වීඩියෝ පෙන්වන්න limit එක 100ක් වගේ වැඩි කරලා යවනවා
      const res = await api.get("/videos/get-all?page=1&limit=100");
      // Backend එකෙන් එන්නේ { message: "...", data: [...] } නිසා res.data.data ලබා ගන්නවා
      setVideos(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch videos:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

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
      fetchVideos(); // ලැයිස්තුව refresh කරනවා
    } catch (err) {
      console.error(err);
      alert(t("admin.uploadVideo.addFailed"));
    }
  };

  // Delete Video (Updated to match Backend Route: /delete/:id)
  const handleDeleteVideo = async (videoId: string) => {
    if (!window.confirm(t("admin.uploadVideo.deleteConfirm"))) return;
    try {
      // Backend එකේ route එක /delete/:id නිසා path එක නිවැරදි කරා
      await api.delete(`/videos/delete/${videoId}`);
      setDeleteSuccess(t("admin.uploadVideo.deleteSuccess"));
      fetchVideos(); // මකපු ගමන් අලුත් ලැයිස්තුව ලෝඩ් කරනවා
      setTimeout(() => setDeleteSuccess(""), 3000);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || t("admin.uploadVideo.deleteFailed"));
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900">
          {t("admin.uploadVideo.title")}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {t("admin.uploadVideo.subtitle")}
        </p>
      </div>

      {/* Upload Form */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
        {videoSuccess && (
          <div className="text-green-700 bg-green-50 border border-green-200 p-3 rounded-xl mb-4 text-xs font-semibold">
            {videoSuccess}
          </div>
        )}
        <form onSubmit={handleAddVideo} className="space-y-4 text-xs">
          <div>
            <label className="block text-gray-600 font-semibold mb-1">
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
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-slate-800 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-gray-600 font-semibold mb-1">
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
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-slate-800 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-gray-600 font-semibold mb-1">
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
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-slate-800 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-gray-600 font-semibold mb-1">
              {t("admin.uploadVideo.category")}
            </label>
            <select
              value={videoForm.category}
              onChange={(e) =>
                setVideoForm({ ...videoForm, category: e.target.value })
              }
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 bg-white focus:ring-2 focus:ring-slate-800 focus:outline-none"
            >
              <option value="PRACTICAL">{t("admin.uploadVideo.categories.PRACTICAL")}</option>
              <option value="THEORY">{t("admin.uploadVideo.categories.THEORY")}</option>
              <option value="ROAD_RULES">{t("admin.uploadVideo.categories.ROAD_RULES")}</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-xl transition text-xs mt-4 shadow-md"
          >
            {t("admin.uploadVideo.publishBtn")}
          </button>
        </form>
      </div>

      {/* Existing Videos List with Delete */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          {t("admin.uploadVideo.listTitle")}
        </h2>
        {deleteSuccess && (
          <div className="text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-xl mb-4 text-xs font-semibold">
            {deleteSuccess}
          </div>
        )}
        {loading ? (
          <div className="text-center py-6 text-xs text-gray-500 animate-pulse">
            {t("admin.uploadVideo.loading")}
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-8 bg-white border border-dashed border-gray-200 rounded-2xl">
            <p className="text-gray-500 text-xs">{t("admin.uploadVideo.empty")}</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="p-3 font-semibold text-gray-600">{t("admin.uploadVideo.colTitle")}</th>
                  <th className="p-3 font-semibold text-gray-600">{t("admin.uploadVideo.colCategory")}</th>
                  <th className="p-3 font-semibold text-gray-600">{t("admin.uploadVideo.colUrl")}</th>
                  <th className="p-3 font-semibold text-gray-600 text-right">{t("admin.uploadVideo.colAction")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {videos.map((video) => (
                  <tr key={video._id} className="hover:bg-gray-50/50">
                    <td className="p-3 font-medium text-gray-800">
                      {video.title}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">
                        {t(`admin.uploadVideo.categories.${video.category}`, { defaultValue: video.category })}
                      </span>
                    </td>
                    <td className="p-3 text-gray-500 truncate max-w-[200px]">
                      <a
                        href={video.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {video.videoUrl}
                      </a>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteVideo(video._id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-lg transition text-[10px]"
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