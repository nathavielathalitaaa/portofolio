"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeHref } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import { height } from "../anim";
import Body, { type NavLinkItem, type SelectedLinkState } from "./body/body";
import styles from "./style.module.scss";

interface NavProps {
  setIsActive: (isActive: boolean) => void;
}

const Nav: React.FC<NavProps> = ({ setIsActive }) => {
  const t = useTranslations("Nav");
  const { config } = usePortfolio();
  const [selectedLink, setSelectedLink] = useState<SelectedLinkState>({
    isActive: false,
    index: 0,
  });

  const links = useMemo<NavLinkItem[]>(
    () => [
      {
        title: t("home"),
        href: "/#hero",
        thumbnail: "/assets/profile.png",
      },
      {
        title: t("skills"),
        href: "/#skills",
        thumbnail: "/assets/DTP_AI_OBJECTOR.png",
      },
      {
        title: t("experience"),
        href: "/#experience",
        thumbnail: "/assets/Compfest.png",
      },
      {
        title: t("projects"),
        href: "/#projects",
        thumbnail: "/assets/HRIS_SINERGI.webp",
      },
      {
        title: t("semesterReports"),
        thumbnail: "/assets/IDENTITAS_SEMESTER2.webp",
        children: [
          {
            title: `${t("xiSemester1")} ↗`,
            href: safeHref(config.semester1Url),
            thumbnail: "/assets/about1.jpeg",
            external: true,
          },
          {
            title: t("xiSemester2"),
            href: "/xi-semester-2",
            thumbnail: "/assets/IDENTITAS_SEMESTER2.webp",
          },
          {
            title: t("xiiSemester1"),
            href: "/xii-semester-1",
            thumbnail: "/assets/IDENTITAS_SEMESTER2.webp",
          },
        ],
      },
      {
        title: t("contact"),
        href: "/#contact",
        thumbnail: "/assets/SAHABATBUKU.png",
      },
    ],
    [t, config.semester1Url]
  );

  return (
    <motion.div
      variants={height}
      initial="initial"
      animate="enter"
      exit="exit"
      onClick={() => setIsActive(false)}
      className={cn(styles.nav, "relative")}
    >
      <div
        data-lenis-prevent
        className={cn(
          styles.wrapper,
          "flex justify-end sm:justify-start max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain pr-1"
        )}
      >
        <div className={styles.container}>
          <Body
            links={links}
            selectedLink={selectedLink}
            setSelectedLink={setSelectedLink}
            setIsActive={setIsActive}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default Nav;
