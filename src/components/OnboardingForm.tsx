"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { completeOnboarding } from "@/lib/mutations";
import { isUsernameAvailable } from "@/lib/client-queries";

// Mirror of the DB constraint (profiles.username check). Client-side validation
// is for fast feedback only; the database remains the source of truth.
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

type Availability = "idle" | "checking" | "available" | "taken";

export default function OnboardingForm({
  userId,
  initialDisplayName,
}: {
  userId: string;
  initialDisplayName: string;
}) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState<Availability>("idle");

  const handle = username.trim().toLowerCase();
  const usernameValid = USERNAME_RE.test(handle);

  // Live availability: debounced, only for a valid handle. setState stays inside
  // the timeout/async callback (no react-hooks/set-state-in-effect violation).
  useEffect(() => {
    if (!usernameValid) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      setAvailability("checking");
      const free = await isUsernameAvailable(handle);
      if (!cancelled) setAvailability(free ? "available" : "taken");
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [handle, usernameValid]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const name = displayName.trim();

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
    if (name.length < 1 || name.length > 50) {
      setError("Display name must be 1–50 characters.");
      return;
    }

    // Auto-detect the timezone here so streak/day-boundary math is correct from
    // day one — there's no manual picker anywhere in the app.
    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";

    setLoading(true);
    const { error: updateError } = await completeOnboarding(
      userId,
      handle,
      name,
      timezone,
    );

    if (updateError) {
      // 23505 = unique_violation → the handle is already taken.
      if (updateError.code === "23505") {
        setError("That username is taken. Try another.");
      } else {
        setError("Something went wrong. Please try again.");
      }
      setLoading(false);
      return;
    }

    router.replace("/feed");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label
          htmlFor="username"
          className="text-sm font-medium text-muted"
        >
          Username
        </label>
        <div className="flex items-center rounded-xl border border-border bg-well px-4 transition-colors focus-within:border-accent focus-within:bg-well">
          <span aria-hidden="true" className="text-muted">
            @
          </span>
          <input
            id="username"
            name="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              // Reset until the debounced check re-runs, so a stale "available"
              // never lingers on a freshly-typed handle.
              setAvailability("idle");
            }}
            disabled={loading}
            autoFocus
            autoComplete="off"
            placeholder="yourhandle"
            className="w-full bg-transparent py-3 pl-1 text-base text-foreground placeholder:text-muted outline-none disabled:opacity-60"
          />
          {usernameValid && (
            <span aria-hidden="true" className="pl-2">
              {availability === "checking" && (
                <Loader2 size={16} className="animate-spin text-muted" />
              )}
              {availability === "available" && (
                <Check size={16} className="text-accent" />
              )}
              {availability === "taken" && (
                <X size={16} className="text-danger" />
              )}
            </span>
          )}
        </div>
        <p
          aria-live="polite"
          className={`text-xs ${
            usernameValid && availability === "taken"
              ? "text-danger"
              : usernameValid && availability === "available"
                ? "text-accent"
                : "text-muted"
          }`}
        >
          {usernameValid && availability === "taken"
            ? "That username is taken. Try another."
            : usernameValid && availability === "available"
              ? `@${handle} is available.`
              : "Lowercase letters, numbers, underscores. 3–20 characters."}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="displayName"
          className="text-sm font-medium text-muted"
        >
          Display name
        </label>
        <input
          id="displayName"
          name="displayName"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          disabled={loading}
          maxLength={50}
          placeholder="Your name"
          className="rounded-xl border border-border bg-well px-4 py-3 text-base text-foreground placeholder:text-muted outline-none transition-colors focus:border-accent focus:bg-well disabled:opacity-60"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || availability === "checking"}
        className="mt-1 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-base font-semibold text-on-accent transition-all hover:bg-accent-strong hover:scale-[1.02] disabled:cursor-default disabled:opacity-60 disabled:hover:scale-100"
      >
        {loading ? "Setting up…" : "Claim your handle"}
        {!loading && <span aria-hidden="true">→</span>}
      </button>
    </form>
  );
}
