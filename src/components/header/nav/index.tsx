"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeHref } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import { height } from "../anim";
import Body, { type NavLinkItem } from "./body/body";
import NavFooter from "./footer/footer";
import NavImage from "./image/image";
import styles from "./style.module.scss";

interface NavProps {
  setIsActive: (isActive: boolean) => void;
}

interface SelectedLinkState {
  isActive: boolean;
  index: number;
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
        thumbnail: "/assets/HRIS_SINERGI.png",
      },
      {
        title: t("semester2"),
        href: "/semester-2",
        thumbnail: "/assets/IDENTITAS_SEMESTER2.png",
      },
      {
        title: `${t("semester1")} ↗`,
        href: safeHref(config.semester1Url),
        thumbnail: "/assets/about1.jpeg",
        external: true,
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
      <div className={cn(styles.wrapper, "flex justify-end sm:justify-start")}>
        <div className={styles.container}>
          <Body
            links={links}
            selectedLink={selectedLink}
            setSelectedLink={setSelectedLink}
            setIsActive={setIsActive}
          />
          <NavFooter />
        </div>
        <NavImage
          src={links[selectedLink.index]?.thumbnail ?? "/assets/profile.png"}
          isActive={selectedLink.isActive}
        />
      </div>
    </motion.div>
  );
};

export default Nav;
