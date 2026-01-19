import Navbar from "@/components/site/Navbar";

export default function SafetyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-3xl font-bold">Safety</h1>
        <p className="mt-3 text-muted-foreground">
          Kabutar includes reporting and blocking features to keep the community safe.
          If something feels wrong, trust your instincts and hit “Report”.
        </p>
      </main>
    </>
  );
}
