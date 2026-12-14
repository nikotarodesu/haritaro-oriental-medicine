"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { ResearchArticle } from "@/data/researchData";

interface Props {
  articles: readonly ResearchArticle[];
  tags: readonly string[];
}

export default function ResearchIndexClient({ articles, tags }: Props) {
  const [activeTag, setActiveTag] = useState<string>("すべて");
  const visible = activeTag === "すべて"
    ? articles
    : articles.filter((article) => article.symptomTags.includes(activeTag));

  return (
    <div className="space-y-5">
      {tags.length > 1 && (
        <div role="group" aria-label="症状タグで絞り込む" className="flex flex-wrap gap-2">
          {["すべて", ...tags].map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={activeTag === tag}
              onClick={() => setActiveTag(tag)}
              className="inline-flex min-h-11 items-center rounded-full border border-frame px-4 text-sm font-semibold text-ink aria-pressed:bg-panel focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      <ul role="list" className="grid gap-3">
        {visible.map((article) => (
          <li key={article.slug}>
            <Link
              href={`/research/${article.slug}`}
              className="group flex h-full items-start justify-between gap-3 rounded-lg border border-frame bg-panel px-4 py-5 hover:border-[var(--accent-readable)] sm:p-6 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span>
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-muted">
                  <time dateTime={article.publishedAt}>{article.publishedAt}</time>
                  <span>{article.design}</span>
                  <span>{article.symptomTags.join("・")}</span>
                </span>
                <span className="mt-2 block font-serif text-xl font-semibold leading-relaxed text-ink group-hover:underline">{article.title}</span>
                <span className="mt-2 block leading-[1.85] text-muted">{article.summary}</span>
              </span>
              <ArrowRight size={16} aria-hidden="true" className="mt-1 shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="text-sm text-muted">このタグの記事はまだありません。</p>
      )}
    </div>
  );
}
