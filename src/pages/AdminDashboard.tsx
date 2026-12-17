import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../service/api";
import { useAuth } from "../hooks/useAuth";
import UploadVideo from "./UploadVideo";
import AddExamPaper from "./AddExamPaper";
import AdminRegisterStudent, {
  type RegisteredStudentPayload,
} from "./AdminRegisterStudent";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { BrandMark, CloseIcon, MenuIcon } from "../components/landing/Icons";

interface PaymentEntry {
  installmentNumber?: number;
  amount: number;
  paidDate?: string;
  status: string;
}

interface StudentUser {
  _id?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
  approved?: boolean;
}

interface StudentRecord {
  _id: string;
  studentId?: string;
  nicNumber?: string;
  address?: string;
  totalFee?: number;
  remainingBalance?: number;
  paymentStatus?: string;
  paymentHistory?: PaymentEntry[];
  paidInstallments?: number;
  examDate?: string;
  practicalStartDate?: string;
  userId?: StudentUser;
}

type AdminTab = "students" | "registerStudent" | "trainingStudents" | "addVideo" | "addExam";

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "response" in err) {
    const resp = (err as { response?: { data?: { message?: string } } }).response;
    if (resp?.data?.message) return resp.data.message;
  }
  return fallback;
}

function getInitials(name?: string): string {
  if (!name) return "S";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function getPaymentBadgeClasses(status?: string): string {
  switch (status) {
    case "COMPLETED":
    case "PAID":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "PARTIAL":
      return "bg-sky-50 text-sky-700 border-sky-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export default function AdminDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  const [adminTab, setAdminTab] = useState<AdminTab>("students");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Overview KPI stats
  const [videoCount, setVideoCount] = useState<number | null>(null);
  const [examCount, setExamCount] = useState<number | null>(null);

  // Search States (for students)
  const [searchQuery, setSearchQuery] = useState("");
  const [studentData, setStudentData] = useState<StudentRecord | null>(null);
  const [searchError, setSearchError] = useState("");
  const [searching, setSearching] = useState(false);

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
  const [trainingStudents, setTrainingStudents] = useState<StudentRecord[]>([]);
  const [loadingTraining, setLoadingTraining] = useState(false);
  const [traineeFilter, setTraineeFilter] = useState("");

  // All Students Directory State (split into Pending & Approved)
  const [pendingStudents, setPendingStudents] = useState<StudentRecord[]>([]);
  const [approvedStudents, setApprovedStudents] = useState<StudentRecord[]>([]);
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [directoryError, setDirectoryError] = useState("");
  const [approvingUserId, setApprovingUserId] = useState<string | null>(null);

  const fetchOverviewCounts = useCallback(() => {
    api
      .get("/videos/get-all?page=1&limit=1")
      .then((res) => {
        const count =
          typeof res.data?.totalDataCount === "number"
            ? res.data.totalDataCount
            : (res.data?.data?.length ?? 0);
        setVideoCount(count);
      })
      .catch(() => setVideoCount(null));

    api
      .get("/exams/papers?page=1&limit=1")
      .then((res) => {
        const count =
          typeof res.data?.totalDataCount === "number"
            ? res.data.totalDataCount
            : (res.data?.data?.length ?? 0);
        setExamCount(count);
      })
      .catch(() => setExamCount(null));
  }, []);

  const fetchTrainingStudents = useCallback(() => {
    setLoadingTraining(true);
    api
      .get("/admin/training-eligible")
      .then((res) => setTrainingStudents(res.data?.data || []))
      .catch((err) => console.error("Error fetching training students:", err))
      .finally(() => setLoadingTraining(false));
  }, []);

  const fetchStudentsDirectory = useCallback(() => {
    setLoadingDirectory(true);
    setDirectoryError("");
    api
      .get("/admin/students")
      .then((res) => {
        const data = res.data?.data;
        setApprovedStudents(data?.approved || []);
        setPendingStudents(data?.pending || []);
      })
      .catch((err: unknown) => {
        console.error("Error fetching students directory:", err);
        setDirectoryError(
          getErrorMessage(err, t("admin.students.directory.loadFailed"))
        );
      })
      .finally(() => setLoadingDirectory(false));
  }, [t]);

  useEffect(() => {
    fetchTrainingStudents();
    fetchOverviewCounts();
    fetchStudentsDirectory();
  }, [fetchTrainingStudents, fetchOverviewCounts, fetchStudentsDirectory]);

  useEffect(() => {
    if (adminTab === "trainingStudents") {
      fetchTrainingStudents();
    } else if (adminTab === "students") {
      fetchOverviewCounts();
      fetchStudentsDirectory();
    }
  }, [adminTab, fetchTrainingStudents, fetchOverviewCounts, fetchStudentsDirectory]);

  const executeStudentSearch = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearching(true);
    setSearchError("");
    setStudentData(null);
    setPaymentSuccess("");
    setExamDateSuccess("");
    setApproveSuccess("");

    try {
      const res = await api.get(
        `/admin/search-student?query=${encodeURIComponent(trimmed)}`
      );
      setStudentData(res.data.data);
    } catch (err: unknown) {
      setSearchError(getErrorMessage(err, t("admin.students.notFound")));
    } finally {
      setSearching(false);
    }
  };

  const handleStudentSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeStudentSearch(searchQuery);
  };

  const handleInspectTrainee = (student: StudentRecord) => {
    const targetQuery = student.studentId || student.nicNumber || "";
    if (!targetQuery) return;
    setSearchQuery(targetQuery);
    setAdminTab("students");
    void executeStudentSearch(targetQuery);
  };

  const handleOpenRegisteredStudent = (student: RegisteredStudentPayload) => {
    setStudentData(student);
    setSearchQuery(student.studentId || student.nicNumber || "");
    setSearchError("");
    setAdminTab("students");
    fetchStudentsDirectory();
  };

  const handleQuickApprove = async (student: StudentRecord) => {
    const uid = student.userId?._id;
    if (!uid) return;
    setApprovingUserId(uid);
    try {
      await api.post(`/admin/approve/${uid}`, {});
      setPendingStudents((prev) => prev.filter((s) => s.userId?._id !== uid));
      setApprovedStudents((prev) => [
        {
          ...student,
          userId: { ...student.userId, approved: true },
        },
        ...prev,
      ]);
      if (studentData?.userId?._id === uid) {
        setStudentData((prev) =>
          prev ? { ...prev, userId: { ...prev.userId, approved: true } } : prev
        );
      }
    } catch {
      alert(t("admin.students.approveFailed"));
    } finally {
      setApprovingUserId(null);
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
      setStudentData((prev) =>
        prev ? { ...prev, userId: { ...prev.userId, approved: true } } : prev
      );
      fetchStudentsDirectory();
    } catch {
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
      setStudentData((prev) =>
        prev
          ? {
              ...prev,
              totalFee: res.data.data.totalFee,
              remainingBalance: res.data.data.remainingBalance,
              paymentHistory: res.data.data.paymentHistory,
              paymentStatus: res.data.data.paymentStatus,
            }
          : prev
      );
      setInitTotalFee(0);
      fetchStudentsDirectory();
    } catch (err: unknown) {
      alert(getErrorMessage(err, t("admin.students.feeSetFailed")));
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
        t("admin.students.paymentAdded", {
          amount: customPayAmount.toLocaleString(),
        })
      );
      setStudentData((prev) =>
        prev
          ? {
              ...prev,
              totalFee: res.data.data.totalFee,
              remainingBalance: res.data.data.remainingBalance,
              paymentHistory: res.data.data.paymentHistory,
              paymentStatus: res.data.data.paymentStatus,
              paidInstallments: res.data.data.paidInstallments,
            }
          : prev
      );
      setCustomPayAmount(0);
      fetchStudentsDirectory();
    } catch (err: unknown) {
      alert(getErrorMessage(err, t("admin.students.paymentFailed")));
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
      setStudentData((prev) =>
        prev
          ? {
              ...prev,
              examDate: res.data.data.examDate,
              practicalStartDate: res.data.data.practicalStartDate,
            }
          : prev
      );
      setNewExamDate("");
      fetchTrainingStudents();
      fetchStudentsDirectory();
    } catch {
      alert(t("admin.students.examDateFailed"));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ACCESS_TOKEN");
    localStorage.removeItem("REFRESH_TOKEN");
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
    navigate("/login", { replace: true });
  };

  const filteredTrainees = trainingStudents.filter((student) => {
    const q = traineeFilter.trim().toLowerCase();
    if (!q) return true;
    return [
      student.studentId,
      student.userId?.name,
      student.nicNumber,
      student.userId?.phoneNumber,
    ].some((field) => field?.toLowerCase().includes(q));
  });

  const matchesDirectoryQuery = (student: StudentRecord): boolean => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [
      student.studentId,
      student.userId?.name,
      student.userId?.email,
      student.nicNumber,
      student.userId?.phoneNumber,
    ].some((field) => field?.toLowerCase().includes(q));
  };

  const visiblePendingStudents = pendingStudents.filter(matchesDirectoryQuery);
  const visibleApprovedStudents = approvedStudents.filter(matchesDirectoryQuery);

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: "students",
      label: t("admin.tabs.students"),
      icon: (
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      id: "registerStudent",
      label: t("admin.tabs.registerStudent"),
      icon: (
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" y1="8" x2="19" y2="14" />
          <line x1="22" y1="11" x2="16" y2="11" />
        </svg>
      ),
    },
    {
      id: "trainingStudents",
      label: t("admin.tabs.trainingStudents"),
      badge: trainingStudents.length > 0 ? trainingStudents.length : undefined,
      icon: (
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 17h2v-5l-2.4-5.4A2 2 0 0 0 16.8 5H7.2a2 2 0 0 0-1.8 1.6L3 12v5h2" />
          <path d="M5 17h14" />
          <circle cx="7.5" cy="17" r="2" />
          <circle cx="16.5" cy="17" r="2" />
        </svg>
      ),
    },
    {
      id: "addVideo",
      label: t("admin.tabs.addVideo"),
      icon: (
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="5" width="15" height="14" rx="2" />
          <path d="m17 10 5-3v10l-5-3Z" />
        </svg>
      ),
    },
    {
      id: "addExam",
      label: t("admin.tabs.addExam"),
      icon: (
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="m9 15 2 2 4-4" />
        </svg>
      ),
    },
  ];

  const totalFee = studentData?.totalFee || 0;
  const remainingBalance =
    studentData?.remainingBalance !== undefined
      ? studentData.remainingBalance
      : totalFee;
  const amountPaid = Math.max(0, totalFee - remainingBalance);
  const paidPercent =
    totalFee > 0 ? Math.min(100, Math.round((amountPaid / totalFee) * 100)) : 0;

  const currentTabTitle =
    adminTab === "students"
      ? t("admin.students.title")
      : adminTab === "registerStudent"
      ? t("admin.register.title")
      : adminTab === "trainingStudents"
      ? t("admin.training.title")
      : adminTab === "addVideo"
      ? t("admin.uploadVideo.title")
      : t("admin.addExam.title");

  const currentTabSubtitle =
    adminTab === "students"
      ? t("admin.students.subtitle")
      : adminTab === "registerStudent"
      ? t("admin.register.subtitle")
      : adminTab === "trainingStudents"
      ? t("admin.training.subtitle")
      : adminTab === "addVideo"
      ? t("admin.uploadVideo.subtitle")
      : t("admin.addExam.subtitle");

  const selectTab = (tab: AdminTab) => {
    setAdminTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-canvas text-ink font-sans">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-forest-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── SIDEBAR ── */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[272px] shrink-0 bg-forest-950 text-white border-r border-white/10 flex flex-col justify-between transition-transform duration-300 ease-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 flex flex-col flex-1 min-h-0">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-1 pb-6 border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-brand-500/20 border border-brand-400/35 text-brand-400 flex items-center justify-center shrink-0">
                <BrandMark className="w-5 h-5" />
              </div>
              <div className="leading-none min-w-0">
                <div className="font-display text-lg font-extrabold tracking-tight text-white truncate">
                  {t("common.brandName")}
                </div>
                <div className="text-[10px] font-semibold tracking-[0.16em] uppercase text-brand-400 mt-1 truncate">
                  {t("admin.panelTitle")}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label={t("common.close")}
              className="lg:hidden w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="mt-6 space-y-1.5 flex-1 overflow-y-auto">
            {navItems.map((item) => {
              const active = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-brand-500/18 text-brand-400 border border-brand-400/30 shadow-xs"
                      : "text-white/70 border border-transparent hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  <span className={active ? "text-brand-400" : "text-white/50"}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`ml-auto px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 ${
                        active
                          ? "bg-brand-400 text-forest-950"
                          : "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom User & Actions */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <button
              type="button"
              onClick={() => navigate("/home")}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-white/65 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              <span className="truncate">{t("admin.viewSite")}</span>
            </button>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.05] border border-white/10">
              <div className="w-9 h-9 rounded-xl bg-brand-400/20 border border-brand-400/30 text-brand-400 font-display font-bold text-xs flex items-center justify-center shrink-0">
                {getInitials(user?.name || "Admin")}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">
                  {user?.name || t("admin.defaultAdminName")}
                </div>
                <div className="text-[11px] text-white/50 truncate">
                  {t("admin.adminRole")}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-400/20 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              {t("common.logout")}
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN WORKSPACE ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-lg border-b border-slate-200/80 px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t("admin.toggleSidebar")}
              className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 bg-white text-ink flex items-center justify-center shrink-0 cursor-pointer"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                <span>{t("admin.breadcrumb")}</span>
                <span>/</span>
                <span className="text-brand-700 font-semibold truncate">
                  {navItems.find((n) => n.id === adminTab)?.label}
                </span>
              </div>
              <h1 className="font-display text-base sm:text-lg font-bold text-ink tracking-tight truncate">
                {currentTabTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <LanguageSwitcher variant="light" />
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 p-5 sm:p-8 max-w-[1400px] w-full mx-auto space-y-6">
          {/* Page Intro Description */}
          <p className="text-sm text-slate-500 max-w-3xl -mt-1">
            {currentTabSubtitle}
          </p>

          {/* Overview KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => selectTab("trainingStudents")}
              className={`text-left p-5 rounded-2xl bg-white border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                adminTab === "trainingStudents"
                  ? "border-brand-600/40 ring-2 ring-brand-600/10 shadow-sm"
                  : "border-slate-200/85 hover:border-brand-600/35 hover:shadow-md hover:shadow-forest-900/5"
              }`}
            >
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  {t("admin.kpi.eligibleTrainees")}
                </div>
                <div className="font-display text-3xl font-extrabold text-forest-900 mt-1.5 tabular-nums">
                  {trainingStudents.length}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {t("admin.kpi.eligibleHint")}
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-brand-700 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 17h2v-5l-2.4-5.4A2 2 0 0 0 16.8 5H7.2a2 2 0 0 0-1.8 1.6L3 12v5h2" />
                  <path d="M5 17h14" />
                  <circle cx="7.5" cy="17" r="2" />
                  <circle cx="16.5" cy="17" r="2" />
                </svg>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectTab("addVideo")}
              className={`text-left p-5 rounded-2xl bg-white border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                adminTab === "addVideo"
                  ? "border-brand-600/40 ring-2 ring-brand-600/10 shadow-sm"
                  : "border-slate-200/85 hover:border-brand-600/35 hover:shadow-md hover:shadow-forest-900/5"
              }`}
            >
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  {t("admin.kpi.videosCount")}
                </div>
                <div className="font-display text-3xl font-extrabold text-forest-900 mt-1.5 tabular-nums">
                  {videoCount === null ? "—" : videoCount}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {t("admin.kpi.videosHint")}
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-700 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="5" width="15" height="14" rx="2" />
                  <path d="m17 10 5-3v10l-5-3Z" />
                </svg>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectTab("addExam")}
              className={`text-left p-5 rounded-2xl bg-white border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                adminTab === "addExam"
                  ? "border-brand-600/40 ring-2 ring-brand-600/10 shadow-sm"
                  : "border-slate-200/85 hover:border-brand-600/35 hover:shadow-md hover:shadow-forest-900/5"
              }`}
            >
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  {t("admin.kpi.examsCount")}
                </div>
                <div className="font-display text-3xl font-extrabold text-forest-900 mt-1.5 tabular-nums">
                  {examCount === null ? "—" : examCount}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {t("admin.kpi.examsHint")}
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                  <path d="M14 2v6h6" />
                  <path d="m9 15 2 2 4-4" />
                </svg>
              </div>
            </button>
          </div>

          {/* ── MANAGE STUDENTS TAB ── */}
          {adminTab === "students" && (
            <div className="space-y-6">
              {/* Elevated Search Console */}
              <div className="bg-white rounded-3xl border border-slate-200/85 p-5 sm:p-6 shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
                <form
                  onSubmit={handleStudentSearch}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <div className="relative flex-1">
                    <svg
                      className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t("admin.students.searchPlaceholder")}
                      className="w-full pl-11 pr-4 py-3.5 bg-canvas border border-slate-200 rounded-2xl text-sm text-ink placeholder-slate-400 outline-none focus:bg-white focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10 transition-all"
                    />
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="submit"
                      disabled={searching}
                      className="flex-1 sm:flex-none px-7 py-3.5 rounded-2xl bg-forest-900 hover:bg-brand-700 text-white text-sm font-semibold transition-all shadow-sm cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      {searching ? "..." : t("common.search")}
                    </button>
                    {(studentData || searchQuery || searchError) && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="px-4 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
                      >
                        <CloseIcon className="w-4 h-4" />
                        {t("common.clear")}
                      </button>
                    )}
                  </div>
                </form>
                <p className="text-xs text-slate-400 mt-3 px-1">
                  {t("admin.students.searchHint")}
                </p>

                {searchError && (
                  <div className="mt-4 flex items-center gap-2.5 text-red-700 text-xs font-semibold bg-red-50 border border-red-200 px-4 py-3 rounded-2xl">
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {searchError}
                  </div>
                )}
              </div>

              {/* Dual Student Directory Tables (Pending & Approved) */}
              {!studentData && !searching && (
                <div className="space-y-6">
                  {/* Action Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        {t("admin.students.directory.pendingTitle")}:{" "}
                        <span className="font-mono font-bold tabular-nums">
                          {pendingStudents.length}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-brand-700 border border-emerald-200 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                        {t("admin.students.directory.approvedTitle")}:{" "}
                        <span className="font-mono font-bold tabular-nums">
                          {approvedStudents.length}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={fetchStudentsDirectory}
                        disabled={loadingDirectory}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                          <path d="M3 3v5h5" />
                          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                          <path d="M16 16h5v5" />
                        </svg>
                        {t("admin.students.directory.refresh")}
                      </button>
                      <button
                        type="button"
                        onClick={() => selectTab("registerStudent")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        + {t("admin.register.quickCta")}
                      </button>
                    </div>
                  </div>

                  {directoryError && (
                    <div className="flex flex-wrap items-center justify-between gap-3 text-red-700 text-xs font-semibold bg-red-50 border border-red-200 px-5 py-4 rounded-2xl">
                      <span>{directoryError}</span>
                      <button
                        type="button"
                        onClick={fetchStudentsDirectory}
                        className="px-3 py-1.5 rounded-lg bg-white border border-red-200 hover:bg-red-100 text-red-700 font-semibold cursor-pointer"
                      >
                        {t("admin.students.directory.retry")}
                      </button>
                    </div>
                  )}

                  {/* TABLE 1: Pending Approval Students */}
                  <div className="bg-white rounded-3xl border border-amber-200/85 overflow-hidden shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
                    <div className="px-6 py-4 bg-amber-50/60 border-b border-amber-200/60 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-sm sm:text-base font-bold text-ink flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          {t("admin.students.directory.pendingTitle")}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {t("admin.students.directory.pendingSubtitle")}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 tabular-nums">
                        {visiblePendingStudents.length}
                      </span>
                    </div>

                    {loadingDirectory ? (
                      <div className="px-6 py-10 text-center text-xs font-semibold text-slate-500 animate-pulse">
                        {t("admin.students.directory.loading")}
                      </div>
                    ) : visiblePendingStudents.length === 0 ? (
                      <div className="px-6 py-10 text-center text-xs font-medium text-slate-400">
                        {searchQuery.trim() && pendingStudents.length > 0
                          ? t("admin.students.directory.emptyFilter")
                          : t("admin.students.directory.emptyPending")}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-canvas text-slate-500 border-b border-slate-100">
                              <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                                {t("admin.students.directory.colId")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                                {t("admin.students.directory.colStudent")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                                {t("admin.students.directory.colNic")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                                {t("admin.students.directory.colPhone")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold text-center whitespace-nowrap">
                                {t("admin.students.directory.colPayment")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold text-right whitespace-nowrap">
                                {t("admin.students.directory.colAction")}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {visiblePendingStudents.map((student) => {
                              const uid = student.userId?._id || "";
                              const isApproving = approvingUserId === uid;
                              return (
                                <tr
                                  key={student._id}
                                  className="hover:bg-amber-50/30 transition-colors"
                                >
                                  <td className="px-6 py-3.5 font-mono font-semibold text-forest-900 whitespace-nowrap">
                                    {student.studentId || t("common.na")}
                                  </td>
                                  <td className="px-6 py-3.5">
                                    <div className="font-semibold text-ink whitespace-nowrap">
                                      {student.userId?.name || t("common.na")}
                                    </div>
                                    <div className="text-[11px] text-slate-400 truncate max-w-[220px]">
                                      {student.userId?.email || ""}
                                    </div>
                                  </td>
                                  <td className="px-6 py-3.5 font-mono text-slate-600 whitespace-nowrap">
                                    {student.nicNumber || t("common.na")}
                                  </td>
                                  <td className="px-6 py-3.5 font-mono text-slate-600 whitespace-nowrap">
                                    {student.userId?.phoneNumber || t("common.na")}
                                  </td>
                                  <td className="px-6 py-3.5 text-center whitespace-nowrap">
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getPaymentBadgeClasses(
                                        student.paymentStatus
                                      )}`}
                                    >
                                      {t(
                                        `admin.paymentStatuses.${student.paymentStatus || "PENDING"}`,
                                        { defaultValue: student.paymentStatus || "PENDING" }
                                      )}
                                    </span>
                                  </td>
                                  <td className="px-6 py-3.5 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center gap-2">
                                      <button
                                        type="button"
                                        disabled={isApproving || !uid}
                                        onClick={() => handleQuickApprove(student)}
                                        className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                                      >
                                        {isApproving
                                          ? t("admin.students.directory.approvingBtn")
                                          : t("admin.students.directory.approveBtn")}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleInspectTrainee(student)}
                                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                                      >
                                        {t("admin.students.directory.manageBtn")}
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* TABLE 2: Approved Students */}
                  <div className="bg-white rounded-3xl border border-slate-200/85 overflow-hidden shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
                    <div className="px-6 py-4 bg-emerald-50/55 border-b border-emerald-200/60 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-sm sm:text-base font-bold text-ink flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-brand-600" />
                          {t("admin.students.directory.approvedTitle")}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {t("admin.students.directory.approvedSubtitle")}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-brand-700 border border-emerald-200 tabular-nums">
                        {visibleApprovedStudents.length}
                      </span>
                    </div>

                    {loadingDirectory ? (
                      <div className="px-6 py-10 text-center text-xs font-semibold text-slate-500 animate-pulse">
                        {t("admin.students.directory.loading")}
                      </div>
                    ) : visibleApprovedStudents.length === 0 ? (
                      <div className="px-6 py-10 text-center text-xs font-medium text-slate-400">
                        {searchQuery.trim() && approvedStudents.length > 0
                          ? t("admin.students.directory.emptyFilter")
                          : t("admin.students.directory.emptyApproved")}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-canvas text-slate-500 border-b border-slate-100">
                              <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                                {t("admin.students.directory.colId")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                                {t("admin.students.directory.colStudent")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                                {t("admin.students.directory.colNic")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                                {t("admin.students.directory.colPhone")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold text-right whitespace-nowrap">
                                {t("admin.students.directory.colBalance")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold text-center whitespace-nowrap">
                                {t("admin.students.directory.colPayment")}
                              </th>
                              <th className="px-6 py-3.5 font-semibold text-right whitespace-nowrap">
                                {t("admin.students.directory.colAction")}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {visibleApprovedStudents.map((student) => {
                              const sFee = student.totalFee || 0;
                              const sRem =
                                student.remainingBalance !== undefined
                                  ? student.remainingBalance
                                  : sFee;
                              return (
                                <tr
                                  key={student._id}
                                  className="hover:bg-canvas/70 transition-colors"
                                >
                                  <td className="px-6 py-3.5 font-mono font-semibold text-forest-900 whitespace-nowrap">
                                    {student.studentId || t("common.na")}
                                  </td>
                                  <td className="px-6 py-3.5">
                                    <div className="font-semibold text-ink whitespace-nowrap">
                                      {student.userId?.name || t("common.na")}
                                    </div>
                                    <div className="text-[11px] text-slate-400 truncate max-w-[220px]">
                                      {student.userId?.email || ""}
                                    </div>
                                  </td>
                                  <td className="px-6 py-3.5 font-mono text-slate-600 whitespace-nowrap">
                                    {student.nicNumber || t("common.na")}
                                  </td>
                                  <td className="px-6 py-3.5 font-mono text-slate-600 whitespace-nowrap">
                                    {student.userId?.phoneNumber || t("common.na")}
                                  </td>
                                  <td className="px-6 py-3.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                                    {sFee > 0 ? (
                                      <span className={sRem > 0 ? "text-rose-700" : "text-brand-700"}>
                                        Rs. {sRem.toLocaleString()}
                                      </span>
                                    ) : (
                                      <span className="text-slate-400">—</span>
                                    )}
                                  </td>
                                  <td className="px-6 py-3.5 text-center whitespace-nowrap">
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getPaymentBadgeClasses(
                                        student.paymentStatus
                                      )}`}
                                    >
                                      {t(
                                        `admin.paymentStatuses.${student.paymentStatus || "PENDING"}`,
                                        { defaultValue: student.paymentStatus || "PENDING" }
                                      )}
                                    </span>
                                  </td>
                                  <td className="px-6 py-3.5 text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => handleInspectTrainee(student)}
                                      className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-brand-600 text-brand-700 hover:text-white border border-emerald-200/80 text-[11px] font-semibold transition-colors cursor-pointer"
                                    >
                                      {t("admin.students.directory.manageBtn")}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Loaded Student Workspace */}
              {studentData && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    ← {t("admin.students.directory.backToDirectory")}
                  </button>
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Left Column */}
                  <div className="xl:col-span-8 space-y-6">
                    {/* Profile Card */}
                    <div className="bg-white rounded-3xl border border-slate-200/85 overflow-hidden shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
                      {/* Profile Header Banner */}
                      <div className="px-6 py-5 bg-forest-900 text-white flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 h-12 rounded-2xl bg-brand-400 text-forest-950 font-display font-extrabold text-base flex items-center justify-center shrink-0">
                            {getInitials(studentData.userId?.name)}
                          </div>
                          <div className="min-w-0">
                            <h2 className="font-display text-lg sm:text-xl font-bold truncate">
                              {studentData.userId?.name || t("common.na")}
                            </h2>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-md bg-white/10 text-brand-400 border border-white/10">
                                {studentData.studentId || t("admin.students.noId")}
                              </span>
                              <span className="text-xs text-white/65 truncate">
                                {studentData.userId?.email}
                              </span>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border shrink-0 ${
                            studentData.userId?.approved
                              ? "bg-brand-400/20 text-brand-400 border-brand-400/35"
                              : "bg-amber-400/20 text-amber-300 border-amber-400/35"
                          }`}
                        >
                          {studentData.userId?.approved
                            ? t("admin.students.approvedAccess")
                            : t("admin.students.pendingVerification")}
                        </span>
                      </div>

                      <div className="p-6 space-y-6">
                        {approveSuccess && (
                          <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-2xl text-xs font-semibold">
                            {approveSuccess}
                          </div>
                        )}

                        {/* Identity Details Grid */}
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div className="p-4 rounded-2xl bg-canvas border border-slate-200/70">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                              {t("admin.students.nic")}
                            </div>
                            <div className="font-mono text-sm font-semibold text-ink mt-1">
                              {studentData.nicNumber || t("common.na")}
                            </div>
                          </div>
                          <div className="p-4 rounded-2xl bg-canvas border border-slate-200/70">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                              {t("admin.students.phone")}
                            </div>
                            <div className="font-mono text-sm font-semibold text-ink mt-1">
                              {studentData.userId?.phoneNumber || t("common.na")}
                            </div>
                          </div>
                          <div className="p-4 rounded-2xl bg-canvas border border-slate-200/70 sm:col-span-2 lg:col-span-1">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                              {t("admin.students.examDate")}
                            </div>
                            <div
                              className={`text-sm font-bold mt-1 ${
                                studentData.examDate
                                  ? "text-brand-700"
                                  : "text-amber-600"
                              }`}
                            >
                              {studentData.examDate
                                ? new Date(studentData.examDate).toLocaleDateString()
                                : t("admin.students.notScheduled")}
                            </div>
                          </div>
                          <div className="p-4 rounded-2xl bg-canvas border border-slate-200/70 sm:col-span-2 lg:col-span-3">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                              {t("admin.students.address")}
                            </div>
                            <div className="text-sm font-medium text-ink mt-1">
                              {studentData.address || t("common.na")}
                            </div>
                          </div>
                        </div>

                        {/* Financial Overview */}
                        <div className="pt-5 border-t border-slate-100 space-y-4">
                          <div className="grid sm:grid-cols-3 gap-3.5">
                            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                              <div className="text-xs font-semibold text-slate-500">
                                {t("admin.students.totalFee")}
                              </div>
                              <div className="font-display text-xl font-extrabold text-ink mt-1 tabular-nums">
                                {totalFee > 0
                                  ? `Rs. ${totalFee.toLocaleString()}.00`
                                  : t("admin.students.notConfigured")}
                              </div>
                            </div>
                            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80">
                              <div className="text-xs font-semibold text-brand-700">
                                {t("admin.students.amountPaid")}
                              </div>
                              <div className="font-display text-xl font-extrabold text-brand-700 mt-1 tabular-nums">
                                Rs. {amountPaid.toLocaleString()}.00
                              </div>
                            </div>
                            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80">
                              <div className="text-xs font-semibold text-rose-700">
                                {t("admin.students.remainingBalance")}
                              </div>
                              <div className="font-display text-xl font-extrabold text-rose-700 mt-1 tabular-nums">
                                Rs. {remainingBalance.toLocaleString()}.00
                              </div>
                            </div>
                          </div>

                          {totalFee > 0 && (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs font-semibold">
                                <span className="text-slate-500">
                                  {t("admin.students.paymentProgress")}
                                </span>
                                <span className="text-brand-700 tabular-nums">
                                  {t("admin.students.paidPercent", {
                                    percent: paidPercent,
                                  })}
                                </span>
                              </div>
                              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all duration-500"
                                  style={{ width: `${paidPercent}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Payment Ledger */}
                    <div className="bg-white rounded-3xl border border-slate-200/85 overflow-hidden shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
                      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                        <h3 className="font-display text-sm font-bold text-ink">
                          {t("admin.students.ledgerTitle")}
                        </h3>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-slate-400 font-medium">
                            {t("admin.students.status")}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getPaymentBadgeClasses(
                              studentData.paymentStatus
                            )}`}
                          >
                            {t(
                              `admin.paymentStatuses.${studentData.paymentStatus || "PENDING"}`,
                              { defaultValue: studentData.paymentStatus || "PENDING" }
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        {studentData.paymentHistory &&
                        studentData.paymentHistory.length > 0 ? (
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-canvas text-slate-500 border-b border-slate-100">
                                <th className="px-6 py-3.5 font-semibold">
                                  {t("admin.students.receiptCol")}
                                </th>
                                <th className="px-6 py-3.5 font-semibold">
                                  {t("admin.students.amountCol")}
                                </th>
                                <th className="px-6 py-3.5 font-semibold">
                                  {t("admin.students.dateCol")}
                                </th>
                                <th className="px-6 py-3.5 font-semibold text-right">
                                  {t("admin.students.statusCol")}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {studentData.paymentHistory.map((pay, idx) => (
                                <tr key={idx} className="hover:bg-canvas/70 transition-colors">
                                  <td className="px-6 py-3.5 font-semibold text-ink">
                                    {t("admin.students.paymentTxn", {
                                      num: pay.installmentNumber ?? idx + 1,
                                    })}
                                  </td>
                                  <td className="px-6 py-3.5 font-mono font-bold text-brand-700 tabular-nums">
                                    Rs. {pay.amount.toLocaleString()}.00
                                  </td>
                                  <td className="px-6 py-3.5 text-slate-500">
                                    {pay.paidDate
                                      ? new Date(pay.paidDate).toLocaleString()
                                      : "—"}
                                  </td>
                                  <td className="px-6 py-3.5 text-right">
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getPaymentBadgeClasses(
                                        pay.status
                                      )}`}
                                    >
                                      {t(`admin.paymentStatuses.${pay.status}`, {
                                        defaultValue: pay.status,
                                      })}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div className="px-6 py-10 text-center text-xs font-medium text-slate-400">
                            {t("admin.students.noPayments")}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Operations Column */}
                  <div className="xl:col-span-4 space-y-5">
                    {/* Access Authorization */}
                    <div className="bg-white rounded-3xl border border-slate-200/85 p-6 shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
                      <div className="flex items-center gap-2.5 mb-2">
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/80 text-brand-700 flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 3 4 6.5V11c0 5 3.4 9.5 8 10 4.6-.5 8-5 8-10V6.5L12 3Z" />
                            <path d="m9 12 2 2 4-4" />
                          </svg>
                        </div>
                        <h3 className="font-display text-sm font-bold text-ink">
                          {t("admin.students.authTitle")}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed mb-4">
                        {t("admin.students.authDesc")}
                      </p>
                      <button
                        type="button"
                        disabled={studentData.userId?.approved || loadingApprove}
                        onClick={handleApproveStudent}
                        className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-all ${
                          studentData.userId?.approved
                            ? "bg-emerald-50 text-brand-700 border border-emerald-200 cursor-not-allowed"
                            : "bg-forest-900 hover:bg-brand-700 text-white shadow-sm cursor-pointer"
                        }`}
                      >
                        {loadingApprove
                          ? t("admin.students.processingApproval")
                          : studentData.userId?.approved
                          ? t("admin.students.accountApproved")
                          : t("admin.students.approveNow")}
                      </button>
                    </div>

                    {/* Step 1: Set Course Fee */}
                    {totalFee === 0 && (
                      <div className="bg-amber-50/70 rounded-3xl border border-amber-200/90 p-6">
                        <h3 className="font-display text-sm font-bold text-amber-900 mb-1.5">
                          {t("admin.students.step1Title")}
                        </h3>
                        <p className="text-xs text-amber-800/80 leading-relaxed mb-4">
                          {t("admin.students.step1Desc")}
                        </p>
                        <form onSubmit={handleSetCourseFee} className="space-y-3">
                          <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                              Rs.
                            </span>
                            <input
                              type="number"
                              required
                              min={1}
                              value={initTotalFee || ""}
                              onChange={(e) =>
                                setInitTotalFee(parseInt(e.target.value, 10) || 0)
                              }
                              placeholder={t("admin.students.feePlaceholder")}
                              className="w-full pl-11 pr-4 py-2.5 bg-white border border-amber-200 rounded-xl text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/15"
                            />
                          </div>
                          <button
                            type="submit"
                            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                          >
                            {t("admin.students.setTotalFee")}
                          </button>
                        </form>
                      </div>
                    )}

                    {/* Capture Payment */}
                    {totalFee > 0 && (
                      <div className="bg-white rounded-3xl border border-slate-200/85 p-6 shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
                        <div className="flex items-center gap-2.5 mb-3">
                          <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-700 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="2" y="5" width="20" height="14" rx="2" />
                              <line x1="2" y1="10" x2="22" y2="10" />
                            </svg>
                          </div>
                          <h3 className="font-display text-sm font-bold text-ink">
                            {t("admin.students.collectTitle")}
                          </h3>
                        </div>

                        {paymentSuccess && (
                          <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl mb-3 text-xs font-semibold">
                            {paymentSuccess}
                          </div>
                        )}

                        {remainingBalance <= 0 ? (
                          <div className="text-center p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-brand-700 text-xs font-bold">
                            {t("admin.students.fullyPaid")}
                          </div>
                        ) : (
                          <form onSubmit={handleUpdatePayment} className="space-y-3">
                            <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                {t("admin.students.enterPaidAmount")}
                              </label>
                              <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                                  Rs.
                                </span>
                                <input
                                  type="number"
                                  required
                                  min={1}
                                  max={remainingBalance}
                                  value={customPayAmount || ""}
                                  onChange={(e) =>
                                    setCustomPayAmount(
                                      parseInt(e.target.value, 10) || 0
                                    )
                                  }
                                  placeholder={t("admin.students.maxPlaceholder", {
                                    amount: remainingBalance,
                                  })}
                                  className="w-full pl-11 pr-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
                                />
                              </div>
                            </div>
                            <button
                              type="submit"
                              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                            >
                              {t("admin.students.submitCash")}
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Schedule Theory Exam */}
                    <div className="bg-white rounded-3xl border border-slate-200/85 p-6 shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
                      <div className="flex items-center gap-2.5 mb-3">
                        <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                        </div>
                        <h3 className="font-display text-sm font-bold text-ink">
                          {t("admin.students.scheduleTitle")}
                        </h3>
                      </div>

                      {examDateSuccess && (
                        <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl mb-3 text-xs font-semibold">
                          {examDateSuccess}
                        </div>
                      )}

                      <form onSubmit={handleUpdateExamDate} className="space-y-3">
                        <input
                          type="date"
                          required
                          value={newExamDate}
                          onChange={(e) => setNewExamDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
                        />
                        <button
                          type="submit"
                          className="w-full bg-forest-900 hover:bg-brand-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          {t("admin.students.updateSchedule")}
                        </button>
                      </form>
                    </div>
                  </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── REGISTER STUDENT TAB ── */}
          {adminTab === "registerStudent" && (
            <AdminRegisterStudent
              onRegistered={() => {
                fetchTrainingStudents();
              }}
              onOpenStudent={handleOpenRegisteredStudent}
            />
          )}

          {/* ── TRAINING TRAINEES TAB ── */}
          {adminTab === "trainingStudents" && (
            <div className="bg-white rounded-3xl border border-slate-200/85 overflow-hidden shadow-[0_2px_12px_rgba(6,40,26,0.04)]">
              {/* Filter Toolbar */}
              <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:max-w-sm">
                  <svg
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="text"
                    value={traineeFilter}
                    onChange={(e) => setTraineeFilter(e.target.value)}
                    placeholder={t("admin.training.filterPlaceholder")}
                    className="w-full pl-10 pr-4 py-2 bg-canvas border border-slate-200 rounded-xl text-xs text-ink outline-none focus:bg-white focus:border-brand-600 transition-all"
                  />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {t("admin.training.showingCount", {
                    shown: filteredTrainees.length,
                    total: trainingStudents.length,
                  })}
                </span>
              </div>

              {loadingTraining ? (
                <div className="px-6 py-14 text-center text-xs font-semibold text-slate-500 animate-pulse">
                  {t("admin.training.loading")}
                </div>
              ) : trainingStudents.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
                      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z" />
                    </svg>
                  </div>
                  <p className="text-sm font-bold text-ink">
                    {t("admin.training.emptyTitle")}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    {t("admin.training.emptyDesc")}
                  </p>
                </div>
              ) : filteredTrainees.length === 0 ? (
                <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">
                  {t("admin.training.noFilterMatches")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-canvas text-slate-500 border-b border-slate-100">
                        <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                          {t("admin.training.colId")}
                        </th>
                        <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                          {t("admin.training.colName")}
                        </th>
                        <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                          {t("admin.training.colNic")}
                        </th>
                        <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                          {t("admin.training.colPhone")}
                        </th>
                        <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                          {t("admin.training.colExamDate")}
                        </th>
                        <th className="px-6 py-3.5 font-semibold whitespace-nowrap">
                          {t("admin.training.colPracticalDate")}
                        </th>
                        <th className="px-6 py-3.5 font-semibold text-center whitespace-nowrap">
                          {t("admin.training.colStatus")}
                        </th>
                        <th className="px-6 py-3.5 font-semibold text-right whitespace-nowrap">
                          {t("admin.training.colAction")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTrainees.map((student) => (
                        <tr
                          key={student._id}
                          className="hover:bg-canvas/70 transition-colors"
                        >
                          <td className="px-6 py-4 font-mono font-semibold text-forest-900 whitespace-nowrap">
                            {student.studentId || t("common.na")}
                          </td>
                          <td className="px-6 py-4 font-semibold text-ink whitespace-nowrap">
                            {student.userId?.name || t("admin.training.deletedUser")}
                          </td>
                          <td className="px-6 py-4 font-mono text-slate-600 whitespace-nowrap">
                            {student.nicNumber || t("common.na")}
                          </td>
                          <td className="px-6 py-4 font-mono text-slate-600 whitespace-nowrap">
                            {student.userId?.phoneNumber || t("common.na")}
                          </td>
                          <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                            {student.examDate
                              ? new Date(student.examDate).toLocaleDateString()
                              : t("common.na")}
                          </td>
                          <td className="px-6 py-4 text-brand-700 font-semibold whitespace-nowrap">
                            {student.practicalStartDate
                              ? new Date(
                                  student.practicalStartDate
                                ).toLocaleDateString()
                              : t("common.na")}
                          </td>
                          <td className="px-6 py-4 text-center whitespace-nowrap">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getPaymentBadgeClasses(
                                student.paymentStatus
                              )}`}
                            >
                              {t(
                                `admin.paymentStatuses.${student.paymentStatus || "PENDING"}`,
                                { defaultValue: student.paymentStatus || "PENDING" }
                              )}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleInspectTrainee(student)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-brand-600 text-brand-700 hover:text-white border border-emerald-200/80 text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              {t("admin.training.manageAction")}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── UPLOAD VIDEO TAB ── */}
          {adminTab === "addVideo" && (
            <UploadVideo onCountChange={fetchOverviewCounts} />
          )}

          {/* ── ADD EXAM PAPER TAB ── */}
          {adminTab === "addExam" && (
            <AddExamPaper onCountChange={fetchOverviewCounts} />
          )}
        </main>
      </div>
    </div>
  );
}
