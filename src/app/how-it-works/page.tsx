import Link from "next/link";
import Navbar from "@/components/site/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function HowItWorksPage() {
  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            How Kabutar works (in human language)
          </h1>
          <p className="mt-4 text-muted-foreground md:text-lg">
            No long tutorials. No boring rules. Just a simple flow that gets you chatting fast.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Card className="rounded-3xl">
            <CardContent className="p-6">
              <p className="text-sm font-semibold">1) Click Start</p>
              <p className="mt-2 text-sm text-muted-foreground">
                You press a button. Kabutar does the heavy lifting. Like a good friend.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl">
            <CardContent className="p-6">
              <p className="text-sm font-semibold">2) Get Matched</p>
              <p className="mt-2 text-sm text-muted-foreground">
                We connect you with someone new instantly. No awkward waiting.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl">
            <CardContent className="p-6">
              <p className="text-sm font-semibold">3) Chat & Decide</p>
              <p className="mt-2 text-sm text-muted-foreground">
                If it’s fun → keep talking. If it’s weird → hit “Next”. Kabutar won’t judge.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/register" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto">
              Start now
            </Button>
          </Link>
          <Link href="/" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Back to Home
            </Button>
          </Link>
        </div>

        <div className="mt-12 max-w-3xl text-sm text-muted-foreground leading-relaxed">
          <p>
            Pro tip: If you start a chat with “hii”, Kabutar will still allow it…
            but we strongly recommend adding at least one interesting sentence.
          </p>
        </div>
      </main>
    </>
  );
}
