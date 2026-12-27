"use client";

import { useEffect, useRef } from "react";
import { createInfinityScene, type InfinitySceneController } from "./infinityScene";
import styles from "./InfinityHero.module.css";

interface InfinityHeroProps {
  tilt?: number;
  speed?: number;
  eyebrow?: string;
  headlinePrimary?: string;
  headlineSecondary?: string;
  description?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  bottomSlot?: React.ReactNode;
  children?: React.ReactNode;
}

// Visitors get no controls. Tilt and speed come from the admin settings.
export default function InfinityHero({
  tilt = 45,
  speed = 0.35,
  eyebrow,
  headlinePrimary,
  headlineSecondary,
  description,
  primaryCta,
  secondaryCta,
  bottomSlot,
  children,
}: InfinityHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<InfinitySceneController | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = createInfinityScene(canvas, { tilt, speed });
    sceneRef.current = scene;
    return () => scene.destroy();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    sceneRef.current?.setTilt(tilt);
    sceneRef.current?.setSpeed(speed);
  }, [tilt, speed]);

  return (
    <section className={styles.hero}>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label="Rotating 3D infinity sculpture. Drag or use arrow keys to turn it."
      />
      <span className={styles.hint}>Drag the sculpture to turn it</span>
      {(eyebrow || headlinePrimary || description || primaryCta) && (
        <div className={styles.copy}>
          {eyebrow && (
            <div className={styles.eyebrow}>
              <span aria-hidden="true" className={styles.eyebrowLine} />
              <span>{eyebrow}</span>
            </div>
          )}
          {headlinePrimary && (
            <h1>
              {headlinePrimary}
              {headlineSecondary && (
                <>
                  <br />
                  <span className={styles.headlineMuted}>{headlineSecondary}</span>
                </>
              )}
            </h1>
          )}
          {description && <p>{description}</p>}
          {(primaryCta || secondaryCta) && (
            <div className={styles.actions}>
              {primaryCta && (
                <a className={styles.cta} href={primaryCta.href}>
                  {primaryCta.label}
                </a>
              )}
              {secondaryCta && (
                <a className={styles.ctaSecondary} href={secondaryCta.href}>
                  {secondaryCta.label}
                </a>
              )}
            </div>
          )}
        </div>
      )}
      {bottomSlot && <div className={styles.bottomSlot}>{bottomSlot}</div>}
      {children}
    </section>
  );
}
