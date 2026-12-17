import Image from "next/image";

// Positions are calibrated on each uncropped 768×1152 pen drawing, not the
// separate atlas close-up. The close-up remains the source for locating a point.
const portraits = {
  // Thumb side of the middle of the second metacarpal.
  li4: { file: "hegu-ink.webp", x: "44%", y: "58.5%" },
  // Just outside the tibial crest, below the outer hollow next to the patella.
  st36: { file: "st36-ink.webp", x: "46%", y: "41%" },
  // Between the two tendon lines, toward the elbow from the wrist crease.
  pc6: { file: "pc6-ink.webp", x: "51.7%", y: "34.25%" },
  // In the first intermetatarsal space, on the toe side of the proximal junction.
  lr3: { file: "lr3-ink.webp", x: "36%", y: "54%" },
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
