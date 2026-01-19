import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

function Avatar({ letter }: { letter: "A" | "J" }) {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold">
      {letter}
    </div>
  );
}

export default function ChatMock() {
  return (
    <div className="md:sticky md:top-24">
      <Card className="rounded-3xl shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Live Chat Preview</p>
            <Badge variant="outline">Smooth & real-time</Badge>
          </div>

          <Separator className="my-4" />

          {/* Static Chat Area */}
          <div className="h-[360px] overflow-hidden rounded-2xl border">
            <div className="h-full overflow-y-auto p-4">
              <div className="space-y-3">
                {/* J (Stranger) */}
                <div className="flex items-end gap-2">
                  <Avatar letter="J" />
                  <div className="max-w-[78%] rounded-2xl border px-4 py-2 text-sm">
                    Hey! Kabutar matched us instantly 😄
                  </div>
                </div>

                {/* A (Me) */}
                <div className="flex justify-end gap-2">
                  <div className="max-w-[78%] rounded-2xl bg-foreground px-4 py-2 text-sm text-background">
                    Nice! So… tea or coffee?
                  </div>
                  <Avatar letter="A" />
                </div>

                {/* J */}
                <div className="flex items-end gap-2">
                  <Avatar letter="J" />
                  <div className="max-w-[78%] rounded-2xl border px-4 py-2 text-sm">
                    Tea. Coffee makes me type like I’m hacking NASA.
                  </div>
                </div>

                {/* A */}
                <div className="flex justify-end gap-2">
                  <div className="max-w-[78%] rounded-2xl bg-foreground px-4 py-2 text-sm text-background">
                    Perfect. Kabutar is officially my new favorite app.
                  </div>
                  <Avatar letter="A" />
                </div>

                {/* J */}
                <div className="flex items-end gap-2">
                  <Avatar letter="J" />
                  <div className="max-w-[78%] rounded-2xl border px-4 py-2 text-sm">
                    Same. Less awkward, more vibes ✨
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Static Input */}
          <div className="mt-4 rounded-2xl border px-4 py-3 text-sm text-muted-foreground">
            Type here… (Kabutar won’t judge your “hii”.)
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
