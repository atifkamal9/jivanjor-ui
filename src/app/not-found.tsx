import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-primary mb-2">
        404
      </p>
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
        Page not found
      </h1>
      <p className="text-base text-foreground/70 max-w-md mb-8">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
      >
        Back to Home
      </Link>
    </main>
  );
}
