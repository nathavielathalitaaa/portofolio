"use client";

import React from "react";
import { SiGithub, SiInstagram, SiWhatsapp } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import { usePortfolio } from "@/contexts/portfolio-context";
import { safeHref } from "@/lib/sanitize";
import { Button } from "../ui/button";

const SocialMediaButtons = () => {
  const { config } = usePortfolio();

  const buttons = [
    {
      name: "GitHub",
      href: config.social.github,
      icon: <SiGithub size={20} />,
    },
    {
      name: "LinkedIn",
      href: config.social.linkedin,
      icon: <FaLinkedin size={20} />,
    },
    {
      name: "Instagram",
      href: config.social.instagram,
      icon: <SiInstagram size={20} />,
    },
    {
      name: "WhatsApp",
      href: config.social.whatsapp,
      icon: <SiWhatsapp size={20} />,
    },
  ].filter((b) => Boolean(b.href && b.href.trim().length > 0));

  return (
    <div className="z-10 flex items-center gap-2">
      {buttons.map((button) => (
        <a
          key={button.name}
          href={safeHref(button.href)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={button.name}
        >
          <Button variant="ghost" size="icon" aria-label={button.name}>
            {button.icon}
          </Button>
        </a>
      ))}
    </div>
  );
};

export default SocialMediaButtons;
