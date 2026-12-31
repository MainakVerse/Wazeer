"use client";

import { ArrowRight, Eye, EyeOff, LoaderCircle, Lock, LogOut, Mail, User, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/hero/primitives";
import type { User as Account } from "@/types/user";

type Mode = "signup" | "login";

const MODES: [Mode, string][] = [["signup", "Sign Up"], ["login", "Log In"]];

const COPY = {
  signup: { title: "Create your account", sub: "Start delivering with AI in one unified platform.", cta: "Create Account", ask: "Already have an account?", other: "Log in" },
  login: { title: "Welcome back", sub: "Log in to pick up where your team left off.", cta: "Log In", ask: "New to Wazeer?", other: "Sign up" },
};

function Field({ icon: Icon, label, children, ...input }: {
  icon: LucideIcon; label: string; children?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block pb-3.5">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <span className="flex items-center gap-2.5 rounded-full border border-[#b4c6ec] bg-white/80 px-4 transition focus-within:border-[#0a55f5] focus-within:ring-4 focus-within:ring-sky-300/50">
        <Icon size={18} color="#0a55f5" aria-hidden />
        <input required className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#7b88b0]" {...input} />
        {children}
      </span>
    </label>
  );
}

export function AuthModal({ open, onClose, user, onUser }: {
  open: boolean; onClose: () => void; user: Account | null; onUser: (user: Account | null) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [mode, setMode] = useState<Mode>("signup");
  const [reveal, setReveal] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";
  const t = COPY[mode];

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  function switchMode(next: Mode) {
    setMode(next);
    setNotice("");
  }

  function handleClose() {
    form.current?.reset();
    setReveal(false);
    setNotice("");
    onClose();
  }

  async function send(path: string, body?: object) {
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/auth/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) setNotice(data.error);
      // A full load, so the dashboard is rendered with the new session cookie.
      else if (data.user) return window.location.assign("/dashboard");
      else onUser(null);
    } catch {
      setNotice("Could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  function submit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!busy) send(mode, Object.fromEntries(new FormData(e.currentTarget)));
  }

  return (
    <dialog
      ref={dialog}
      onClose={handleClose}
      // The panel fills the dialog, so a press on the dialog itself is the backdrop.
      onMouseDown={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-labelledby="auth-title"
      className="auth-modal m-auto max-h-[calc(100dvh-1.5rem)] w-[min(440px,calc(100vw-1.5rem))] overflow-y-auto rounded-[32px] p-0 text-[#0a1240]"
    >
      <div className="relative p-6 sm:p-8">
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="absolute right-4 top-4 cursor-pointer rounded-full p-2 transition hover:rotate-90 hover:bg-white focus-visible:outline-4 focus-visible:outline-sky-300">
          <X size={20} aria-hidden />
        </button>

        <div className="flex items-center gap-2.5">
          <span className="relative h-[22px] w-10">
            <Mark x={0} y={0} w={40} />
          </span>
          <span className="font-heading text-xl font-semibold">Wazeer</span>
        </div>

        {user ? (
          <div className="auth-swap mt-6">
            <h2 id="auth-title" className="font-heading text-2xl font-bold">You’re signed in</h2>
            <p className="mt-2 break-words text-sm text-[#44507a]">
              <span className="block text-base font-semibold text-[#0a1240]">{user.name}</span>
              {user.email}
            </p>
            <Link href="/dashboard" className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-[#0a55f5] font-semibold text-white transition hover:bg-[#0a4ae0] focus-visible:outline-4 focus-visible:outline-sky-300">
              Open dashboard <ArrowRight size={18} aria-hidden />
            </Link>
            <button type="button" disabled={busy} onClick={() => send("logout")} className="mt-3 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#b4c6ec] font-semibold transition hover:bg-white focus-visible:outline-4 focus-visible:outline-sky-300 disabled:opacity-60">
              <LogOut size={18} aria-hidden /> Log out
            </button>
            <p role="status" className="mt-3 text-center text-sm font-medium text-[#c0182b] empty:mt-0">{notice}</p>
          </div>
        ) : (
          <>
        <div className="relative mt-5 grid grid-cols-2 rounded-full bg-white/70 p-1 shadow-[inset_0_0_0_1.5px_#b4c6ec]">
          <span
            aria-hidden
            className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#0a55f5] shadow-[0_6px_16px_rgba(10,85,245,.35)] transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] motion-reduce:transition-none ${signup ? "" : "translate-x-full"}`}
          />
          {MODES.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => switchMode(value)}
              className={`relative cursor-pointer rounded-full py-2 text-sm font-semibold transition-colors focus-visible:outline-4 focus-visible:outline-sky-300 ${mode === value ? "text-white" : "hover:text-[#0a55f5]"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div key={mode} className="auth-swap mt-5">
          <h2 id="auth-title" className="font-heading text-2xl font-bold">{t.title}</h2>
          <p className="mt-1 text-sm text-[#44507a]">{t.sub}</p>
        </div>

        <form ref={form} onSubmit={submit} className="mt-5">
          {/* Name row collapses in login mode; negative margin keeps focus rings unclipped. */}
          <div
            inert={!signup}
            className={`-mx-1 grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${signup ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
          >
            <div className="overflow-hidden px-1">
              <Field icon={User} label="Full name" name="name" autoComplete="name" placeholder="Your name" disabled={!signup} />
            </div>
          </div>
          <Field icon={Mail} label="Work email" name="email" type="email" autoComplete="email" placeholder="you@company.com" />
          <Field
            icon={Lock}
            label="Password"
            name="password"
            type={reveal ? "text" : "password"}
            autoComplete={signup ? "new-password" : "current-password"}
            minLength={signup ? 8 : undefined}
            maxLength={128}
            placeholder={signup ? "At least 8 characters" : "Your password"}
          >
            <button type="button" onClick={() => setReveal(!reveal)} aria-label={reveal ? "Hide password" : "Show password"} className="cursor-pointer rounded-full p-1 text-[#44507a] hover:text-[#0a55f5] focus-visible:outline-2 focus-visible:outline-sky-400">
              {reveal ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
            </button>
          </Field>

          <button type="submit" disabled={busy} className="group disabled:pointer-events-none disabled:opacity-60 mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0a55f5] font-semibold text-white shadow-[0_14px_34px_rgba(0,20,100,.28)] transition hover:-translate-y-0.5 hover:bg-[#0a4ae0] focus-visible:outline-4 focus-visible:outline-sky-300">
            {t.cta}
            {busy ? (
              <LoaderCircle size={19} aria-hidden className="animate-spin" />
            ) : (
              <ArrowRight size={19} aria-hidden className="transition-transform group-hover:translate-x-1" />
            )}
          </button>
          <p role="status" className="mt-3 text-center text-sm font-medium text-[#c0182b] empty:mt-0">{notice}</p>
        </form>

        <p className="mt-3 text-center text-sm text-[#44507a]">
          {t.ask}{" "}
          <button type="button" onClick={() => switchMode(signup ? "login" : "signup")} className="cursor-pointer font-semibold text-[#0a55f5] hover:underline">
            {t.other}
          </button>
        </p>
          </>
        )}
      </div>
    </dialog>
  );
}
