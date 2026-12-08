"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/header/header";
import Footer from "@/components/footer/footer";
import { AppOverlays } from "@/components/app-overlays";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const isBareRoute =
    pathname.startsWith("/admin") || pathname.startsWith("/components");

  if (isBareRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Header />
      <main className="relative min-h-screen">{children}</main>
      <Footer />
      <AppOverlays />
    </>
  );
}
