import Image from "next/image";
import type { AcupointLocationImage } from "@/data/tsubo/atlas/locationImages";

export default function PointStaticLocationImage({ image }: { image?: AcupointLocationImage }) {
  if (!image) return null;
  return (
    <details className="atlas-disclosure atlas-reading-details">
      <summary>位置図を画像で見る</summary>
      <figure className="grid justify-items-start gap-2">
        <Image unoptimized src={image.src} width={image.width} height={image.height}
          alt={image.alt} className="h-auto w-auto max-w-full max-h-64" />
        <figcaption><a href={image.src} target="_blank" rel="noopener" className="atlas-source-link">画像を別画面で開く</a></figcaption>
      </figure>
    </details>
  );
}
