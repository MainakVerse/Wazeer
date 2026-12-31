"use client";

import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="p-8 text-center">
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <button type="button" className="mt-4 underline" onClick={() => retry()}>
        Try again
      </button>
    </div>
  );
}
