import { Container } from "@/components/ui";

export default function Loading() {
  return (
    <Container className="py-20" >
      <div role="status" aria-label="Loading page" className="space-y-5">
        <div className="h-12 w-2/3 max-w-xl animate-pulse rounded-block bg-panel" />
        <div className="h-5 w-full max-w-2xl animate-pulse rounded-block bg-panel" />
        <div className="h-5 w-4/5 max-w-xl animate-pulse rounded-block bg-panel" />
      </div>
    </Container>
  );
}
