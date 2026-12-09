"use client";

import React from "react";
import Link from "next/link";
import { File, FolderKanban } from "lucide-react";
import { useTranslations } from "next-intl";
import { SiGithub, SiInstagram, SiWhatsapp } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeHref } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import SectionWrapper from "../ui/section-wrapper";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePreloader } from "../preloader";
import { BlurIn, BoxReveal } from "../reveal-animations";
import ScrollDownIcon from "../scroll-down-icon";

const Blur = ({
  animate,
  delay,
  children,
}: {
  animate: boolean;
  delay: number;
  children: React.ReactNode;
}) => (animate ? <BlurIn delay={delay}>{children}</BlurIn> : <div>{children}</div>);

const Box = ({
  animate,
  delay,
  children,
}: {
  animate: boolean;
  delay: number;
  children: React.JSX.Element;
}) =>
  animate ? (
    <BoxReveal delay={delay} width="100%">
      {children}
    </BoxReveal>
  ) : (
    <div style={{ width: "100%" }}>{children}</div>
  );

const HeroSection = () => {
  const { isLoading } = usePreloader();
  const { config } = usePortfolio();
  const t = useTranslations("Hero");

  const socialItems = [
    { name: "GitHub", href: config.social.github, icon: <SiGithub size={20} /> },
    { name: "LinkedIn", href: config.social.linkedin, icon: <FaLinkedin size={20} /> },
    { name: "Instagram", href: config.social.instagram, icon: <SiInstagram size={20} /> },
    { name: "WhatsApp", href: config.social.whatsapp, icon: <SiWhatsapp size={20} /> },
  ].filter((item) => Boolean(item.href && item.href.trim().length > 0));

  return (
    <SectionWrapper id="hero" className={cn("relative w-full h-screen")}>
      <div className="grid md:grid-cols-2">
        <div
          className={cn(
            "h-[calc(100dvh-3rem)] md:h-[calc(100dvh-4rem)] z-[2]",
            "col-span-1",
            "flex flex-col justify-start md:justify-center items-center md:items-start",
            "pt-28 sm:pb-16 md:p-20 lg:p-24 xl:p-28"
          )}
        >
          <div className="flex flex-col">
            <div>
              <Blur animate={!isLoading} delay={0.7}>
                <p
                  className={cn(
                    "md:self-start mt-4 font-medium text-md text-slate-500 dark:text-zinc-400",
                    "cursor-default sm:text-xl md:text-xl whitespace-nowrap bg-clip-text"
                  )}
                >
                  {t("greeting")}
                  <br className="md:hidden" />
                </p>
              </Blur>

              <Blur animate={!isLoading} delay={1}>
                <Tooltip delayDuration={300}>
                  <TooltipTrigger asChild>
                    <h1
                      className={cn(
                        "-ml-[6px] leading-none text-transparent text-slate-800 text-left",
                        "font-bold text-5xl sm:text-6xl md:text-6xl lg:text-7xl xl:text-8xl",
                        "cursor-default text-edge-outline font-display"
                      )}
                    >
                      {config.authorFirstName}
                      <br className="md:block hidden" />{" "}
                      {config.authorLastName}
                    </h1>
                  </TooltipTrigger>
                  <TooltipContent
                    side="top"
                    className="dark:bg-white dark:text-black"
                  >
                    {t("tooltip")}
                  </TooltipContent>
                </Tooltip>
              </Blur>

              <Blur animate={!isLoading} delay={1.2}>
                <p
                  className={cn(
                    "md:self-start md:mt-4 font-medium text-md text-slate-500 dark:text-zinc-400",
                    "cursor-default sm:text-xl md:text-xl max-w-md bg-clip-text"
                  )}
                >
                  {config.tagline}
                </p>
              </Blur>
            </div>

            <div className="mt-8 flex flex-col gap-3 w-fit">
              <div className="flex flex-wrap gap-3">
                <Link href="#projects" className="flex-1">
                  <Box animate={!isLoading} delay={2}>
                    <Button className="flex items-center gap-2 w-full">
                      <FolderKanban size={18} />
                      <span>{t("projectsCta")}</span>
                    </Button>
                  </Box>
                </Link>

                {config.resumeUrl && config.resumeUrl.trim().length > 0 && (
                  <a
                    href={safeHref(config.resumeUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Box animate={!isLoading} delay={2.1}>
                      <Button variant="secondary" className="flex items-center gap-2">
                        <File size={18} />
                        <span>{t("resumeCta")}</span>
                      </Button>
                    </Box>
                  </a>
                )}
              </div>

              <div className="md:self-start flex flex-wrap items-center gap-3">
                <Link href="#contact">
                  <Button variant="outline" className="overflow-hidden">
                    {t("contactCta")}
                  </Button>
                </Link>

                <div className="flex items-center gap-1.5">
                  {socialItems.map((item) => (
                    <a
                      key={item.name}
                      href={safeHref(item.href)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.name}
                    >
                      <Button variant="outline" size="icon" aria-label={item.name}>
                        {item.icon}
                      </Button>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="grid col-span-1" />
      </div>

      <div className="absolute bottom-10 left-[50%] translate-x-[-50%]">
        <ScrollDownIcon />
      </div>
    </SectionWrapper>
  );
};

export default HeroSection;
