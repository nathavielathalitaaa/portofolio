"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { safeHref } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import { blur, translate } from "../../anim";
import styles from "./style.module.scss";

export interface NavLinkItem {
  title: string;
  href?: string;
  thumbnail: string;
  external?: boolean;
  children?: NavLinkItem[];
}

export interface SelectedLinkState {
  isActive: boolean;
  index: number;
  thumbnail?: string;
}

interface BodyProps {
  links: NavLinkItem[];
  selectedLink: SelectedLinkState;
  setSelectedLink: (selectedLink: SelectedLinkState) => void;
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
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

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
        const { title, href, external, children } = link;
        const hasChildren = Boolean(children && children.length > 0);
        const isExpanded = expandedIndex === index;
        const isCurrent = Boolean(
          (href && currentHref === href) ||
            (hasChildren && children?.some((c) => c.href && currentHref === c.href))
        );
        const isDimmed = selectedLink.isActive && selectedLink.index !== index;

        if (hasChildren && children) {
          return (
            <div
              key={`l_${index}`}
              className="flex flex-col items-end sm:items-start"
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={(e) => {
                  e.stopPropagation();
                  setExpandedIndex(isExpanded ? null : index);
                }}
                onMouseOver={() =>
                  setSelectedLink({
                    isActive: true,
                    index,
                    thumbnail: link.thumbnail,
                  })
                }
                onMouseLeave={() =>
                  setSelectedLink({ isActive: false, index })
                }
                className="flex items-center gap-3 text-left focus:outline-none"
              >
                <motion.p
                  variants={blur}
                  animate={isDimmed ? "open" : "closed"}
                  className={cn(
                    "font-display flex items-center gap-3",
                    isCurrent && "underline decoration-primary underline-offset-8"
                  )}
                >
                  {getChars(title)}
                  <ChevronDown
                    className={cn(
                      "h-6 w-6 shrink-0 transition-transform duration-300",
                      isExpanded && "rotate-180"
                    )}
                  />
                </motion.p>
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="overflow-hidden pl-0 sm:pl-4 pt-2 pb-1 flex flex-wrap justify-end sm:justify-start gap-2.5"
                  >
                    {children.map((child, childIdx) => {
                      const childHref = child.href ?? "/";
                      const isChildCurrent = currentHref === childHref;
                      const pillClass = cn(
                        "inline-flex items-center rounded-full border px-4 py-1.5 text-sm sm:text-base font-medium transition-colors",
                        isChildCurrent
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border/80 bg-secondary/40 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary"
                      );

                      if (child.external) {
                        return (
                          <a
                            key={`c_${childIdx}`}
                            href={safeHref(childHref)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onMouseOver={() =>
                              setSelectedLink({
                                isActive: true,
                                index,
                                thumbnail: child.thumbnail,
                              })
                            }
                            onMouseLeave={() =>
                              setSelectedLink({ isActive: false, index })
                            }
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsActive(false);
                            }}
                            className={pillClass}
                          >
                            {child.title}
                          </a>
                        );
                      }

                      return (
                        <Link
                          key={`c_${childIdx}`}
                          href={childHref}
                          onMouseOver={() =>
                            setSelectedLink({
                              isActive: true,
                              index,
                              thumbnail: child.thumbnail,
                            })
                          }
                          onMouseLeave={() =>
                            setSelectedLink({ isActive: false, index })
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsActive(false);
                          }}
                          className={pillClass}
                        >
                          {child.title}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        }

        const content = (
          <motion.p
            onMouseOver={() =>
              setSelectedLink({
                isActive: true,
                index,
                thumbnail: link.thumbnail,
              })
            }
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

        const targetHref = href ?? "/";

        if (external) {
          return (
            <a
              key={`l_${index}`}
              href={safeHref(targetHref)}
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
            href={targetHref}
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
