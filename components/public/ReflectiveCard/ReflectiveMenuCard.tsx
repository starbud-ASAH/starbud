"use client";

import {
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import ReflectiveCard from "./ReflectiveCard";

type CardStyle = CSSProperties & Record<`--${string}`, string | number>;

const MAX_ACTIVE_CONTEXTS = 12;

type RegistryEntry = {
  id: symbol;
  visible: boolean;
  element: HTMLElement | null;
  activate: (active: boolean) => void;
};

const registry = new Set<RegistryEntry>();
let rebalanceFrame: number | null = null;

function rebalance() {
  if (typeof window === "undefined") return;
  const center = window.innerHeight / 2;
  const visible = [...registry].filter(
    (entry) => entry.visible && entry.element,
  );
  visible.sort((a, b) => {
    const aRect = a.element!.getBoundingClientRect();
    const bRect = b.element!.getBoundingClientRect();
    const aDistance = Math.abs((aRect.top + aRect.bottom) / 2 - center);
    const bDistance = Math.abs((bRect.top + bRect.bottom) / 2 - center);
    return aDistance - bDistance;
  });
  const chosen = new Set(
    visible.slice(0, MAX_ACTIVE_CONTEXTS).map((entry) => entry.id),
  );
  for (const entry of registry) {
    entry.activate(entry.visible && chosen.has(entry.id));
  }
}

function scheduleRebalance() {
  if (typeof window === "undefined" || rebalanceFrame !== null) return;
  rebalanceFrame = window.requestAnimationFrame(() => {
    rebalanceFrame = null;
    rebalance();
  });
}

const CARD_VARS: CardStyle = {
  "--rc-base": "#ffffff",
  "--rc-shadow":
    "0 24px 42px -24px rgba(31, 27, 24, 0.34), 0 8px 18px -10px rgba(31, 27, 24, 0.2), 0 1px 0 rgba(255, 255, 255, 0.9)",
  "--rc-ink": "#1f1b18",
  "--rc-muted": "rgba(31, 27, 24, 0.62)",
  "--rc-rim": "rgba(31, 27, 24, 0.1)",
  "--rc-rim-highlight": "rgba(255, 255, 255, 0.95)",
};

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
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = hostRef.current;
    if (!element) return;
    const entry: RegistryEntry = {
      id: Symbol("reflective-menu-card"),
      visible: false,
      element,
      activate: setActive,
    };
    registry.add(entry);
    const observer = new IntersectionObserver(
      (entries) => {
        entry.visible = entries.some((item) => item.isIntersecting);
        scheduleRebalance();
      },
      { threshold: 0.01 },
    );
    observer.observe(element);
    window.addEventListener("scroll", scheduleRebalance, { passive: true });
    window.addEventListener("resize", scheduleRebalance);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleRebalance);
      window.removeEventListener("resize", scheduleRebalance);
      registry.delete(entry);
      scheduleRebalance();
    };
  }, []);

  const paletteStyle: CardStyle = {
    "--rc-width": "100%",
    "--rc-height": "100%",
    "--rc-radius": `${radius}px`,
    "--rc-pad": "0px",
    ...CARD_VARS,
  };
  const content = (
    <div className={`menu-reflective-content ${contentClassName}`.trim()}>
      {children}
    </div>
  );

  return (
    <div
      ref={hostRef}
      className={`menu-reflective-host ${className}`.trim()}
    >
      {active ? (
        <ReflectiveCard
          theme="light"
          width="100%"
          height="100%"
          radius={radius}
          tint="#ffffff"
          metalness={0.82}
          roughness={0.36}
          blurStrength={8}
          grayscale={0.92}
          warp={0.5}
          warpScale={1}
          shine={0.95}
          bevel={3}
          glare={0.52}
          enableTilt
          tiltStrength={tiltStrength}
          intro
          className="menu-reflective-card"
          style={paletteStyle}
        >
          {content}
        </ReflectiveCard>
      ) : (
        <div
          className="reflective-card menu-reflective-card is-fallback"
          style={paletteStyle}
        >
          <div className="reflective-card__body">
            <div className="reflective-card__content">{content}</div>
            <span className="reflective-card__rim" />
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(ReflectiveMenuCard);
