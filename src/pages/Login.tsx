import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../hooks/useAuth";
import { login, getMyDetails } from "../service/authService";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import LanguageSwitcher from "../components/LanguageSwitcher";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const { t } = useTranslation();

  const handleLogin = async () => {
    if (!email || !password) {
      return alert(t("auth.login.requiredAlert"));
    }
    try {
      const data = await login(email, password);
      const accessToken = data?.accessToken;
      const refreshToken = data?.refreshToken;
      if (accessToken && refreshToken) {
        localStorage.setItem("ACCESS_TOKEN", accessToken);
        localStorage.setItem("REFRESH_TOKEN", refreshToken);
        const profileData = await getMyDetails();
        setUser(profileData?.user || profileData);
        navigate("/dashboard");
      } else {
        alert(t("auth.login.failedAlert"));
      }
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || t("auth.login.failedAlert"));
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    const idToken = credentialResponse.credential;
    try {
      const res = await axios.post("https://dds-be.vercel.app/api/v1/auth/google-check",
  { token: idToken }
);
      if (res.data.status === "SUCCESS") {
        localStorage.setItem("ACCESS_TOKEN", res.data.accessToken);
        localStorage.setItem("REFRESH_TOKEN", res.data.refreshToken);
        const profileData = await getMyDetails();
        setUser(profileData?.user || profileData);
        navigate("/dashboard");
      } else if (res.data.status === "NOT_FOUND") {
        navigate("/register", {
          state: {
            googleName: res.data.name,
            googleEmail: res.data.email
          }
        });
      }
    } catch (err: any) {
      console.error("Google Authentication Error:", err);
      alert(err.response?.data?.message || "Google Authentication Failed!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] font-sans antialiased p-4 sm:p-6 relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#15803d]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#4ade80]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top utility bar */}
      <div className="fixed top-4 inset-x-4 sm:inset-x-6 flex items-center justify-between z-20 max-w-6xl mx-auto">
        <button
          type="button"
          onClick={() => navigate("/home")}
          className="px-3.5 py-2 rounded-xl bg-white/90 border border-gray-200 text-xs font-semibold text-gray-700 hover:border-[#15803d] hover:text-[#15803d] transition-all cursor-pointer shadow-sm"
        >
          ← {t("auth.backToHome")}
        </button>
        <LanguageSwitcher variant="light" />
      </div>

      {/* Main Login Card */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl shadow-gray-200/70 w-full max-w-md overflow-hidden relative z-10 mt-12">
        {/* Top Branding Bar */}
        <div className="bg-[#052e16] text-white p-8 text-center">
          <div className="flex justify-center mb-3">
            <div className="w-12 h-12 bg-[#15803d] rounded-2xl flex items-center justify-center">
              <svg width="28" height="28" fill="white" viewBox="0 0 24 24">
                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99z"/>
                <circle cx="7.5" cy="14.5" r="1.5"/>
                <circle cx="16.5" cy="14.5" r="1.5"/>
              </svg>
            </div>
          </div>
          <div className="text-2xl font-black tracking-tighter">{t("common.brandName")}</div>
          <div className="text-[10px] font-bold tracking-[2px] uppercase text-[#4ade80] mt-0.5">
            {t("common.brandTagline")}
          </div>
        </div>

        {/* Form Content */}
        <div className="p-8 sm:p-10">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black tracking-tight text-gray-900">
              {t("auth.login.welcome")}
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              {t("auth.login.subtitle")}
            </p>
          </div>

          <div className="space-y-6">
            {/* Google Login */}
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => alert(t("auth.login.googleFailedAlert"))}
                theme="outline"
                size="large"
                width="100%"
                text="signin_with"
                shape="rectangular"
              />
            </div>

            {/* Divider */}
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="px-4 text-xs font-medium text-gray-400 uppercase tracking-widest">
                {t("auth.login.or")}
              </span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-2 tracking-wider">
                {t("auth.login.emailLabel")}
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder={t("auth.login.emailPlaceholder")}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:border-[#15803d] focus:bg-white outline-none transition-all text-sm"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-2 tracking-wider">
                {t("auth.login.passwordLabel")}
              </label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="••••••••"
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:border-[#15803d] focus:bg-white outline-none transition-all text-sm"
              />
              {/* Forgot Password Link */}
              <div className="text-right mt-2">
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-xs font-semibold text-[#15803d] hover:underline"
                >
                  {t("auth.login.forgotPassword")}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              onClick={handleLogin}
              className="w-full bg-[#15803d] hover:bg-[#166534] text-white py-4 rounded-2xl font-bold tracking-wider text-sm transition-all active:scale-[0.985] cursor-pointer"
            >
              {t("auth.login.submit")}
            </button>

            {/* Register Link */}
            <div className="text-center text-sm text-gray-500">
              {t("auth.login.newHere")}{" "}
              <button
                onClick={() => navigate("/register")}
                className="text-[#15803d] font-semibold hover:underline cursor-pointer"
              >
                {t("auth.login.registerLink")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;