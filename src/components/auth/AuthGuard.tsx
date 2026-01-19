"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("kabutar_token");
    if (!token) {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-6xl items-center justify-center px-4">
        <div className="rounded-3xl border bg-background p-6 text-center shadow-sm">
          <p className="text-base font-semibold">Opening Kabutar…</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Verifying session securely.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
