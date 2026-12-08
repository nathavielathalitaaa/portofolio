"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { safeHref } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import { blur, translate } from "../../anim";
import styles from "./style.module.scss";

export interface NavLinkItem {
  title: string;
  href: string;
  thumbnail: string;
  external?: boolean;
}

interface SelectedLink {
  isActive: boolean;
  index: number;
}

interface BodyProps {
  links: NavLinkItem[];
  selectedLink: SelectedLink;
  setSelectedLink: (selectedLink: SelectedLink) => void;
  setIsActive: (isActive: boolean) => void;
}

export default function Body({
  links,
  selectedLink,
  setSelectedLink,
  setIsActive,
}: BodyProps) {
  const params = useParams();
  const [currentHref, setCurrentHref] = useState("/");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const { pathname, hash } = window.location;
    setCurrentHref(pathname + hash);
  }, [params]);

  const getChars = (word: string) =>
    word.split("").map((char, i) => (
      <motion.span
        className="pointer-events-none"
        custom={[i * 0.02, (word.length - i) * 0.01]}
        variants={translate}
        initial="initial"
        animate="enter"
        exit="exit"
        key={char + i}
      >
        {char}
      </motion.span>
    ));

  return (
    <div className={cn(styles.body, "flex flex-col items-end sm:items-start")}>
      {links.map((link, index) => {
        const { title, href, external } = link;
        const isCurrent = currentHref === href;
        const isDimmed = selectedLink.isActive && selectedLink.index !== index;

        const content = (
          <motion.p
            onMouseOver={() => setSelectedLink({ isActive: true, index })}
            onMouseLeave={() => setSelectedLink({ isActive: false, index })}
            variants={blur}
            animate={isDimmed ? "open" : "closed"}
            className={cn(
              "font-display",
              isCurrent && "underline decoration-primary underline-offset-8"
            )}
          >
            {getChars(title)}
          </motion.p>
        );

        if (external) {
          return (
            <a
              key={`l_${index}`}
              href={safeHref(href)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.stopPropagation();
                setIsActive(false);
              }}
            >
              {content}
            </a>
          );
        }

        return (
          <Link
            key={`l_${index}`}
            href={href}
            onClick={(e) => {
              e.stopPropagation();
              setIsActive(false);
            }}
          >
            {content}
          </Link>
        );
      })}
    </div>
  );
}
