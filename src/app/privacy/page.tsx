import Navbar from "@/components/site/Navbar";

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-3xl font-bold">Privacy Policy</h1>
        <p className="mt-3 text-muted-foreground">
          We respect your privacy. Kabutar is built to keep things simple, safe, and transparent.
        </p>
      </main>
    </>
  );
}
