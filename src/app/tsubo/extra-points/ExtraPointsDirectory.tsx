"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowUp, Search } from "lucide-react";
import styles from "./extra-points.module.css";
import directory from "./extra-points-directory.module.css";

export type ExtraPointsDirectoryRegion = {
  id: string;
  label: string;
  entries: readonly {
    slug: string;
    terms: readonly string[];
    codes: readonly string[];
    card: ReactNode;
  }[];
};

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase()
    .replace(/\p{Script=Latin}/gu, letter => letter.normalize("NFD").replace(/\p{M}/gu, ""))
    .replace(/[\u30a1-\u30f6\u30fd\u30fe]/gu, letter => String.fromCharCode(letter.charCodeAt(0) - 0x60))
    .replace(/[\p{Dash_Punctuation}\p{White_Space}・−]/gu, "");
}

function searchFor(value: string) {
  const term = normalize(value);
  const code = /^(?:hn|ca|b|ue|le)\d+$/u.test(term) ? `ex${term}` : term;
  return { term, code: /^(?:ex[a-z]+\d+|[a-z]{2}\d+\+?)$/u.test(code) ? code : null };
}

export default function ExtraPointsDirectory({ regions, scope }: { regions: readonly ExtraPointsDirectoryRegion[]; scope: ReactNode }) {
  const id = useId();
  const searchId = "extra-points-search";
  const resultsId = `${id}-results`;
  const searchInput = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const [value, setValue] = useState("");
  const [query, setQuery] = useState("");
  const { term, code } = searchFor(query);
  const indexedRegions = useMemo(() => regions.map(region => ({
    ...region,
    normalizedLabel: normalize(region.label),
    entries: region.entries.map(entry => ({
      ...entry,
      normalizedTerms: entry.terms.map(normalize),
      normalizedCodes: entry.codes.map(normalize),
    })),
  })), [regions]);
  const shown = term ? indexedRegions.map(region => ({
    ...region,
    entries: region.entries.filter(entry => code
      ? entry.normalizedCodes.includes(code)
      : region.normalizedLabel === term || entry.normalizedTerms.some(text => text.includes(term))),
  })).filter(region => region.entries.length > 0) : indexedRegions;
  const count = shown.reduce((sum, region) => sum + region.entries.length, 0);

  function clear() {
    setValue("");
    setQuery("");
    searchInput.current?.focus();
  }

  return (
    <div className={directory.directory}>
      <div role="search" aria-label="奇穴の図鑑内" className={directory.search}>
        <div className={directory.searchHeading}>
          <label htmlFor={searchId}>奇穴を絞り込む</label>
          <output className={directory.count} role="status" aria-live="polite" aria-atomic="true" htmlFor={searchId}>
            {term ? `${count}項目が見つかりました` : `全${count}項目`}
          </output>
        </div>
        <div className={directory.searchField}>
          <Search className={directory.searchIcon} size={18} aria-hidden="true" />
          <input
            id={searchId} type="search" ref={searchInput} value={value} className={`atlas-target ${directory.searchInput}`}
            placeholder="例：印堂、EX-HN3、脚・足" aria-controls={resultsId} autoComplete="off"
            onCompositionStart={() => { composing.current = true; }}
            onCompositionEnd={(event) => { composing.current = false; setQuery(event.currentTarget.value); }}
            onChange={(event) => {
              const next = event.currentTarget.value;
              setValue(next);
              if (!composing.current) setQuery(next);
            }}
          />
          {value && <button type="button" onClick={clear} className={directory.clear} aria-label="奇穴の絞り込みをクリア">クリア</button>}
        </div>
      </div>
      {!term && (
        <nav id="extra-points-heading" tabIndex={-1} aria-label="奇穴を部位から探す" className={`atlas-target ${styles.regionNav} ${directory.regionNav}`}>
          {regions.map(({ id: regionId, label, entries }) => (
            <a key={regionId} href={`#${regionId}`}>{label}<small>{entries.length}項目</small></a>
          ))}
        </nav>
      )}
      {!term && scope}
      <div id={resultsId} className={directory.results}>
        {term && count === 0 && <p className={directory.empty}>該当する奇穴はありません。名前、読み方、別名、EXコード、部位名（例：脚・足）でお試しください。</p>}
        {shown.map(({ id: regionId, label, entries }) => (
          <section key={regionId} id={regionId} tabIndex={-1} className="atlas-target" aria-labelledby={`${regionId}-heading`}>
            <div className={styles.regionHeading}>
              <h2 id={`${regionId}-heading`} className={styles.sectionTitle}>{label}の奇穴</h2>
              <a className="atlas-text-action" href={term ? `#${searchId}` : "#extra-points-heading"}>
                {term ? "検索欄へ" : "部位一覧へ"}<ArrowUp size={15} aria-hidden="true" />
              </a>
            </div>
            <ul className={directory.cards}>
              {entries.map(entry => <li key={entry.slug}>{entry.card}</li>)}
            </ul>
          </section>
        ))}
      </div>
      {term && scope}
    </div>
  );
}
