"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import PatternWaves from "@/components/ui/PatternWaves";

const GoogleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s12-5.373 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-2.641-.21-5.236-.611-7.743z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.022 35.026 44 30.038 44 24c0-2.641-.21-5.236-.611-7.743z" />
  </svg>
);

const GlassInputWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl border border-slate-200/90 bg-slate-50/75 transition-all focus-within:border-[#EC4899]/60 focus-within:bg-white focus-within:ring-4 focus-within:ring-[#EC4899]/10">
    {children}
  </div>
);

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create account");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = () => {
    alert("Google authentication is being configured. Please sign up with your email and password.");
  };

  return (
    <div className="relative min-h-screen w-full bg-background">
      {/* Top Navigation Back Link */}
      <div className="absolute top-5 left-5 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-background/80 hover:bg-foreground/10 border border-border backdrop-blur-md text-xs font-medium text-foreground/80 hover:text-foreground transition-all shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#DB2777]" />
          <span>Back to <span className="text-[#061124] font-bold">GotYourSocials</span></span>
        </Link>
      </div>

      <div className="h-[100dvh] flex flex-col md:flex-row font-sans w-[100dvw] overflow-hidden bg-background text-foreground">
        {/* Left column: sign-up form */}
        <section className="flex-1 flex items-center justify-center p-6 md:p-8 overflow-y-auto">
          <div className="w-full max-w-md">
            <div className="flex flex-col gap-6">
              {/* Branding and Title */}
              <div className="space-y-3">
                <Link href="/" className="inline-flex items-center mb-1">
                  <img
                    src="/brand/logo-primary.png"
                    alt="GotYourSocials"
                    className="h-9 w-auto object-contain"
                  />
                </Link>
                <div className="font-bold tracking-tight text-foreground text-3xl md:text-4xl">
                  Create your <span className="text-gradient">Account</span>
                </div>
                <p className="text-muted-foreground text-sm">
                  Marketing Without Multitasking — WhatsApp Cloud API, Meta Social &amp; Email.
                </p>
              </div>

              {error && (
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-400 text-xs font-medium">
                  {error}
                </div>
              )}

              <form className="space-y-4 md:space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-muted-foreground">Email Address</label>
                  <GlassInputWrapper>
                    <input
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-transparent text-sm p-4 rounded-2xl focus:outline-none"
                    />
                  </GlassInputWrapper>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-muted-foreground">Password</label>
                  <GlassInputWrapper>
                    <div className="relative">
                      <input
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full bg-transparent text-sm p-4 pr-12 rounded-2xl focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors" />
                        ) : (
                          <Eye className="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors" />
                        )}
                      </button>
                    </div>
                  </GlassInputWrapper>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group w-full rounded-2xl bg-[#061124] hover:bg-[#0D1F3C] active:scale-[0.99] py-4 font-semibold text-white shadow-lg shadow-[#061124]/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <ArrowRight className="w-4 h-4 text-[#FB923C] group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="relative flex items-center justify-center">
                <span className="w-full border-t border-slate-200/80"></span>
                <span className="px-4 text-xs font-medium uppercase tracking-wider text-slate-400 bg-background absolute">
                  Or continue with
                </span>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignUp}
                className="w-full flex items-center justify-center gap-3 border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 rounded-2xl py-3.5 font-medium text-[#061124] shadow-2xs transition-all cursor-pointer"
              >
                <GoogleIcon />
                Continue with Google
              </button>

              <p className="text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-[#DB2777] hover:text-[#F97316] hover:underline transition-colors font-semibold"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* Right column: interactive WebGL PatternWaves panel */}
        <section className="hidden md:block flex-1 relative p-4">
          <div className="absolute inset-4 rounded-3xl bg-[#061124] shadow-2xl border border-slate-800/80 overflow-hidden">
            <PatternWaves
              preset="silk"
              color="#FB7185"
              backgroundColor="#061124"
              fade="edges"
              fadeSize={0.55}
              interactive
              cursorSize={65}
              cursorStrength={0.75}
              className="w-full h-full"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-[#061124] via-[#061124]/60 to-transparent">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-[11px] font-semibold text-white/90 mb-3">
                <img src="/brand/logo-mark-white.png" alt="" className="w-3.5 h-3.5 object-contain" aria-hidden />
                <span>GotYourSocials Workspace</span>
              </div>
              <p className="text-xl font-bold text-white tracking-tight">
                Marketing Without Multitasking.
              </p>
              <p className="text-xs text-slate-300/85 mt-1 max-w-sm">
                WhatsApp Cloud API broadcasts, Meta social publishing, Reoon email hygiene, and live analytics in one place.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
