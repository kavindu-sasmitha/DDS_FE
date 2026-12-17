import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import api from "../service/api";

interface QuestionDraft {
  questionText: string;
  imageUrl: string;
  options: string[];
  correctOptionIndex: number;
}

interface ExamPaperRecord {
  _id: string;
  title: string;
  questions?: unknown[];
}

interface AddExamPaperProps {
  onCountChange?: () => void;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "response" in err) {
    const resp = (err as { response?: { data?: { message?: string } } }).response;
    if (resp?.data?.message) return resp.data.message;
  }
  return fallback;
}

function emptyQuestion(): QuestionDraft {
  return {
    questionText: "",
    imageUrl: "",
    options: ["", "", "", ""],
    correctOptionIndex: 0,
  };
}

export default function AddExamPaper({ onCountChange }: AddExamPaperProps) {
  const { t } = useTranslation();
  const [examTitle, setExamTitle] = useState("");
  const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);
  const [examSuccess, setExamSuccess] = useState("");
  const [examPapers, setExamPapers] = useState<ExamPaperRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState("");

  const fetchExamPapers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/exams/papers?page=1&limit=100");
      setExamPapers(res.data?.data || []);
    } catch (err) {
      console.error("Failed to fetch exam papers:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchExamPapers();
  }, [fetchExamPapers]);

  const handleAddQuestionRow = () => {
    setQuestions((prev) => [...prev, emptyQuestion()]);
  };

  const handleRemoveQuestionRow = (index: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleQuestionTextChange = (index: number, text: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, questionText: text } : q))
    );
  };

  const handleQuestionImageUrlChange = (index: number, url: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, imageUrl: url } : q))
    );
  };

  const handleOptionTextChange = (
    qIndex: number,
    oIndex: number,
    text: string
  ) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const options = [...q.options];
        options[oIndex] = text;
        return { ...q, options };
      })
    );
  };

  const handleCorrectOptionChange = (qIndex: number, val: number) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, correctOptionIndex: val } : q
      )
    );
  };

  const handlePublishExamPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    setExamSuccess("");
    const payload = { title: examTitle, questions };
    try {
      await api.post("/exams/create", payload);
      setExamSuccess(t("admin.addExam.publishSuccess"));
      setExamTitle("");
      setQuestions([emptyQuestion()]);
      await fetchExamPapers();
      onCountChange?.();
    } catch (err) {
      console.error("Failed to create exam paper:", err);
      alert(t("admin.addExam.publishFailed"));
    }
  };

  const handleDeleteExam = async (examId: string) => {
    if (!window.confirm(t("admin.addExam.deleteConfirm"))) return;
    try {
      await api.delete(`/exams/papers/${examId}`);
      setDeleteSuccess(t("admin.addExam.deleteSuccess"));
      await fetchExamPapers();
      onCountChange?.();
      setTimeout(() => setDeleteSuccess(""), 3000);
    } catch (err: unknown) {
      console.error(err);
      alert(getErrorMessage(err, t("admin.addExam.deleteFailed")));
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Builder Card */}
      <div className="xl:col-span-7 bg-white rounded-3xl border border-slate-200/85 p-6 shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                <path d="M14 2v6h6" />
                <path d="M12 18v-6M9 15h6" />
              </svg>
            </div>
            <h2 className="font-display text-base font-bold text-ink">
              {t("admin.addExam.title")}
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-brand-700 border border-emerald-200/80">
            {t("admin.addExam.totalQuestionsBadge", { count: questions.length })}
          </span>
        </div>

        {examSuccess && (
          <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-2xl mb-5 text-xs font-semibold">
            {examSuccess}
          </div>
        )}

        <form onSubmit={handlePublishExamPaper} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.addExam.paperTitle")}
            </label>
            <input
              type="text"
              required
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder={t("admin.addExam.paperTitlePlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink placeholder-slate-400 outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10 transition-all"
            />
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="font-display text-sm font-bold text-ink">
              {t("admin.addExam.stackTitle")}
            </h3>

            {questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="p-5 bg-canvas rounded-2xl border border-slate-200/80 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-forest-900 text-brand-400">
                    {t("admin.addExam.questionBadge", { num: qIdx + 1 })}
                  </span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestionRow(qIdx)}
                      className="text-[11px] font-semibold text-red-600 hover:bg-red-50 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      {t("admin.addExam.removeQuestion")}
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {t("admin.addExam.questionLabel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={q.questionText}
                    onChange={(e) =>
                      handleQuestionTextChange(qIdx, e.target.value)
                    }
                    placeholder={t("admin.addExam.questionPlaceholder")}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-ink placeholder-slate-400 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {t("admin.addExam.imageUrlLabel")}{" "}
                    <span className="text-slate-400 font-normal">
                      {t("admin.addExam.optional")}
                    </span>
                  </label>
                  <input
                    type="url"
                    value={q.imageUrl}
                    onChange={(e) =>
                      handleQuestionImageUrlChange(qIdx, e.target.value)
                    }
                    placeholder={t("admin.addExam.imageUrlPlaceholder")}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-ink placeholder-slate-400 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, oIdx) => {
                    const isCorrect = q.correctOptionIndex === oIdx;
                    return (
                      <div key={oIdx}>
                        <label
                          className={`block text-[11px] font-semibold mb-1 ${
                            isCorrect ? "text-brand-700" : "text-slate-500"
                          }`}
                        >
                          {t("admin.addExam.optionLabel", { num: oIdx + 1 })}
                        </label>
                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={(e) =>
                            handleOptionTextChange(qIdx, oIdx, e.target.value)
                          }
                          placeholder={t("admin.addExam.optionPlaceholder", {
                            num: oIdx + 1,
                          })}
                          className={`w-full px-3.5 py-2 bg-white border rounded-xl text-sm text-ink outline-none transition-all ${
                            isCorrect
                              ? "border-brand-500 ring-2 ring-brand-500/15"
                              : "border-slate-200 focus:border-brand-600"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="sm:w-1/2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {t("admin.addExam.correctLabel")}
                  </label>
                  <select
                    value={q.correctOptionIndex}
                    onChange={(e) =>
                      handleCorrectOptionChange(qIdx, parseInt(e.target.value, 10))
                    }
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-ink outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
                  >
                    <option value={0}>
                      {t("admin.addExam.correctOption", { num: 1 })}
                    </option>
                    <option value={1}>
                      {t("admin.addExam.correctOption", { num: 2 })}
                    </option>
                    <option value={2}>
                      {t("admin.addExam.correctOption", { num: 3 })}
                    </option>
                    <option value={3}>
                      {t("admin.addExam.correctOption", { num: 4 })}
                    </option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddQuestionRow}
              className="px-5 py-3 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-brand-600/40 text-ink hover:text-brand-700 font-semibold text-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              {t("admin.addExam.addQuestion")}
            </button>
            <button
              type="submit"
              className="flex-1 bg-forest-900 hover:bg-brand-700 text-white font-semibold py-3 px-6 rounded-xl text-sm transition-colors shadow-sm cursor-pointer"
            >
              {t("admin.addExam.publishBtn")}
            </button>
          </div>
        </form>
      </div>

      {/* Published Exam Papers List */}
      <div className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/85 overflow-hidden shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-ink">
            {t("admin.addExam.listTitle")}
          </h2>
          <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 tabular-nums">
            {examPapers.length}
          </span>
        </div>

        {deleteSuccess && (
          <div className="mx-6 mt-4 text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs font-semibold">
            {deleteSuccess}
          </div>
        )}

        {loading ? (
          <div className="px-6 py-12 text-center text-xs font-semibold text-slate-500 animate-pulse">
            {t("admin.addExam.loading")}
          </div>
        ) : examPapers.length === 0 ? (
          <div className="px-6 py-14 text-center text-xs font-medium text-slate-400">
            {t("admin.addExam.empty")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-canvas text-slate-500 border-b border-slate-100">
                  <th className="px-6 py-3.5 font-semibold">
                    {t("admin.addExam.colTitle")}
                  </th>
                  <th className="px-6 py-3.5 font-semibold">
                    {t("admin.addExam.colQuestions")}
                  </th>
                  <th className="px-6 py-3.5 font-semibold text-right">
                    {t("admin.addExam.colAction")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {examPapers.map((exam) => (
                  <tr
                    key={exam._id}
                    className="hover:bg-canvas/70 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold text-ink">
                      {exam.title}
                    </td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                        {t("admin.addExam.questionsCount", {
                          count: exam.questions?.length || 0,
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDeleteExam(exam._id)}
                        className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/70 font-semibold text-[11px] transition-colors cursor-pointer"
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
