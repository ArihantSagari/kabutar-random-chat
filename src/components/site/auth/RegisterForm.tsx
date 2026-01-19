"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { API_BASE_URL } from "@/lib/config";

type UsernameStatus =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "invalid"
  | "error";

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [username, setUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [usernameMessage, setUsernameMessage] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

  // Password rules
  const rules = useMemo(() => {
    return [
      { label: "At least 8 characters", ok: password.length >= 8 },
      { label: "One uppercase letter", ok: /[A-Z]/.test(password) },
      { label: "One number", ok: /[0-9]/.test(password) },
      { label: "One special character", ok: /[^A-Za-z0-9]/.test(password) },
    ];
  }, [password]);

  const strongPassword = rules.every((r) => r.ok);

  // Normalize username
  const normalizedUsername = useMemo(() => {
    return username.trim().toLowerCase();
  }, [username]);

  // Username format validation
  const usernameFormatOk = useMemo(() => {
    if (normalizedUsername.length < 3) return false;
    if (normalizedUsername.length > 20) return false;
    return /^[a-z0-9_]+$/.test(normalizedUsername);
  }, [normalizedUsername]);

  // Email validation
  const emailOk = useMemo(() => {
    const e = email.trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  }, [email]);

  // Final Submit Validation
  const canSubmit =
    !loading &&
    usernameFormatOk &&
    usernameStatus === "available" &&
    emailOk &&
    strongPassword &&
    agree;

  // Debounced username availability check (backend)
  useEffect(() => {
    setError(null);

    if (!normalizedUsername) {
      setUsernameStatus("idle");
      setUsernameMessage("");
      return;
    }

    if (!usernameFormatOk) {
      setUsernameStatus("invalid");
      setUsernameMessage("Use 3–20 characters (letters, numbers, underscore).");
      return;
    }

    setUsernameStatus("checking");
    setUsernameMessage("Checking availability...");

    const currentRequestId = ++requestIdRef.current;

    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/v1/auth/username-available?username=${encodeURIComponent(
            normalizedUsername
          )}`,
          { method: "GET" }
        );

        if (currentRequestId !== requestIdRef.current) return;

        if (!res.ok) {
          setUsernameStatus("error");
          setUsernameMessage("Could not check username right now.");
          return;
        }

        const data = (await res.json()) as { available: boolean };

        if (data.available) {
          setUsernameStatus("available");
          setUsernameMessage("Username is available ✔");
        } else {
          setUsernameStatus("taken");
          setUsernameMessage("That username is taken. Try another.");
        }
      } catch {
        if (currentRequestId !== requestIdRef.current) return;
        setUsernameStatus("error");
        setUsernameMessage("Network error. Please try again.");
      }
    }, 600);

    return () => clearTimeout(t);
  }, [normalizedUsername, usernameFormatOk]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Extra protection (even if button is disabled)
    if (!canSubmit) {
      setError("Please complete all fields correctly.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: normalizedUsername,
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setError(err?.message || "Registration failed. Please try again.");
        setLoading(false);
        return;
      }

      setLoading(false);
      setError(null);

      window.location.href = "/login";
    } catch {
      setLoading(false);
      setError("Network error. Please try again.");
    }
  }

  return (
    <Card className="rounded-3xl shadow-sm">
      <CardContent className="p-6 md:p-8">
        <div>
          <h2 className="text-2xl font-bold">Create account</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Pick a username. Join Kabutar. Start chatting like a main character.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {/* Username */}
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>

            <div className="relative">
              <Input
                id="username"
                placeholder="e.g. arihant_08"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-11 pr-11"
              />

              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {usernameStatus === "checking" && (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                )}
                {usernameStatus === "available" && (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {(usernameStatus === "taken" ||
                  usernameStatus === "invalid" ||
                  usernameStatus === "error") && (
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>

            {usernameMessage && (
              <p className="text-xs text-muted-foreground">{usernameMessage}</p>
            )}

            <p className="text-xs text-muted-foreground">
              Tip: Keep it simple. Your username becomes your identity in chat.
            </p>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11"
            />
            {!emailOk && email.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Please enter a valid email address.
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>

            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a strong password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="mt-3 rounded-2xl border p-4">
              <p className="text-sm font-semibold">Password checklist</p>

              <div className="mt-3 space-y-2">
                {rules.map((r) => (
                  <div key={r.label} className="flex items-center gap-2 text-sm">
                    {r.ok ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span
                      className={r.ok ? "text-foreground" : "text-muted-foreground"}
                    >
                      {r.label}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-xs text-muted-foreground">
                Please don’t use{" "}
                <span className="font-medium text-foreground">password123</span>.
                Kabutar will cry.
              </p>
            </div>
          </div>

          {/* Agree */}
          <div className="flex items-start gap-2">
            <Checkbox
              checked={agree}
              onCheckedChange={(v) => setAgree(Boolean(v))}
            />
            <p className="text-sm text-muted-foreground leading-relaxed">
              I agree to Kabutar{" "}
              <Link
                href="/terms"
                className="font-medium text-foreground hover:underline"
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-medium text-foreground hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          {error && (
            <div className="rounded-2xl border px-4 py-3 text-sm text-muted-foreground">
              {error}
            </div>
          )}

          {!canSubmit && (
            <p className="text-xs text-muted-foreground">
              Complete all fields correctly to enable “Create account”.
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full"
            disabled={!canSubmit}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </Button>

          <div className="relative py-2">
            <Separator />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-3 text-xs text-muted-foreground">
              OR
            </span>
          </div>

          <Button
            type="button"
            size="lg"
            variant="outline"
            className="h-11 w-full"
          >
            Continue with Google
          </Button>

          <p className="pt-2 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground hover:underline"
            >
              Login
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
