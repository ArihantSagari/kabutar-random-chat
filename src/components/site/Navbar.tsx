import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Left: Logo + Name */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/bird.svg"
              alt="Kabutar"
              width={40}
              height={40}
              className="rounded-2xl"
              priority
            />
            <span className="text-lg font-bold tracking-tight">Kabutar</span>
          </Link>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 rounded-2xl border bg-background px-2 py-2 shadow-sm">
            <Link href="/login">
              <Button size="sm" variant="ghost" className="rounded-xl">
                Login
              </Button>
            </Link>

            <Link href="/register">
              <Button size="sm" className="rounded-xl">
                Register
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
