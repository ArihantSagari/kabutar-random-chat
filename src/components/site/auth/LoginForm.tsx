"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/config";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [identifier, setIdentifier] = useState(""); // username OR email
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return !loading && identifier.trim().length > 0 && password.trim().length > 0;
  }, [loading, identifier, password]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      setError("Please enter your username/email and password.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setError(err?.message || "Login failed. Please try again.");
        setLoading(false);
        return;
      }

      const data = (await res.json()) as {
        userId: number;
        username: string;
        token: string;
      };

      // TEMP storage (later we move to HttpOnly cookies)
      localStorage.setItem("kabutar_token", data.token);
      localStorage.setItem("kabutar_username", data.username);

      setLoading(false);
      setError(null);

      window.location.href = "/chat";
    } catch {
      setLoading(false);
      setError("Network error. Please try again.");
    }
  }

  return (
    <Card className="rounded-3xl shadow-sm">
      <CardContent className="p-6 md:p-8">
        <div>
          <h2 className="text-2xl font-bold">Login</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome back. Kabutar missed you (a little).
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="identifier">Username or Email</Label>
            <Input
              id="identifier"
              type="text"
              placeholder="e.g. arihant_08 or you@gmail.com"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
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
          </div>

          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox />
              Remember me
            </label>

            <Link
              href="/forgot-password"
              className="text-sm font-medium hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {error && (
            <div className="rounded-2xl border px-4 py-3 text-sm text-muted-foreground">
              {error}
            </div>
          )}

          {!canSubmit && (
            <p className="text-xs text-muted-foreground">
              Enter your username/email and password to enable Login.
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
                Logging in...
              </>
            ) : (
              "Login"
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
            New here?{" "}
            <Link
              href="/register"
              className="font-medium text-foreground hover:underline"
            >
              Create an account
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
