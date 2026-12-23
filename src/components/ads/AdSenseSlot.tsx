"use client";

import Script from "next/script";
import { useRef, useState } from "react";

type AdSenseWindow = Window & { adsbygoogle?: object[] };

export default function AdSenseSlot({
  publisherId,
  slotId,
}: {
  publisherId: string;
  slotId: string;
}) {
  const ad = useRef<HTMLModElement>(null);
  const requestedAd = useRef<HTMLModElement | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  function requestAd() {
    if (!ad.current || requestedAd.current === ad.current) return;
    requestedAd.current = ad.current;
    const adWindow = window as AdSenseWindow;

    try {
      (adWindow.adsbygoogle ??= []).push({});
    } catch {
      setUnavailable(true);
    }
  }

  if (unavailable) return null;

  return (
    <aside aria-label="広告" className="my-10 min-w-0 overflow-hidden border-t border-linen-soft pt-8 has-[>ins[data-ad-status=unfilled]]:hidden ">
      <p className="mb-2 text-center text-xs text-[#59615D] dark:text-[#A0B0BC]">広告</p>
      <ins
        ref={ad}
        className="adsbygoogle block max-h-[280px] max-w-full overflow-hidden"
        style={{ display: "block", maxWidth: "100%", maxHeight: "280px" }}
        data-ad-client={publisherId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <Script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`}
        strategy="lazyOnload"
        crossOrigin="anonymous"
        onReady={requestAd}
        onError={() => setUnavailable(true)}
      />
    </aside>
  );
}
