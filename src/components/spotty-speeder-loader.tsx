/*
From Uiverse.io by anand_4957 - https://uiverse.io/anand_4957/spotty-newt-52
MIT License, Copyright (c) anand_4957 (Anand Kotadiya), anand_4957 (Anand Kotadiya)
*/

import React from "react";
import styles from "./spotty-speeder-loader.module.css";

interface SpottySpeederLoaderProps {
  label?: string;
  className?: string;
}

export function SpottySpeederLoader({
  label = "Loading Infinity",
  className = "",
}: SpottySpeederLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`${styles.stage} flex items-center justify-center ${className}`}
    >
      {/* Drifting clouds behind the speeder */}
      <div aria-hidden="true" className={styles.clouds}>
        <div className={`${styles.cloud} ${styles.cloud1}`} />
        <div className={`${styles.cloud} ${styles.cloud2}`} />
        <div className={`${styles.cloud} ${styles.cloud3}`} />
        <div className={`${styles.cloud} ${styles.cloud4}`} />
        <div className={`${styles.cloud} ${styles.cloud5}`} />
      </div>

      {/* Zero-width anchor so every part of the speeder fuses exactly */}
      <div aria-hidden="true" className={styles.loader}>
        <span>
          <span />
          <span />
          <span />
          <span />
        </span>
        <div className={styles.base}>
          <span />
          <div className={styles.face} />
        </div>
      </div>

      {/* Speed lines */}
      <div aria-hidden="true" className={styles.longfazers}>
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Accessible status label */}
      <p className={styles.label}>{label}</p>
    </div>
  );
}
