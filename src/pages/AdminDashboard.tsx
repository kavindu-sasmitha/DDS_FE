import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import api from "../service/api";
import UploadVideo from "./UploadVideo";
import AddExamPaper from "./AddExamPaper";
import LanguageSwitcher from "../components/LanguageSwitcher";

export default function AdminDashboard() {
  const { t } = useTranslation();
  const [adminTab, setAdminTab] = useState<
    "students" | "addVideo" | "addExam" | "trainingStudents"
  >("students");

  // Search States (for students)
  const [searchQuery, setSearchQuery] = useState("");
  const [studentData, setStudentData] = useState<any>(null);
  const [searchError, setSearchError] = useState("");

  // Course Fee & Custom Payment States
  const [initTotalFee, setInitTotalFee] = useState<number>(0);
  const [customPayAmount, setCustomPayAmount] = useState<number>(0);
  const [paymentSuccess, setPaymentSuccess] = useState("");
  const [newExamDate, setNewExamDate] = useState("");
  const [examDateSuccess, setExamDateSuccess] = useState("");

  // Account Approval State
  const [approveSuccess, setApproveSuccess] = useState("");
  const [loadingApprove, setLoadingApprove] = useState(false);

  // Training Students State
  const [trainingStudents, setTrainingStudents] = useState<any[]>([]);
  const [loadingTraining, setLoadingTraining] = useState(false);

  const handleStudentSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchError("");
    setStudentData(null);
    setPaymentSuccess("");
    setExamDateSuccess("");
    setApproveSuccess("");

    try {
      const res = await api.get(
        `/admin/search-student?query=${searchQuery.trim()}`
      );
      setStudentData(res.data.data);
    } catch (err: any) {
      setSearchError(
        err.response?.data?.message || t("admin.students.notFound")
      );
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setStudentData(null);
    setSearchError("");
    setPaymentSuccess("");
    setExamDateSuccess("");
    setApproveSuccess("");
    setInitTotalFee(0);
    setCustomPayAmount(0);
    setNewExamDate("");
  };

  const handleApproveStudent = async () => {
    if (!studentData || !studentData.userId?._id) return;
    setLoadingApprove(true);
    setApproveSuccess("");

    try {
      await api.post(`/admin/approve/${studentData.userId._id}`, {});
      setApproveSuccess(t("admin.students.approveSuccess"));
      setStudentData((prev: any) => ({
        ...prev,
        userId: { ...prev.userId, approved: true },
      }));
    } catch (err) {
      alert(t("admin.students.approveFailed"));
    } finally {
      setLoadingApprove(false);
    }
  };

  const handleSetCourseFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentData || initTotalFee <= 0) return;
    setPaymentSuccess("");

    try {
      const res = await api.post(`/admin/set-course-fee`, {
        studentId: studentData._id || studentData.studentId,
        totalFee: initTotalFee,
      });
      setPaymentSuccess(t("admin.students.feeSetSuccess"));
      setStudentData((prev: any) => ({
        ...prev,
        totalFee: res.data.data.totalFee,
        remainingBalance: res.data.data.remainingBalance,
        paymentHistory: res.data.data.paymentHistory,
        paymentStatus: res.data.data.paymentStatus,
      }));
    } catch (err: any) {
      alert(
        err.response?.data?.message || t("admin.students.feeSetFailed")
      );
    }
  };

  const handleUpdatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentData || customPayAmount <= 0) return;
    setPaymentSuccess("");

    try {
      const res = await api.post(`/admin/collect-payment`, {
        studentId: studentData._id || studentData.studentId,
        amountPaid: customPayAmount,
      });

      setPaymentSuccess(
        t("admin.students.paymentAdded", { amount: customPayAmount.toLocaleString() })
      );
      setStudentData((prev: any) => ({
        ...prev,
        totalFee: res.data.data.totalFee,
        remainingBalance: res.data.data.remainingBalance,
        paymentHistory: res.data.data.paymentHistory,
        paymentStatus: res.data.data.paymentStatus,
        paidInstallments: res.data.data.paidInstallments,
      }));
      setCustomPayAmount(0);
    } catch (err: any) {
      alert(
        err.response?.data?.message || t("admin.students.paymentFailed")
      );
    }
  };

  const handleUpdateExamDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentData || !newExamDate) return;
    setExamDateSuccess("");

    try {
      const res = await api.post(`/admin/update-exam-date`, {
        studentId: studentData._id,
        examDateStr: newExamDate,
      });

      setExamDateSuccess(t("admin.students.examDateSuccess"));
      setStudentData((prev: any) => ({
        ...prev,
        examDate: res.data.data.examDate,
        practicalStartDate: res.data.data.practicalStartDate,
      }));
      setNewExamDate("");
      fetchTrainingStudents();
    } catch (err) {
      alert(t("admin.students.examDateFailed"));
    }
  };

  const fetchTrainingStudents = () => {
    setLoadingTraining(true);
    api
      .get("/admin/training-eligible")
      .then((res) => setTrainingStudents(res.data.data || []))
      .catch((err) => console.error("Error fetching training students:", err))
      .finally(() => setLoadingTraining(false));
  };

  useEffect(() => {
    fetchTrainingStudents();
  }, []);

  useEffect(() => {
    if (adminTab === "trainingStudents") {
      fetchTrainingStudents();
    }
  }, [adminTab]);

  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("refreshToken");
    window.location.href = "/login";
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Admin Sidebar */}
      <div className="w-64 bg-slate-900 text-white flex flex-col justify-between p-6 shadow-xl">
        <div>
          <div className="flex items-center space-x-2 mb-6 justify-center">
            <span className="text-2xl">👑</span>
            <h2 className="text-xl font-bold tracking-wider text-slate-100">
              {t("admin.panelTitle")}
            </h2>
          </div>
          <div className="flex justify-center mb-6">
            <LanguageSwitcher variant="dark" />
          </div>
          <nav className="space-y-2">
            <button
              onClick={() => setAdminTab("students")}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                adminTab === "students"
                  ? "bg-slate-800 text-amber-400 font-semibold shadow-lg"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span>🧑‍🎓</span> <span>{t("admin.tabs.students")}</span>
            </button>
            <button
              onClick={() => setAdminTab("trainingStudents")}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                adminTab === "trainingStudents"
                  ? "bg-slate-800 text-amber-400 font-semibold shadow-lg"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span>🚗</span> <span>{t("admin.tabs.trainingStudents")}</span>
              {trainingStudents.length > 0 && (
                <span className="ml-auto bg-red-500 text-white font-bold text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                  {trainingStudents.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setAdminTab("addVideo")}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                adminTab === "addVideo"
                  ? "bg-slate-800 text-amber-400 font-semibold shadow-lg"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span>📹</span> <span>{t("admin.tabs.addVideo")}</span>
            </button>
            <button
              onClick={() => setAdminTab("addExam")}
              className={`w-full flex items-center space-x-3 py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                adminTab === "addExam"
                  ? "bg-slate-800 text-amber-400 font-semibold shadow-lg"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span>📝</span> <span>{t("admin.tabs.addExam")}</span>
            </button>
          </nav>
        </div>
        <button
          onClick={handleLogout}
          className="w-full bg-red-600 hover:bg-red-700 py-3 rounded-xl text-center text-sm font-semibold transition shadow-md"
        >
          {t("common.logout")}
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-y-auto p-8">
        {/* ── 🧑‍🎓 MANAGE STUDENTS TAB ── */}
        {adminTab === "students" && (
          <div>
            <div className="mb-6">
              <h1 className="text-3xl font-extrabold text-gray-900">
                {t("admin.students.title")}
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                {t("admin.students.subtitle")}
              </p>
            </div>

            {/* Search Input Group */}
            <form
              onSubmit={handleStudentSearch}
              className="flex space-x-3 max-w-xl mb-8"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("admin.students.searchPlaceholder")}
                className="flex-1 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-800 text-xs bg-white shadow-sm"
              />
              <button
                type="submit"
                className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-3 rounded-xl text-xs font-semibold transition shadow-md"
              >
                {t("common.search")}
              </button>
              {(studentData || searchQuery || searchError) && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 px-4 py-3 rounded-xl text-xs font-semibold transition shadow-sm border border-gray-200 flex items-center gap-1.5"
                >
                  <span>✕</span> {t("common.clear")}
                </button>
              )}
            </form>

            {searchError && (
              <div className="text-red-600 text-xs font-semibold bg-red-50 border border-red-200 p-3 rounded-xl mb-4 inline-block">
                {searchError}
              </div>
            )}

            {/* Main Student Console Wrapper */}
            {studentData && (
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
                {/* Left Column: Student Profile Details */}
                <div className="xl:col-span-2 space-y-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-center border-b pb-3 mb-5">
                      <h3 className="text-sm font-bold text-gray-800 flex items-center space-x-2">
                        <span>📋</span>{" "}
                        <span>
                          {t("admin.students.profileDetails", {
                            id: studentData.studentId || t("admin.students.noId"),
                          })}
                        </span>
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                          studentData.userId?.approved
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {studentData.userId?.approved
                          ? t("admin.students.approvedAccess")
                          : t("admin.students.pendingVerification")}
                      </span>
                    </div>

                    {approveSuccess && (
                      <div className="text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-xl mb-4 text-xs font-semibold">
                        {approveSuccess}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                      <div>
                        <p className="text-gray-400 font-medium">
                          {t("admin.students.fullName")}
                        </p>
                        <p className="text-gray-800 font-bold text-sm mt-0.5">
                          {studentData.userId?.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 font-medium">
                          {t("admin.students.email")}
                        </p>
                        <p className="text-gray-800 font-bold text-sm mt-0.5">
                          {studentData.userId?.email}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 font-medium">{t("admin.students.nic")}</p>
                        <p className="text-gray-800 font-bold text-sm mt-0.5">
                          {studentData.nicNumber}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 font-medium">
                          {t("admin.students.phone")}
                        </p>
                        <p className="text-gray-800 font-bold text-sm mt-0.5">
                          {studentData.userId?.phoneNumber}
                        </p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-gray-400 font-medium">
                          {t("admin.students.address")}
                        </p>
                        <p className="text-gray-800 font-bold text-sm mt-0.5">
                          {studentData.address}
                        </p>
                      </div>

                      <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl">
                        <p className="text-indigo-600 font-bold">
                          {t("admin.students.totalFee")}
                        </p>
                        <p className="text-slate-800 font-black text-base mt-0.5">
                          {studentData.totalFee
                            ? `Rs. ${studentData.totalFee.toLocaleString()}.00`
                            : t("admin.students.notConfigured")}
                        </p>
                      </div>

                      <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl">
                        <p className="text-rose-600 font-bold">
                          {t("admin.students.remainingBalance")}
                        </p>
                        <p className="text-rose-700 font-black text-base mt-0.5">
                          Rs.{" "}
                          {studentData.remainingBalance !== undefined
                            ? studentData.remainingBalance.toLocaleString()
                            : (studentData.totalFee || 0).toLocaleString()}
                          .00
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400 font-medium">
                          {t("admin.students.examDate")}
                        </p>
                        <p className="text-orange-600 font-black text-sm mt-0.5">
                          {studentData.examDate
                            ? new Date(
                                studentData.examDate
                              ).toLocaleDateString()
                            : t("admin.students.notScheduled")}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Payment History */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-center border-b pb-3 mb-4">
                      <h3 className="text-sm font-bold text-gray-800 flex items-center space-x-2">
                        <span>💰</span>{" "}
                        <span>{t("admin.students.ledgerTitle")}</span>
                      </h3>
                      <div className="flex items-center space-x-2 text-xs font-bold">
                        <span className="text-gray-400 font-normal">
                          {t("admin.students.status")}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded ${
                            studentData.paymentStatus === "COMPLETED"
                              ? "bg-green-100 text-green-800"
                              : studentData.paymentStatus === "PARTIAL"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {t(`admin.paymentStatuses.${studentData.paymentStatus || "PENDING"}`, {
                            defaultValue: studentData.paymentStatus || "PENDING",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="overflow-x-auto text-xs">
                      {studentData.paymentHistory &&
                      studentData.paymentHistory.length > 0 ? (
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-gray-100 text-gray-400">
                              <th className="pb-2 font-semibold">
                                {t("admin.students.receiptCol")}
                              </th>
                              <th className="pb-2 font-semibold">
                                {t("admin.students.amountCol")}
                              </th>
                              <th className="pb-2 font-semibold">
                                {t("admin.students.dateCol")}
                              </th>
                              <th className="pb-2 font-semibold text-right">
                                {t("admin.students.statusCol")}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50 text-gray-700 font-medium">
                            {studentData.paymentHistory.map(
                              (pay: any, idx: number) => (
                                <tr key={idx} className="hover:bg-gray-50/50">
                                  <td className="py-2.5 text-gray-900 font-bold">
                                    {t("admin.students.paymentTxn", { num: pay.installmentNumber })}
                                  </td>
                                  <td className="py-2.5 text-emerald-600 font-black font-mono">
                                    Rs. {pay.amount.toLocaleString()}.00
                                  </td>
                                  <td className="py-2.5 text-gray-500">
                                    {pay.paidDate
                                      ? new Date(pay.paidDate).toLocaleString()
                                      : "-"}
                                  </td>
                                  <td className="py-2.5 text-right">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-green-50 text-green-700 border border-green-200">
                                      {t(`admin.paymentStatuses.${pay.status}`, {
                                        defaultValue: pay.status,
                                      })}
                                    </span>
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      ) : (
                        <div className="text-center text-gray-400 py-4 font-semibold">
                          {t("admin.students.noPayments")}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Operations Panel */}
                <div className="space-y-6">
                  {/* Access Verification */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 text-slate-800">
                      <span>🔐</span> {t("admin.students.authTitle")}
                    </h4>
                    <p className="text-gray-500 text-[11px] mb-3 leading-relaxed">
                      {t("admin.students.authDesc")}
                    </p>
                    <button
                      type="button"
                      disabled={studentData.userId?.approved || loadingApprove}
                      onClick={handleApproveStudent}
                      className={`w-full font-bold py-2.5 rounded-xl transition text-xs shadow-sm flex items-center justify-center gap-1.5 ${
                        studentData.userId?.approved
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-not-allowed"
                          : "bg-slate-800 hover:bg-slate-900 text-white"
                      }`}
                    >
                      {loadingApprove
                        ? t("admin.students.processingApproval")
                        : studentData.userId?.approved
                        ? t("admin.students.accountApproved")
                        : t("admin.students.approveNow")}
                    </button>
                  </div>

                  {/* STEP 1: Assign Course Fee */}
                  {(!studentData.totalFee || studentData.totalFee === 0) && (
                    <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-5">
                      <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <span>🏷️</span> {t("admin.students.step1Title")}
                      </h4>
                      <p className="text-gray-600 text-[11px] mb-3 leading-relaxed">
                        {t("admin.students.step1Desc")}
                      </p>
                      <form
                        onSubmit={handleSetCourseFee}
                        className="space-y-3 text-xs"
                      >
                        <input
                          type="number"
                          required
                          value={initTotalFee || ""}
                          onChange={(e) =>
                            setInitTotalFee(parseInt(e.target.value))
                          }
                          placeholder={t("admin.students.feePlaceholder")}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                        />
                        <button
                          type="submit"
                          className="w-full bg-amber-500 hover:bg-amber-600 text-white font-extrabold py-2 rounded-xl text-[11px] transition shadow-sm"
                        >
                          {t("admin.students.setTotalFee")}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Operation A: Capture Custom Payment */}
                  {studentData.totalFee > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 text-slate-800">
                        <span>💳</span> {t("admin.students.collectTitle")}
                      </h4>
                      {paymentSuccess && (
                        <div className="text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-xl mb-3 text-[11px] font-semibold">
                          {paymentSuccess}
                        </div>
                      )}

                      {studentData.remainingBalance <= 0 ? (
                        <div className="text-center p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-xs font-bold">
                          🎉 {t("admin.students.fullyPaid")}
                        </div>
                      ) : (
                        <form
                          onSubmit={handleUpdatePayment}
                          className="space-y-3 text-xs"
                        >
                          <div>
                            <label className="block text-gray-500 mb-1 font-medium">
                              {t("admin.students.enterPaidAmount")}
                            </label>
                            <input
                              type="number"
                              required
                              value={customPayAmount || ""}
                              onChange={(e) =>
                                setCustomPayAmount(parseInt(e.target.value))
                              }
                              placeholder={t("admin.students.maxPlaceholder", {
                                amount: studentData.remainingBalance,
                              })}
                              max={studentData.remainingBalance}
                              className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-slate-800"
                            />
                          </div>
                          <button
                            type="submit"
                            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-xl transition text-[11px] shadow-sm"
                          >
                            {t("admin.students.submitCash")}
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                  {/* Operation B: Set Theory Exam Date */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 text-slate-800">
                      <span>🎯</span> {t("admin.students.scheduleTitle")}
                    </h4>
                    {examDateSuccess && (
                      <div className="text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-xl mb-3 text-[11px] font-semibold">
                        {examDateSuccess}
                      </div>
                    )}

                    <form
                      onSubmit={handleUpdateExamDate}
                      className="space-y-3 text-xs"
                    >
                      <input
                        type="date"
                        required
                        value={newExamDate}
                        onChange={(e) => setNewExamDate(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-slate-800 bg-white"
                      />
                      <button
                        type="submit"
                        className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-xl transition text-[11px] shadow-sm"
                      >
                        {t("admin.students.updateSchedule")}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── 🚗 TRAINING TRAINEES TAB ── */}
        {adminTab === "trainingStudents" && (
          <div>
            <div className="mb-6">
              <h1 className="text-3xl font-extrabold text-gray-900">
                {t("admin.training.title")}
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                {t("admin.training.subtitle")}
              </p>
            </div>

            {loadingTraining ? (
              <div className="text-center py-10 text-xs font-semibold text-gray-500 animate-pulse">
                {t("admin.training.loading")}
              </div>
            ) : trainingStudents.length > 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 bg-slate-900 text-white">
                        <th className="p-4 font-semibold">{t("admin.training.colId")}</th>
                        <th className="p-4 font-semibold">{t("admin.training.colName")}</th>
                        <th className="p-4 font-semibold">{t("admin.training.colNic")}</th>
                        <th className="p-4 font-semibold">{t("admin.training.colPhone")}</th>
                        <th className="p-4 font-semibold">{t("admin.training.colExamDate")}</th>
                        <th className="p-4 font-semibold">
                          {t("admin.training.colPracticalDate")}
                        </th>
                        <th className="p-4 font-semibold text-center">
                          {t("admin.training.colStatus")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-gray-700 font-medium">
                      {trainingStudents.map((student: any) => (
                        <tr
                          key={student._id}
                          className="hover:bg-gray-50/50 transition"
                        >
                          <td className="p-4 font-bold text-slate-900">
                            {student.studentId || t("common.na")}
                          </td>
                          <td className="p-4 text-gray-900 font-bold">
                            {student.userId?.name || t("admin.training.deletedUser")}
                          </td>
                          <td className="p-4 font-mono">{student.nicNumber}</td>
                          <td className="p-4">
                            {student.userId?.phoneNumber || t("common.na")}
                          </td>
                          <td className="p-4 text-gray-500">
                            {student.examDate
                              ? new Date(student.examDate).toLocaleDateString()
                              : t("common.na")}
                          </td>
                          <td className="p-4 text-emerald-600 font-bold">
                            {student.practicalStartDate
                              ? new Date(
                                  student.practicalStartDate
                                ).toLocaleDateString()
                              : t("common.na")}
                          </td>
                          <td className="p-4 text-center">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                                student.paymentStatus === "COMPLETED"
                                  ? "bg-green-100 text-green-800"
                                  : student.paymentStatus === "PARTIAL"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {t(`admin.paymentStatuses.${student.paymentStatus || "PENDING"}`, {
                                defaultValue: student.paymentStatus || "PENDING",
                              })}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-white border border-dashed border-gray-200 rounded-2xl">
                <span className="text-3xl">📭</span>
                <p className="text-gray-500 font-bold text-xs mt-2">
                  {t("admin.training.emptyTitle")}
                </p>
                <p className="text-gray-400 text-[11px] mt-0.5">
                  {t("admin.training.emptyDesc")}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── 📹 UPLOAD VIDEO TAB ── */}
        {adminTab === "addVideo" && <UploadVideo />}

        {/* ── 📝 ADD EXAM PAPER TAB ── */}
        {adminTab === "addExam" && <AddExamPaper />}
      </div>
    </div>
  );
}