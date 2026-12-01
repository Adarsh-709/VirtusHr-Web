"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type OnboardingStatus = "verifying" | "ready" | "success";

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

export default function SetPasswordClient() {
  const router = useRouter();
  const [status, setStatus] = useState<OnboardingStatus>("verifying");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let fallbackTimer: number | null = null;
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session) {
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        setStatus((prev) => (prev === "success" ? prev : "ready"));
      }
    });

    const verifyInviteSession = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const code = searchParams.get("code");
        const hash = window.location.hash.toLowerCase();
        const hasInviteHash =
          hash.includes("access_token=") ||
          hash.includes("type=invite") ||
          hash.includes("type=recovery");

        if (code) {
          const { data, error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(code);
          if (!active) return;
          if (!exchangeError && data.session) {
            setStatus("ready");
            return;
          }
          router.replace("/admin/login");
          return;
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!active) return;

        if (session) {
          setStatus("ready");
          return;
        }

        if (hasInviteHash) {
          // Wait briefly for Supabase client hash processing via onAuthStateChange.
          fallbackTimer = window.setTimeout(() => {
            if (!active) return;
            void supabase.auth.getSession().then(({ data }) => {
              if (!active) return;
              if (data.session) {
                setStatus("ready");
              } else {
                router.replace("/admin/login");
              }
            });
          }, 2500);
          return;
        }

        router.replace("/admin/login");
      } catch {
        if (active) {
          router.replace("/admin/login");
        }
      }
    };

    void verifyInviteSession();

    return () => {
      active = false;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      subscription.unsubscribe();
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(
          updateError.message ||
            "Unable to set your password. Please request a new invitation."
        );
        return;
      }

      setStatus("success");
      window.setTimeout(() => {
        window.location.href = "/admin";
      }, 1500);
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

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
            Welcome Aboard!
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

        {/* Right Column: Floating White Onboarding Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-[430px] bg-white rounded-[28px] px-[32px] sm:px-[44px] py-[44px] shadow-[0_24px_60px_-15px_rgba(20,21,31,0.22)]">
            {status === "verifying" && (
              <div className="py-[48px] flex flex-col items-center text-center space-y-[14px]">
                <Loader2 className="w-[28px] h-[28px] text-[#4B4AEF] animate-spin" />
                <div className="space-y-[4px]">
                  <p className="font-heading text-[18px] font-bold text-[#161822]">
                    Verifying Invitation
                  </p>
                  <p className="text-[13.5px] text-[#7C8299]">
                    Checking your secure onboarding link...
                  </p>
                </div>
              </div>
            )}

            {status === "ready" && (
              <>
                <div className="text-center">
                  <h2 className="font-heading text-[26px] font-bold tracking-[-0.02em] text-[#161822]">
                    Set Your Password
                  </h2>
                  <p className="text-[13.5px] text-[#7C8299] mt-[8px]">
                    Create a password to activate your HR admin workspace.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-[28px] space-y-[15px]">
                  <div className="relative">
                    <label htmlFor="new-password" className="sr-only">
                      New password
                    </label>
                    <input
                      id="new-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="New password (min. 8 characters)"
                      className="w-full rounded-full border border-[#DDE1EC] bg-white pl-[20px] pr-[46px] py-[13px] text-[14px] text-[#161822] placeholder:text-[#9AA0B5] focus:border-[#4B4AEF] focus:ring-2 focus:ring-[#4B4AEF]/15 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-[16px] top-1/2 -translate-y-1/2 text-[#9AA0B5] hover:text-[#52586D] p-[4px] transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-[16px] h-[16px]" />
                      ) : (
                        <Eye className="w-[16px] h-[16px]" />
                      )}
                    </button>
                  </div>

                  <div className="relative">
                    <label htmlFor="confirm-password" className="sr-only">
                      Confirm password
                    </label>
                    <input
                      id="confirm-password"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className="w-full rounded-full border border-[#DDE1EC] bg-white pl-[20px] pr-[46px] py-[13px] text-[14px] text-[#161822] placeholder:text-[#9AA0B5] focus:border-[#4B4AEF] focus:ring-2 focus:ring-[#4B4AEF]/15 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute right-[16px] top-1/2 -translate-y-1/2 text-[#9AA0B5] hover:text-[#52586D] p-[4px] transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-[16px] h-[16px]" />
                      ) : (
                        <Eye className="w-[16px] h-[16px]" />
                      )}
                    </button>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="bg-red-50 border border-red-200/80 text-red-700 text-[12.5px] px-4 py-2.5 rounded-2xl"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-[#4B4AEF] hover:bg-[#3F3EE0] disabled:opacity-70 disabled:cursor-not-allowed text-white text-[14.5px] font-semibold py-[13.5px] mt-[6px] shadow-[0_10px_24px_-8px_rgba(75,74,239,0.55)] transition-all cursor-pointer"
                  >
                    {submitting
                      ? "Activating account..."
                      : "Set Password & Continue"}
                  </button>
                </form>
              </>
            )}

            {status === "success" && (
              <div className="py-[32px] flex flex-col items-center text-center space-y-[14px]">
                <div className="w-[48px] h-[48px] rounded-full bg-[#ECF9F2] text-[#1F7A4D] flex items-center justify-center">
                  <CheckCircle2 className="w-[24px] h-[24px]" />
                </div>
                <div className="space-y-[6px]">
                  <h2 className="font-heading text-[22px] font-bold text-[#161822]">
                    Password Activated
                  </h2>
                  <p className="text-[13.5px] text-[#7C8299]">
                    Your workspace is ready. Redirecting to the Admin Portal...
                  </p>
                </div>
              </div>
            )}

            <footer className="mt-[30px] pt-[22px] border-t border-[#F1F3F9] text-center space-y-[8px]">
              <p className="text-[12px] text-[#9AA0B5]">
                Authorized Virtus HR personnel only
              </p>
              <Link
                href="/admin/login"
                className="text-[12.5px] font-medium text-[#7C8299] hover:text-[#4B4AEF] transition-colors inline-block"
              >
                &larr; Back to Admin Login
              </Link>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
