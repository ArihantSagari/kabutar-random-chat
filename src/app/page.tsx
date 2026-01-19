import Link from "next/link";
import Navbar from "@/components/site/Navbar";
import ChatMock from "@/components/site/ChatMock";
import TypingLine from "@/components/site/TypingLine";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen">
        {/* HERO */}
        
        <section className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            {/* Left */}
            <div>
              <Badge variant="secondary" className="mb-4">
                Random chat • Real-time • Safe
              </Badge>

              <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
                Meet strangers.
                <br />
                Make friends.
                <br />
                Don’t be boring.
              </h1>

              <p className="mt-5 text-base leading-relaxed text-muted-foreground md:text-lg">
                Kabutar is a modern random chat app where you can talk to new people instantly.
                No awkward bios. No “hey” loops. Just real conversations — fast, fun, and smooth.
              </p>
              <TypingLine />


              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link href="/register" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto">
                    Start chatting (free)
                  </Button>
                </Link>

                <Link href="/how-it-works" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    How it works
                  </Button>
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span>✔ Anonymous start</span>
                <span>✔ Report & block</span>
                <span>✔ Mobile friendly</span>
                <span>✔ No drama (mostly)</span>
              </div>
            </div>

            {/* Right */}
            <div className="md:pl-6">
              <ChatMock />
            </div>
          </div>
        </section>

        {/* TRUST / FEATURES */}
        <section className="mx-auto max-w-6xl px-4 pb-14">
          <div className="mb-8">
            <h2 className="text-2xl font-bold md:text-3xl">
              Built for real humans (and real traffic)
            </h2>
            <p className="mt-2 text-muted-foreground">
              Kabutar is designed like a proper product — fast UX, safe community, and SEO-ready pages.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="rounded-3xl">
              <CardContent className="p-6">
                <p className="text-sm font-semibold">Instant Matching</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Tap “Start” and Kabutar finds someone fast. No loading forever like your old laptop.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardContent className="p-6">
                <p className="text-sm font-semibold">Smooth Real-time Chat</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  WebSocket based chat that feels instant. Your message won’t arrive tomorrow.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardContent className="p-6">
                <p className="text-sm font-semibold">Safety Tools</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Report, block, and move on. Kabutar supports a clean and respectful experience.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CTA STRIP */}
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <Card className="rounded-3xl">
            <CardContent className="p-8 md:p-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-2xl font-bold">
                    Your next conversation is one click away.
                  </h3>
                  <p className="mt-2 text-muted-foreground">
                    Start random chat now. If it gets weird, hit “Next”. Kabutar understands.
                  </p>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
                  <Link href="/register" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto">
                      Register
                    </Button>
                  </Link>
                  <Link href="/login" className="w-full sm:w-auto">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      Login
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* FOOTER */}
        <footer className="border-t">
          <div className="mx-auto max-w-6xl px-4 py-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} Kabutar. Built for conversations, not boredom.
              </p>

              <div className="flex flex-wrap gap-4 text-sm">
                <Link className="text-muted-foreground hover:text-foreground" href="/privacy">
                  Privacy
                </Link>
                <Link className="text-muted-foreground hover:text-foreground" href="/terms">
                  Terms
                </Link>
                <Link className="text-muted-foreground hover:text-foreground" href="/safety">
                  Safety
                </Link>
                <Link className="text-muted-foreground hover:text-foreground" href="/how-it-works">
                  How it works
                </Link>
              </div>
            </div>

            <Separator className="my-6" />

            <p className="text-xs text-muted-foreground leading-relaxed">
              Kabutar is a random chat platform. Please be respectful. We do not support harmful behavior.
              If you see something wrong, report it. If someone is annoying, block them. If you’re bored, “Next”.
              That’s basically the Kabutar lifestyle.
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}
