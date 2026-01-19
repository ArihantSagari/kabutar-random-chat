import Navbar from "@/components/site/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-md px-4 py-14">
        <Card className="rounded-3xl">
          <CardContent className="p-6 md:p-8">
            <h1 className="text-2xl font-bold">Forgot password</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your email. If it exists, we’ll send reset instructions.
              (We won’t expose anything. We’re classy like that.)
            </p>

            <div className="mt-6 space-y-2">
              <Label>Email</Label>
              <Input placeholder="you@example.com" className="h-11" />
            </div>

            <Button className="mt-6 h-11 w-full" size="lg">
              Send reset link
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
