import Image from "next/image";

// Percentages refer to the full, uncropped 2:3 drawing, including its transparent margin.
const portraits = {
  li4: { file: "hegu-ink.webp", x: "42.5%", y: "59.25%" },
  st36: { file: "st36-ink.webp", x: "43.6%", y: "39%" },
  pc6: { file: "pc6-ink.webp", x: "51.7%", y: "33.1%" },
  lr3: { file: "lr3-ink.webp", x: "35.6%", y: "51.8%" },
} as const;

type PortraitCode = keyof typeof portraits;

export function hasPointPenPortrait(code: string): code is PortraitCode {
  return Object.hasOwn(portraits, code);
}

export default function PointPenPortrait({ code, className, sizes, alt = "", cover = false, eager = false }: {
  code: PortraitCode;
  className?: string;
  sizes: string;
  alt?: string;
  cover?: boolean;
  eager?: boolean;
}) {
  const { file, x, y } = portraits[code];
  return (
    <span className={`point-pen-portrait ${className ?? ""}`} data-portrait={code}>
      <Image src={`/illustrations/${file}`} width={768} height={1152} sizes={sizes} alt={alt}
        loading={cover || eager ? "eager" : "lazy"} fetchPriority={cover ? "high" : eager ? "low" : undefined} />
      <span className="platform-hand-point" style={{ left: x, top: y }} aria-hidden="true" />
    </span>
  );
}
