"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, LogOut, Mail, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { SUPPORT_MAILTO } from "@/lib/support";
import {
  updateProfile,
  updateSharePresence,
  updateTimezone,
} from "@/lib/mutations";
import { isUsernameAvailable } from "@/lib/client-queries";
import type { Profile } from "@/lib/database.types";
import PalettePicker from "@/components/PalettePicker";
import ThemeToggle from "@/components/ThemeToggle";
import Toggle from "@/components/Toggle";

// Settings page form (Step 12): edit display name / username / bio, sign out.
// Writes go through the browser client (`updateProfile`) — RLS scopes the update
// to your own row. Username keeps onboarding's `23505` handling and adds a live
// availability check so a clash is caught before submit. Timezone is auto-detected
// from the browser (no manual picker): we silently correct the stored zone on load
// if the device's differs, and show it read-only.

const USERNAME_RE = /^[a-z0-9_]{3,20}$/; // mirrors the DB check
const NAME_MAX = 50;
const BIO_MAX = 160;

type Availability = "idle" | "checking" | "available" | "taken";

const inputClass =
  "w-full rounded-[10px] border-[0.5px] border-border bg-well px-3 py-2.5 text-[13px] text-foreground placeholder:text-muted outline-none transition-colors focus:border-accent disabled:opacity-60";
const labelClass = "text-[12px] font-medium text-muted";

