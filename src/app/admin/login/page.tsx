"use client";

import { Suspense, useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock, Eye, EyeOff } from "lucide-react";
import { loginAction } from "@/lib/actions/authActions";

function IdleLogoutNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("reason") !== "idle") {
    return null;
  }

  return (
    <div
      role="status"
      className="mt-[20px] flex items-center justify-center gap-[8px] rounded-2xl bg-[#F3F4FF] border border-[#4B4AEF]/20 px-[14px] py-[10px] text-[12.5px] font-medium text-[#3B3AE8] text-center"
    >
      <Clock className="w-[14px] h-[14px] shrink-0" />
      <span>You were signed out after 30 minutes of inactivity.</span>
    </div>
  );
}

/** Crisp pure-white hexagonal star lockup matching VirtusHexLogo geometry on indigo canvas. */
function VirtusWhiteHexMark({
  className = "w-[34px] h-[34px]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M17.5 3.2C19.05 2.3 20.95 2.3 22.5 3.2L33.5 9.55C35.05 10.45 36 12.1 36 13.88V26.12C36 27.9 35.05 29.55 33.5 30.45L22.5 36.8C20.95 37.7 19.05 37.7 17.5 36.8L6.5 30.45C4.95 29.55 4 27.9 4 26.12V13.88C4 12.1 4.95 10.45 6.5 9.55L17.5 3.2Z"
        fill="white"
      />
      <path
        d="M20 2.6V37.4"
        stroke="#4B4AEF"
        strokeOpacity="0.14"
        strokeWidth="1"
      />
      <path
        d="M4.5 20H35.5"
        stroke="#4B4AEF"
        strokeOpacity="0.1"
        strokeWidth="1"
      />
      <path
        d="M20 11.2L22.35 17.65L28.8 20L22.35 22.35L20 28.8L17.65 22.35L11.2 20L17.65 17.65L20 11.2Z"
        fill="#4B4AEF"
      />
    </svg>
  );
}

export default function AdminLoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);

  return (
    <main className="min-h-screen w-full flex items-center justify-center px-[24px] py-[36px] bg-[linear-gradient(135deg,#4B4AEF_0%,#5B5CF0_48%,#869AF8_100%)] relative overflow-hidden">
      {/* Subtle ambient highlight for depth without distracting from the split layout */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[160px] -left-[120px] w-[520px] h-[520px] rounded-full bg-white/[0.06] blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[180px] right-[8%] w-[460px] h-[460px] rounded-full bg-[#B4C2FF]/20 blur-[100px]"
      />

      <div className="relative z-10 w-full max-w-[1060px] grid grid-cols-1 lg:grid-cols-12 items-center gap-[40px] lg:gap-[64px]">
        {/* Left Column: Welcome & Internal Portal Copy */}
        <div className="lg:col-span-6 text-white space-y-[22px] text-center lg:text-left flex flex-col items-center lg:items-start">
          <div className="inline-flex items-center gap-[11px]">
            <VirtusWhiteHexMark className="w-[34px] h-[34px] shrink-0" />
            <span className="font-heading text-[24px] font-bold tracking-tight text-white">
              VirtusHR
            </span>
          </div>

          <h1 className="font-heading text-[42px] sm:text-[50px] font-bold leading-[1.08] tracking-[-0.02em] text-white">
            Hey, Hello!
          </h1>

          <div className="space-y-[10px]">
            <p className="text-[17px] font-medium text-white/95 leading-snug">
              Virtus HR Solutions Internal Portal
            </p>
            <p className="text-[14px] leading-relaxed text-white/75 max-w-[400px]">
              Manage candidate registrations, inspect employer hiring mandates,
              and track your recruitment pipeline from one streamlined workspace.
            </p>
          </div>
        </div>

        {/* Right Column: Floating White Login Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-[430px] bg-white rounded-[28px] px-[32px] sm:px-[44px] py-[44px] shadow-[0_24px_60px_-15px_rgba(20,21,31,0.22)]">
            <div className="text-center">
              <h2 className="font-heading text-[26px] font-bold tracking-[-0.02em] text-[#161822]">
                Welcome Back
              </h2>
              <p className="text-[13.5px] text-[#7C8299] mt-[8px]">
                Sign in to access your HR admin workspace.
              </p>
            </div>

            <Suspense fallback={null}>
              <IdleLogoutNotice />
            </Suspense>

            <form action={formAction} className="mt-[28px] space-y-[15px]">
              <div>
                <label htmlFor="admin-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full rounded-full border border-[#DDE1EC] bg-white px-[20px] py-[13px] text-[14px] text-[#161822] placeholder:text-[#9AA0B5] focus:border-[#4B4AEF] focus:ring-2 focus:ring-[#4B4AEF]/15 outline-none transition-all"
                />
              </div>

              <div className="relative">
                <label htmlFor="admin-password" className="sr-only">
                  Password
                </label>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-full border border-[#DDE1EC] bg-white pl-[20px] pr-[46px] py-[13px] text-[14px] text-[#161822] placeholder:text-[#9AA0B5] focus:border-[#4B4AEF] focus:ring-2 focus:ring-[#4B4AEF]/15 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-[16px] top-1/2 -translate-y-1/2 text-[#9AA0B5] hover:text-[#52586D] p-[4px] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-[16px] h-[16px]" />
                  ) : (
                    <Eye className="w-[16px] h-[16px]" />
                  )}
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowForgotNote((prev) => !prev)}
                  className="text-[12.5px] font-medium text-[#5B5CF0] hover:text-[#4B4AEF] text-right block w-full pr-[8px] transition-colors"
                >
                  Forgot password?
                </button>
                {showForgotNote && (
                  <p className="mt-[8px] rounded-xl bg-[#F7F8FC] border border-[#ECEEF4] px-[14px] py-[10px] text-[12px] text-[#52586D] leading-relaxed">
                    Please contact your Virtus HR administrator to reset access.
                  </p>
                )}
              </div>

              {state?.error && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200/80 text-red-700 text-[12.5px] px-4 py-2.5 rounded-2xl"
                >
                  {state.error}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-full bg-[#4B4AEF] hover:bg-[#3F3EE0] disabled:opacity-70 disabled:cursor-not-allowed text-white text-[14.5px] font-semibold py-[13.5px] mt-[6px] shadow-[0_10px_24px_-8px_rgba(75,74,239,0.55)] transition-all cursor-pointer"
              >
                {isPending ? "Signing in..." : "Login"}
              </button>
            </form>

            <footer className="mt-[30px] pt-[22px] border-t border-[#F1F3F9] text-center space-y-[8px]">
              <p className="text-[12px] text-[#9AA0B5]">
                Authorized Virtus HR personnel only
              </p>
              <Link
                href="/"
                className="text-[12.5px] font-medium text-[#7C8299] hover:text-[#4B4AEF] transition-colors inline-block"
              >
                &larr; Back to Virtus HR website
              </Link>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
