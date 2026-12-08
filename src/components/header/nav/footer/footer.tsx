"use client";

import { motion } from "motion/react";
import { usePortfolio } from "@/contexts/portfolio-context";
import { translate } from "../../anim";
import styles from "./style.module.scss";

export default function NavFooter() {
  const { config } = usePortfolio();

  return (
    <div className={styles.footer}>
      <ul>
        <motion.li
          custom={[0.3, 0]}
          variants={translate}
          initial="initial"
          animate="enter"
          exit="exit"
        >
          <span>Author:</span> {config.author}
        </motion.li>
      </ul>
      <ul>
        <motion.li
          custom={[0.3, 0]}
          variants={translate}
          initial="initial"
          animate="enter"
          exit="exit"
        >
          <span>Typography:</span> Unbounded &amp; Space Grotesk
        </motion.li>
      </ul>
      <ul>
        <motion.li
          custom={[0.3, 0]}
          variants={translate}
          initial="initial"
          animate="enter"
          exit="exit"
        >
          <span>3D Engine:</span> @chibi3d/runtime
        </motion.li>
      </ul>
    </div>
  );
}
