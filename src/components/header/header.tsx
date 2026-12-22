"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { usePortfolio } from "@/contexts/portfolio-context";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "../language-switcher";
import FunnyThemeToggle from "../theme/funny-theme-toggle";
import { Button } from "../ui/button";
import { background, opacity } from "./anim";
import Nav from "./nav";
import styles from "./style.module.scss";

interface HeaderProps {
  loader?: boolean;
  githubStars?: React.ReactNode;
}

const Header = ({ loader, githubStars }: HeaderProps) => {
  const [isActive, setIsActive] = useState<boolean>(false);
  const pathname = usePathname();
  const isSemester2 =
    (pathname?.startsWith("/xi-semester-2") ||
      pathname?.startsWith("/semester-2") ||
      pathname?.startsWith("/xii-semester-1")) ??
    false;
  const isCompactFloating = isSemester2 && !isActive;

  const { config } = usePortfolio();
  const t = useTranslations("Nav");

  useEffect(() => {
    if (isActive) {
      document.documentElement.dataset.menuOpen = "true";
      document.body.style.overflow = "hidden";
    } else {
      delete document.documentElement.dataset.menuOpen;
      document.body.style.overflow = "";
    }
    return () => {
      delete document.documentElement.dataset.menuOpen;
      document.body.style.overflow = "";
    };
  }, [isActive]);

  return (
    <motion.header
      className={cn(
        isCompactFloating
          ? "fixed top-2.5 right-3 z-[1000] w-auto p-0 bg-transparent backdrop-blur-none"
          : cn(
              styles.header,
              "transition-colors delay-100 duration-500 ease-in z-[1000]"
            )
      )}
      style={{
        background: isActive ? "hsl(var(--background) / .85)" : "transparent",
      }}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{
        delay: loader ? 3.5 : 0,
        duration: 0.8,
      }}
    >
      <div
        className={cn(
          isCompactFloating
            ? "flex items-center gap-2 rounded-full border border-border/80 bg-background/90 px-3 py-1.5 backdrop-blur-md shadow-sm"
            : cn(styles.bar, "flex items-center justify-between")
        )}
      >
        {!isCompactFloating && (
          <Link href="/" className="flex items-center justify-center">
            <Button variant="link" className="text-md font-display tracking-tight">
              {config.author}
            </Button>
          </Link>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          {!isCompactFloating && githubStars}
          <LanguageSwitcher />
          <FunnyThemeToggle className="w-8 h-8" />
          <Button
            variant="ghost"
            onClick={() => setIsActive(!isActive)}
            aria-label={isActive ? t("close") : t("menu")}
            className={cn(
              styles.el,
              "m-0 p-0 h-6 bg-transparent flex items-center justify-center"
            )}
          >
            {!isCompactFloating && (
              <div className="relative hidden md:flex items-center mr-2">
                <motion.p
                  variants={opacity}
                  animate={!isActive ? "open" : "closed"}
                >
                  {t("menu")}
                </motion.p>
                <motion.p
                  variants={opacity}
                  animate={isActive ? "open" : "closed"}
                >
                  {t("close")}
                </motion.p>
              </div>
            )}
            <div
              className={`${styles.burger} ${
                isActive ? styles.burgerActive : ""
              }`}
            />
          </Button>
        </div>
      </div>

      <motion.div
        variants={background}
        initial="initial"
        animate={isActive ? "open" : "closed"}
        className={styles.background}
      />
      <AnimatePresence mode="wait">
        {isActive && <Nav setIsActive={setIsActive} />}
      </AnimatePresence>
    </motion.header>
  );
};

export default Header;
