"use client";

import React from "react";
import { motion } from "motion/react";
import Image from "next/image";
import { safeMediaUrl } from "@/lib/sanitize";
import { opacity } from "../../anim";
import styles from "./style.module.scss";

interface NavImageProps {
  src: string;
  isActive: boolean;
}

const NavImage: React.FC<NavImageProps> = ({ src, isActive }) => {
  return (
    <motion.div
      variants={opacity}
      initial="initial"
      animate={isActive ? "open" : "closed"}
      className={styles.imageContainer}
    >
      <Image
        src={safeMediaUrl(src) || "/assets/profile.png"}
        width={400}
        height={400}
        className="my-32 w-full h-auto object-cover rounded-xl"
        alt="Navigation preview"
      />
    </motion.div>
  );
};

export default NavImage;
