"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeHref } from "@/lib/sanitize";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import ContactForm from "../ContactForm";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";

const ContactSection = () => {
  const { config } = usePortfolio();
  const t = useTranslations("Contact");

  return (
    <SectionWrapper id="contact" className="min-h-screen max-w-7xl mx-auto px-4 pb-72 md:pb-24">
      <SectionHeader
        id="contact"
        className="relative mb-14"
        title={t("title")}
        desc={t("subtitle")}
      />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 z-[20]">
        <Card className="md:col-span-5 max-w-lg w-full bg-white/75 dark:bg-black/75 backdrop-blur-md rounded-xl mt-6 md:mt-12 border-border">
          <CardHeader>
            <CardTitle className="text-3xl sm:text-4xl font-display">
              {t("cardTitle")}
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              {t("cardDescription")}{" "}
              {t("directEmail")}{" "}
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={safeHref(`mailto:${config.email}`)}
                className="text-foreground underline underline-offset-4 hover:text-primary"
              >
                {config.email.replace(/@/g, "(at)")}
              </a>
              .
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>
      </div>
    </SectionWrapper>
  );
};

export default ContactSection;
