import { Suspense } from "react";
import Marketplace from "../marketplace";

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center"><p className="text-sm text-muted-foreground">Loading...</p></div>}>
      <Marketplace />
    </Suspense>
  );
}
