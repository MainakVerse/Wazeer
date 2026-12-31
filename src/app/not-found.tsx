import Link from "next/link";

export default function NotFound() {
  return (
    <div className="p-8 text-center">
      <h2 className="text-xl font-semibold">Page not found</h2>
      <Link href="/" className="mt-4 inline-block underline">
        Return home
      </Link>
    </div>
  );
}
