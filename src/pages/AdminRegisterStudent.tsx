import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../service/api";

export interface RegisteredStudentPayload {
  _id: string;
  studentId?: string;
  nicNumber?: string;
  address?: string;
  totalFee?: number;
  remainingBalance?: number;
  paymentStatus?: string;
  paymentHistory?: {
    installmentNumber?: number;
    amount: number;
    paidDate?: string;
    status: string;
  }[];
  paidInstallments?: number;
  examDate?: string;
  practicalStartDate?: string;
  userId?: {
    _id?: string;
    name?: string;
    email?: string;
    phoneNumber?: string;
    approved?: boolean;
  };
}

type PaymentMode = "NONE" | "ADVANCE" | "FULL";

interface AdminRegisterStudentProps {
  onRegistered?: (student: RegisteredStudentPayload) => void;
  onOpenStudent?: (student: RegisteredStudentPayload) => void;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null && "response" in err) {
    const resp = (err as { response?: { data?: { message?: string } } }).response;
    if (resp?.data?.message) return resp.data.message;
  }
  return fallback;
}

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let result = "DDS@";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function getStatusBadgeClasses(status?: string): string {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-50 text-brand-700 border-emerald-200";
    case "PARTIAL":
      return "bg-sky-50 text-sky-700 border-sky-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export default function AdminRegisterStudent({
  onRegistered,
  onOpenStudent,
}: AdminRegisterStudentProps) {
  const { t } = useTranslation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [nicNumber, setNicNumber] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [approved, setApproved] = useState(true);
  const [examDateStr, setExamDateStr] = useState("");

  const [totalFeeInput, setTotalFeeInput] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("ADVANCE");
  const [advanceInput, setAdvanceInput] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [createdStudent, setCreatedStudent] =
    useState<RegisteredStudentPayload | null>(null);

  const feeNum = Math.max(0, Number(totalFeeInput) || 0);
  const advanceNum = Math.max(0, Number(advanceInput) || 0);

  const projectedPaid =
    paymentMode === "FULL"
      ? feeNum
      : paymentMode === "ADVANCE"
      ? Math.min(feeNum || advanceNum, advanceNum)
      : 0;
  const projectedRemaining = Math.max(0, feeNum - projectedPaid);
  const projectedStatus: "PENDING" | "PARTIAL" | "COMPLETED" =
    feeNum > 0 && projectedRemaining <= 0 && projectedPaid > 0
      ? "COMPLETED"
      : projectedPaid > 0
      ? "PARTIAL"
      : "PENDING";

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhoneNumber("");
    setNicNumber("");
    setAddress("");
    setPassword("");
    setShowPassword(false);
    setApproved(true);
    setExamDateStr("");
    setTotalFeeInput("");
    setPaymentMode("ADVANCE");
    setAdvanceInput("");
    setErrorMsg("");
    setCreatedStudent(null);
  };

  const applyAdvancePercent = (pct: number) => {
    if (feeNum <= 0) return;
    setPaymentMode("ADVANCE");
    setAdvanceInput(String(Math.round((feeNum * pct) / 100)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (
      !name.trim() ||
      !email.trim() ||
      !phoneNumber.trim() ||
      !nicNumber.trim() ||
      !address.trim() ||
      !password
    ) {
      setErrorMsg(t("admin.register.validationRequired"));
      return;
    }

    if (password.length < 6) {
      setErrorMsg(t("admin.register.validationPassword"));
      return;
    }

    if (paymentMode === "FULL" && feeNum <= 0) {
      setErrorMsg(t("admin.register.validationFeeRequired"));
      return;
    }

    if (paymentMode === "ADVANCE") {
      if (feeNum <= 0) {
        setErrorMsg(t("admin.register.validationFeeRequired"));
        return;
      }
      if (advanceNum <= 0 || advanceNum > feeNum) {
        setErrorMsg(t("admin.register.validationAdvanceInvalid"));
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await api.post("/admin/register-student", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phoneNumber: phoneNumber.trim(),
        nicNumber: nicNumber.trim(),
        address: address.trim(),
        password,
        approved,
        totalFee: feeNum,
        paymentType: paymentMode,
        advanceAmount: paymentMode === "ADVANCE" ? advanceNum : 0,
        examDateStr: examDateStr || undefined,
      });

      const student: RegisteredStudentPayload = res.data.data;
      setCreatedStudent(student);
      onRegistered?.(student);
    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err, t("admin.register.failedAlert")));
    } finally {
      setSubmitting(false);
    }
  };

  if (createdStudent) {
    const cFee = createdStudent.totalFee || 0;
    const cRem =
      createdStudent.remainingBalance !== undefined
        ? createdStudent.remainingBalance
        : cFee;
    const cPaid = Math.max(0, cFee - cRem);

    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200/85 overflow-hidden shadow-[0_8px_30px_rgba(6,40,26,0.06)]">
        <div className="bg-forest-900 text-white px-7 py-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-400 text-forest-950 flex items-center justify-center mb-4">
            <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 4.5 4.5L19 7" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            {t("admin.register.successTitle")}
          </h2>
          <p className="text-sm text-white/70 mt-1.5">
            {t("admin.register.successSubtitle")}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                {t("admin.register.generatedIdLabel")}
              </div>
              <div className="font-mono text-2xl font-extrabold text-forest-900 mt-1">
                {createdStudent.studentId || t("common.na")}
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold border ${getStatusBadgeClasses(
                createdStudent.paymentStatus
              )}`}
            >
              {t(
                `admin.paymentStatuses.${createdStudent.paymentStatus || "PENDING"}`,
                { defaultValue: createdStudent.paymentStatus || "PENDING" }
              )}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
            <div className="p-4 rounded-2xl bg-canvas border border-slate-200/70">
              <div className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                {t("admin.students.fullName")}
              </div>
              <div className="text-sm font-bold text-ink mt-1">
                {createdStudent.userId?.name || name}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-canvas border border-slate-200/70">
              <div className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                {t("admin.students.nic")}
              </div>
              <div className="font-mono text-sm font-bold text-ink mt-1">
                {createdStudent.nicNumber || nicNumber}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-canvas border border-slate-200/70">
              <div className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                {t("admin.register.summaryPaidNow")}
              </div>
              <div className="font-mono text-base font-extrabold text-brand-700 mt-1 tabular-nums">
                Rs. {cPaid.toLocaleString()}.00
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-canvas border border-slate-200/70">
              <div className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                {t("admin.register.summaryBalance")}
              </div>
              <div className="font-mono text-base font-extrabold text-rose-700 mt-1 tabular-nums">
                Rs. {cRem.toLocaleString()}.00
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenStudent?.(createdStudent)}
              className="flex-1 py-3 px-5 rounded-xl bg-forest-900 hover:bg-brand-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {t("admin.register.openProfileBtn")} →
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-ink text-sm font-semibold transition-colors cursor-pointer"
            >
              {t("admin.register.registerAnotherBtn")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
    >
      {/* Left: Student & Account Information */}
      <div className="xl:col-span-7 bg-white rounded-3xl border border-slate-200/85 p-6 shadow-[0_2px_12px_rgba(6,40,26,0.04)] space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-brand-700 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </div>
          <h2 className="font-display text-base font-bold text-ink">
            {t("admin.register.accountSection")}
          </h2>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2.5 text-red-700 text-xs font-semibold bg-red-50 border border-red-200 px-4 py-3 rounded-2xl">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {errorMsg}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.register.fullName")} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("admin.register.fullNamePlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.register.email")} *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("admin.register.emailPlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.register.phone")} *
            </label>
            <input
              type="text"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder={t("admin.register.phonePlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.register.nic")} *
            </label>
            <input
              type="text"
              required
              value={nicNumber}
              onChange={(e) => setNicNumber(e.target.value)}
              placeholder={t("admin.register.nicPlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm font-mono text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.register.examDateOptional")}
            </label>
            <input
              type="date"
              value={examDateStr}
              onChange={(e) => setExamDateStr(e.target.value)}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              {t("admin.register.examDateHint")}
            </p>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t("admin.register.address")} *
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t("admin.register.addressPlaceholder")}
              className="w-full px-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-600">
                {t("admin.register.password")} *
              </label>
              <button
                type="button"
                onClick={() => {
                  setPassword(generateTempPassword());
                  setShowPassword(true);
                }}
                className="text-[11px] font-semibold text-brand-700 hover:underline cursor-pointer"
              >
                {t("admin.register.generatePassword")}
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("admin.register.passwordPlaceholder")}
                className="w-full pl-4 pr-20 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm font-mono text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-500 hover:text-ink cursor-pointer"
              >
                {showPassword
                  ? t("admin.register.hidePassword")
                  : t("admin.register.showPassword")}
              </button>
            </div>
          </div>
        </div>

        {/* Immediate Approval Toggle */}
        <label className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 cursor-pointer">
          <input
            type="checkbox"
            checked={approved}
            onChange={(e) => setApproved(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-brand-600 rounded cursor-pointer shrink-0"
          />
          <div>
            <div className="text-xs font-bold text-forest-900">
              {t("admin.register.approveNow")}
            </div>
            <p className="text-[11px] text-brand-700/85 mt-0.5 leading-relaxed">
              {t("admin.register.approveNowDesc")}
            </p>
          </div>
        </label>
      </div>

      {/* Right: Course Fee & Initial Payment Card */}
      <div className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/85 p-6 shadow-[0_2px_12px_rgba(6,40,26,0.04)] space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-700 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
          </div>
          <h2 className="font-display text-base font-bold text-ink">
            {t("admin.register.paymentSection")}
          </h2>
        </div>

        {/* Total Fee */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t("admin.register.totalFeeLabel")}
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
              Rs.
            </span>
            <input
              type="number"
              min={0}
              value={totalFeeInput}
              onChange={(e) => setTotalFeeInput(e.target.value)}
              placeholder={t("admin.register.totalFeePlaceholder")}
              className="w-full pl-11 pr-4 py-3 bg-canvas border border-slate-200 rounded-xl text-base font-bold font-mono text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
            />
          </div>
        </div>

        {/* Payment Mode Selector */}
        <div>
          <div className="text-xs font-semibold text-slate-600 mb-2">
            {t("admin.register.paymentTypeLabel")}
          </div>
          <div className="space-y-2">
            {(
              [
                {
                  id: "NONE" as const,
                  title: t("admin.register.modeNone"),
                  desc: t("admin.register.modeNoneDesc"),
                },
                {
                  id: "ADVANCE" as const,
                  title: t("admin.register.modeAdvance"),
                  desc: t("admin.register.modeAdvanceDesc"),
                },
                {
                  id: "FULL" as const,
                  title: t("admin.register.modeFull"),
                  desc: t("admin.register.modeFullDesc"),
                },
              ] as const
            ).map((option) => {
              const active = paymentMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPaymentMode(option.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                    active
                      ? "bg-emerald-50 border-brand-600/50 ring-2 ring-brand-600/10"
                      : "bg-canvas border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      active ? "border-brand-600" : "border-slate-300"
                    }`}
                  >
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-brand-600" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink">
                      {option.title}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {option.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Advance Input */}
        {paymentMode === "ADVANCE" && (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-600">
                {t("admin.register.advanceAmountLabel")}
              </label>
              {feeNum > 0 && (
                <div className="flex items-center gap-1.5">
                  {[25, 50, 75].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => applyAdvancePercent(pct)}
                      className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-100 text-[10px] font-bold text-slate-600 hover:text-brand-700 transition-colors cursor-pointer"
                    >
                      {t("admin.register.quickPercent", { pct })}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                Rs.
              </span>
              <input
                type="number"
                min={1}
                max={feeNum > 0 ? feeNum : undefined}
                value={advanceInput}
                onChange={(e) => setAdvanceInput(e.target.value)}
                placeholder={t("admin.register.advanceAmountPlaceholder")}
                className="w-full pl-11 pr-4 py-2.5 bg-canvas border border-slate-200 rounded-xl text-sm font-bold font-mono text-ink outline-none focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
              />
            </div>
          </div>
        )}

        {/* Live Payment Receipt Preview */}
        <div className="p-4 rounded-2xl bg-forest-950 text-white space-y-2.5 text-xs">
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-400 pb-2 border-b border-white/10">
            {t("admin.register.summaryTitle")}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/65">{t("admin.register.summaryFee")}</span>
            <span className="font-mono font-semibold tabular-nums">
              Rs. {feeNum.toLocaleString()}.00
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-white/65">
              {t("admin.register.summaryPaidNow")}
            </span>
            <span className="font-mono font-bold text-brand-400 tabular-nums">
              Rs. {projectedPaid.toLocaleString()}.00
            </span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <span className="text-white/80 font-semibold">
              {t("admin.register.summaryBalance")}
            </span>
            <span className="font-mono font-bold tabular-nums">
              Rs. {projectedRemaining.toLocaleString()}.00
            </span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-white/65">
              {t("admin.register.summaryStatus")}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                projectedStatus === "COMPLETED"
                  ? "bg-brand-400/20 text-brand-400 border-brand-400/35"
                  : projectedStatus === "PARTIAL"
                  ? "bg-sky-400/20 text-sky-300 border-sky-400/35"
                  : "bg-amber-400/20 text-amber-300 border-amber-400/35"
              }`}
            >
              {t(`admin.paymentStatuses.${projectedStatus}`)}
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3.5 px-5 rounded-xl text-sm transition-all shadow-sm cursor-pointer disabled:opacity-60"
        >
          {submitting
            ? t("admin.register.submitting")
            : projectedPaid > 0
            ? t("admin.register.submitWithPayment")
            : t("admin.register.submitDefault")}
        </button>
      </div>
    </form>
  );
}
