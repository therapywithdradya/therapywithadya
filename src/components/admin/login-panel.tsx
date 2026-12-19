"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function LoginPanel({ onSuccess }: { onSuccess: () => void }) {
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onSuccess();
      } else {
        setLoginError(data.message || "Invalid passcode.");
      }
    } catch {
      setLoginError("Failed to reach server. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-gradient-to-b from-[#FBF7EF] via-[#FAF0F1] to-[#F1F5EF] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#EBCFD5] bg-[#F9ECEE] p-8 shadow-card">
        <div className="text-center">
          <span className="inline-block rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-pink-700">
            Practitioner Portal
          </span>
          <h1 className="mt-3 font-heading text-2xl font-bold text-ink">
            Dr. Adya Practice Console
          </h1>
          <p className="mt-2 text-sm text-muted">
            Enter your secure passcode to update your profile, events, gallery, and client reviews.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-passcode" className="block text-sm font-medium text-ink">
              Admin Passcode
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-passcode"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-3.5 pr-12 text-ink placeholder:text-muted/60 shadow-xs focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide passcode" : "Show passcode"}
                aria-pressed={showPassword}
                aria-controls="admin-passcode"
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-neutral-500 transition-colors hover:text-pink-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pink-600"
              >
                {showPassword ? (
                  <EyeOff className="size-5" aria-hidden="true" />
                ) : (
                  <Eye className="size-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {loginError && (
            <p className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-lg bg-primary py-2.5 text-center font-semibold text-on-primary shadow-soft transition-all hover:bg-primary-hover disabled:opacity-50"
          >
            {isSaving ? "Verifying..." : "Unlock Dashboard"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Therapy with Dr. Adya Vats • Confidential & Encrypted
        </p>
      </div>
    </div>
  );
}
