"use client";

import { useEffect } from "react";
import { Container, buttonClasses } from "@/components/ui";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Container className="py-24">
      <h1 className="text-3xl font-bold sm:text-4xl">This page could not be loaded</h1>
      <p className="mt-4 max-w-xl text-muted">
        Something went wrong while loading content. Try again, and if the problem continues, use the contact page.
      </p>
      <button type="button" onClick={reset} className={`${buttonClasses()} mt-8`}>
        Try again
      </button>
    </Container>
  );
}
