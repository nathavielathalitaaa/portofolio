"use client";

import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeHref } from "@/lib/sanitize";
import SocialMediaButtons from "../social/social-media-icons";
import { Button } from "../ui/button";

function Footer() {
  const { config } = usePortfolio();
  const t = useTranslations("Footer");
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 flex w-full shrink-0 flex-col items-center gap-3 border-t border-border bg-background/60 backdrop-blur-md px-4 py-6 sm:flex-row md:px-6 sm:justify-between">
      <div className="flex flex-col items-center sm:items-start gap-1 text-center sm:text-left">
        <p className="text-xs text-muted-foreground">
          © {year} {config.author}. {t("rights")}
        </p>
        <p className="text-[11px] text-muted-foreground/80">
          {t("attribution")}{" "}
          <a
            href="https://github.com/Naresh-Khatri/3d-portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Naresh-Khatri/3d-portfolio
          </a>
        </p>
      </div>

      <SocialMediaButtons />

      <nav className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 z-10">
        <Link href="/xi-semester-2">
          <Button variant="link" size="sm" className="text-xs">
            {t("semester2Link")}
          </Button>
        </Link>
        <a
          href={safeHref(config.semester1Url)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="link" size="sm" className="text-xs">
            {t("semester1Link")}
          </Button>
        </a>
        <Link href="/admin">
          <Button
            variant="link"
            size="sm"
            className="text-xs text-muted-foreground/70 hover:text-foreground"
          >
            {t("adminLink")}
          </Button>
        </Link>
      </nav>
    </footer>
  );
}

export default Footer;
