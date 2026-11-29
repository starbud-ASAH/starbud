import { IMAGES } from "@/lib/data";

export function BrandLogo({
  size = 36,
  alt = "Logo Warkop Starbud",
}: {
  size?: number;
  alt?: string;
}) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        overflow: "hidden",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
      }}
    >
      <img
        src={IMAGES.logo}
        alt={alt}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.12)",
        }}
      />
    </span>
  );
}
