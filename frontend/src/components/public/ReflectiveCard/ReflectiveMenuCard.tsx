"use client";

import {
  memo,
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

type CardStyle = CSSProperties & Record<`--${string}`, string | number>;

type ReflectiveMenuCardProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  radius?: number;
  tiltStrength?: number;
};

function ReflectiveMenuCard({
  children,
  className = "",
  contentClassName = "",
  radius = 12,
  tiltStrength = 8,
}: ReflectiveMenuCardProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const host = hostRef.current;
    if (!host) return;

    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    const rotateX = (0.5 - py) * 2 * tiltStrength;
    const rotateY = (px - 0.5) * 2 * tiltStrength;

    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
    }

    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = null;
      host.dataset.tilting = "true";
      host.style.setProperty("--rc-rx", `${rotateX.toFixed(2)}deg`);
      host.style.setProperty("--rc-ry", `${rotateY.toFixed(2)}deg`);
    });
  };

  const resetTilt = () => {
    const host = hostRef.current;
    if (!host) return;
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    delete host.dataset.tilting;
    host.style.setProperty("--rc-rx", "0deg");
    host.style.setProperty("--rc-ry", "0deg");
  };

  const style: CardStyle = {
    "--rc-radius": `${radius}px`,
  };

  return (
    <div
      ref={hostRef}
      className={`menu-reflective-host ${className}`.trim()}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <div className="menu-reflective-card">
        <div className={`menu-reflective-content ${contentClassName}`.trim()}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default memo(ReflectiveMenuCard);
