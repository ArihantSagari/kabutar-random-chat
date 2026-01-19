import Navbar from "@/components/site/Navbar";

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-3xl font-bold">Terms & Conditions</h1>
        <p className="mt-3 text-muted-foreground">
          Use Kabutar responsibly. Be respectful. No spam. No harmful behavior.
        </p>
      </main>
    </>
  );
}
