"use client";

import { useState } from "react";
import Link from "next/link";
import { KEY_POINT_TYPES_GUIDE } from "@/data/tsubo/keyPointTypes";

type KeyPointChipType = {
  id: string;
  label: string;
  reading: string;
  description: string;
};

export default function AcupointKeyPointChips({ types }: { types: KeyPointChipType[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      <ul className="flex min-w-0 flex-wrap gap-x-1.5" role="list" aria-labelledby="acupoint-classifications-label">
        {types.map(type => (
          <li key={type.id}>
            <button
              type="button"
              aria-expanded={openId === type.id}
              aria-controls={`acupoint-classification-note-${type.id}`}
              onClick={() => setOpenId(current => (current === type.id ? null : type.id))}
              className="atlas-source-link inline-flex min-h-11 min-w-11 items-center justify-center text-sm whitespace-nowrap"
            >
              <span className="inline-flex min-h-8 items-center rounded-md bg-panel-selected px-3 py-1">{type.label}</span>
            </button>
          </li>
        ))}
      </ul>
      {types.map(type => (
        <div key={type.id} id={`acupoint-classification-note-${type.id}`} hidden={openId !== type.id} className="mt-2 w-full basis-full rounded-xl border border-frame bg-panel p-3 text-sm leading-relaxed">
          <p>
            <strong>{type.label}{type.reading && `（${type.reading}）`}</strong>
            {type.description && <>　{type.description}</>}
          </p>
          <p className="mt-1.5">
            <Link href={`${KEY_POINT_TYPES_GUIDE}#${type.id}`} prefetch={false} className="font-semibold underline underline-offset-4">
              要穴の分類で詳しく見る
            </Link>
          </p>
        </div>
      ))}
    </>
  );
}
