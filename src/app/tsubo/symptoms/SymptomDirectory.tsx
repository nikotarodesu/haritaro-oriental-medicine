"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { findSymptomsInDirectory, groupSymptomDirectory, type SymptomDirectoryEntry } from "./directoryEntries";
import styles from "./symptom-atlas.module.css";

function SymptomLinks({ entries, label }: { entries: readonly SymptomDirectoryEntry[]; label: string }) {
  return (
    <ul className={styles.index} aria-label={label} role="list">
      {entries.map(({ label, href, count }) => (
        <li key={href}>
          {href.includes("#symptom-") ? <a href={href}>
            <span>{label}</span><small>{count}穴</small><ChevronRight size={16} aria-hidden="true" />
          </a> : <Link href={href} prefetch={false}>
            <span>{label}</span><small>{count}穴</small><ChevronRight size={16} aria-hidden="true" />
          </Link>}
        </li>
      ))}
    </ul>
  );
}

export default function SymptomDirectory({ entries }: { entries: readonly SymptomDirectoryEntry[] }) {
  const [query, setQuery] = useState("");
  const [committedQuery, setCommittedQuery] = useState("");
  const composing = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const hasQuery = committedQuery.trim().length > 0;
  const groups = useMemo(() => groupSymptomDirectory(entries), [entries]);
  const matches = hasQuery ? findSymptomsInDirectory(entries, committedQuery) : [];

  function updateQuery(value: string) {
    setQuery(value);
    if (!composing.current) setCommittedQuery(value);
  }

  function clearQuery() {
    composing.current = false;
    updateQuery("");
    input.current?.focus();
  }

  return (
    <>
      <div role="search" aria-label="伝統資料に記載された症状を検索">
        <div className={styles.filter}>
          <label htmlFor="traditional-symptom-query">症状名で絞り込む</label>
          <div className={styles.filterControls}>
            <input id="traditional-symptom-query" ref={input} type="search" value={query}
              onChange={event => updateQuery(event.target.value)}
              onCompositionStart={() => { composing.current = true; }}
              onCompositionEnd={event => { composing.current = false; updateQuery(event.currentTarget.value); }}
              placeholder="例　頭痛、食欲不振" />
            {query && <button type="button" aria-label="症状名の検索をクリア" onClick={clearQuery}>クリア</button>}
          </div>
        </div>
        <p role="status" aria-atomic="true" className={styles.filterStatus}>
          {hasQuery
            ? matches.length > 0 ? `検索結果：${matches.length}件` : "該当する症状がありません。"
            : `全${entries.length}件の症状`}
        </p>
      </div>
      {hasQuery && matches.length > 0 && <SymptomLinks entries={matches} label="検索結果" />}
      <div hidden={hasQuery}>
        {groups.map(({ label, entries }) => (
          <details key={label} className={`atlas-disclosure ${styles.group}`}>
            <summary>{label}<small>{entries.length}件</small></summary>
            <SymptomLinks entries={entries} label={label} />
          </details>
        ))}
      </div>
    </>
  );
}