export default function SettingsForm({ profile }: { profile: Profile }) {
  const router = useRouter();

  const [displayName, setDisplayName] = useState(profile.display_name);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio ?? "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [availability, setAvailability] = useState<Availability>("idle");
  const [signingOut, setSigningOut] = useState(false);

  // Optimistic, reverts on error. The refresh re-reads the viewer in the app
  // shell, so sharing starts or stops right away.
  const [sharePresence, setSharePresence] = useState(profile.share_presence);
  const [privacyError, setPrivacyError] = useState(false);

  async function changeSharePresence(next: boolean) {
    setSharePresence(next);
    setPrivacyError(false);
    const { error: err } = await updateSharePresence(profile.id, next);
    if (err) {
      console.error("updateSharePresence:", err.message);
      setSharePresence(!next);
      setPrivacyError(true);
      return;
    }
    router.refresh();
  }

  // Auto-correct the stored timezone to the device's, silently. Runs once on load
  // (and after the refresh, when stored === detected, the guard makes it a no-op,
  // so there's no loop). No setState here keeps the effect lint-clean.
  useEffect(() => {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!detected || detected === profile.timezone) return;
    let cancelled = false;
    void (async () => {
      const { error: tzError } = await updateTimezone(profile.id, detected);
      if (!cancelled && !tzError) router.refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [profile.id, profile.timezone, router]);

  // Live username availability: debounced, only when the handle is a valid change
  // from the current one. All setState happens inside the timeout/async callback,
  // never synchronously in the effect body (avoids react-hooks/set-state-in-effect).
  const handle = username.trim().toLowerCase();
  const usernameChanged = handle !== profile.username;
  const usernameValid = USERNAME_RE.test(handle);

  useEffect(() => {
    if (!usernameChanged || !usernameValid) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      setAvailability("checking");
      const free = await isUsernameAvailable(handle, profile.id);
      if (!cancelled) setAvailability(free ? "available" : "taken");
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [handle, usernameChanged, usernameValid, profile.id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const name = displayName.trim();
    const trimmedBio = bio.trim();

    if (name.length < 1 || name.length > NAME_MAX) {
      setError("Display name must be 1–50 characters.");
      return;
    }
    if (!USERNAME_RE.test(handle)) {
      setError(
        "Username must be 3–20 characters: lowercase letters, numbers, or underscores.",
      );
      return;
    }
    if (availability === "taken") {
      setError("That username is taken. Try another.");
      return;
    }
    if (trimmedBio.length > BIO_MAX) {
      setError(`Bio must be ${BIO_MAX} characters or fewer.`);
      return;
    }

    setSaving(true);
    const { error: updateError } = await updateProfile(profile.id, {
      displayName: name,
      username: handle,
      bio: trimmedBio || null,
    });
    setSaving(false);

    if (updateError) {
      setError(
        updateError.code === "23505"
          ? "That username is taken. Try another."
          : "Couldn't save your changes. Please try again.",
      );
      return;
    }

    setSaved(true);
    // Reconcile the navbar/profile (which read username + name from the server).
    router.refresh();
  }

  async function signOut() {
    setSigningOut(true);
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Profile */}
      <form
        onSubmit={save}
        noValidate
        className="flex flex-col gap-4 rounded-[12px] border-[0.5px] border-border bg-card p-5"
      >
        <h2 className="text-[13px] font-medium text-foreground">Profile</h2>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="displayName" className={labelClass}>
            Display name
          </label>
          <input
            id="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={NAME_MAX}
            disabled={saving}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="username" className={labelClass}>
            Username
          </label>
          <div className="flex items-center rounded-[10px] border-[0.5px] border-border bg-well px-3 transition-colors focus-within:border-accent">
            <span aria-hidden className="text-[13px] text-muted">
              @
            </span>
            <input
              id="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                // Reset until the debounced check re-runs, so a stale "available"
                // never lingers on a freshly-typed handle.
                setAvailability("idle");
              }}
              autoComplete="off"
              spellCheck={false}
              disabled={saving}
              className="w-full bg-transparent py-2.5 pl-1 text-[13px] text-foreground outline-none disabled:opacity-60"
            />
            {usernameChanged && usernameValid && (
              <span aria-hidden className="pl-2">
                {availability === "checking" && (
                  <Loader2 size={14} className="animate-spin text-muted" />
                )}
                {availability === "available" && (
                  <Check size={14} className="text-accent" />
                )}
                {availability === "taken" && (
                  <X size={14} className="text-danger" />
                )}
              </span>
            )}
          </div>
          <p
            aria-live="polite"
            className={`text-[11px] ${
              usernameChanged && availability === "taken"
                ? "text-danger"
                : usernameChanged && availability === "available"
                  ? "text-accent"
                  : "text-muted"
            }`}
          >
            {usernameChanged && availability === "taken"
              ? "That username is taken. Try another."
              : usernameChanged && availability === "available"
                ? `@${handle} is available.`
                : "Lowercase letters, numbers, underscores. 3–20 characters. Changing it changes your profile URL."}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="bio" className={labelClass}>
            Bio
          </label>
          <textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={BIO_MAX}
            rows={3}
            disabled={saving}
            placeholder="A line about what you're focusing on."
            className={`${inputClass} resize-none`}
          />
          <p className="text-right text-[10px] tabular-nums text-muted">
            {bio.length}/{BIO_MAX}
          </p>
        </div>

        {/* Timezone is auto-detected from the device — shown read-only. */}
        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Timezone</span>
          <div className="flex items-center justify-between rounded-[10px] border-[0.5px] border-border bg-well px-3 py-2.5">
            <span className="text-[13px] text-foreground">{profile.timezone}</span>
            <span className="text-[11px] text-muted">From your device</span>
          </div>
          <p className="text-[11px] text-muted">
            Sets your day boundary for streaks and daily focus totals. Updated
            automatically from your device.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-[12px] text-danger">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving || availability === "checking"}
            className="cursor-pointer rounded-[20px] bg-accent px-4 py-2 text-[13px] font-medium text-on-accent transition-colors hover:bg-accent-strong disabled:cursor-default disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
          {saved && !saving && (
            <span className="text-[12px] text-accent">Saved</span>
          )}
        </div>
      </form>

      {/* Help & support */}
      <section className="flex flex-col gap-3 rounded-[12px] border-[0.5px] border-border bg-card p-5">
        <h2 className="text-[13px] font-medium text-foreground">Help & support</h2>
        <p className="text-[12px] text-muted">
          Found a bug or have a question? Email me — I read everything.
        </p>
        <a
          href={SUPPORT_MAILTO}
          className="inline-flex w-fit items-center gap-2 rounded-[10px] border-[0.5px] border-border bg-well px-3.5 py-2 text-[13px] text-muted transition-colors hover:text-foreground"
        >
          <Mail size={14} aria-hidden />
          Contact support
        </a>
      </section>

      {/* Privacy. Hidden until the database has the setting (undefined). */}
      {sharePresence !== undefined && (
        <section className="flex flex-col gap-3 rounded-[12px] border-[0.5px] border-border bg-card p-5">
          <h2 className="text-[13px] font-medium text-foreground">Privacy</h2>
          <Toggle
            label="Show friends when I'm focusing"
            checked={sharePresence}
            onChange={(v) => void changeSharePresence(v)}
          />
          <p className="text-[12px] leading-relaxed text-muted">
            People who follow you see that your timer is running and for how
            long, never what you&apos;re studying.
          </p>
          {privacyError && (
            <p role="alert" className="text-[12px] text-danger">
              Couldn&apos;t save that. Try again.
            </p>
          )}
        </section>
      )}

      {/* Appearance: saved on this device, applies straight away */}
      <section className="flex flex-col gap-3 rounded-[12px] border-[0.5px] border-border bg-card p-5">
        <h2 className="text-[13px] font-medium text-foreground">Appearance</h2>
        <div className="flex max-w-[320px] flex-col gap-3">
          <PalettePicker />
          <ThemeToggle />
        </div>
        <p className="text-[12px] text-muted">
          System follows your device. Saved on this device only.
        </p>
      </section>

      {/* Account */}
      <section className="flex flex-col gap-4 rounded-[12px] border-[0.5px] border-border bg-card p-5">
        <h2 className="text-[13px] font-medium text-foreground">Account</h2>

        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-[10px] border-[0.5px] border-border bg-well px-3.5 py-2 text-[13px] text-muted transition-colors hover:text-foreground disabled:opacity-60"
        >
          <LogOut size={14} aria-hidden />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </section>
    </div>
  );
}
