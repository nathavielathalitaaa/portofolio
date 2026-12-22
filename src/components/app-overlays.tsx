"use client";

import dynamic from "next/dynamic";
import { usePerfProfile } from "@/hooks/use-perf-profile";

const ElasticCursor = dynamic(() => import("@/components/ui/ElasticCursor"), {
  ssr: false,
});
const NyanCat = dynamic(() => import("@/components/nyan-cat"), {
  ssr: false,
});

export function AppOverlays() {
  const { isMobile, reducedMotion, ready } = usePerfProfile();

  return (
    <>
      {ready && !isMobile && !reducedMotion ? <ElasticCursor /> : null}
      <NyanCat />
    </>
  );
}
