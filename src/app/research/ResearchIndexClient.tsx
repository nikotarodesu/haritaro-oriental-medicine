"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { ResearchArticle } from "@/data/researchData";

interface Props {
  articles: readonly Pick<ResearchArticle, "slug" | "title" | "publishedAt" | "symptomTags" | "design" | "summary">[];
  tags: readonly string[];
}

export default function ResearchIndexClient({ articles, tags }: Props) {
  const [activeTag, setActiveTag] = useState<string>("すべて");
  const visible = activeTag === "すべて"
    ? articles
    : articles.filter((article) => article.symptomTags.includes(activeTag));

  return (
    <section aria-label="研究紹介の一覧" className="space-y-4">
      <h2 className="flex items-baseline justify-between gap-2 font-semibold text-ink" aria-live="polite" aria-atomic="true">
        <span>{activeTag === "すべて" ? "研究記事" : activeTag}（{visible.length}件）</span>
        <span className="text-sm font-normal text-muted">公開日の新しい順</span>
      </h2>
      {tags.length > 1 && (
        <div role="group" aria-label="症状タグで絞り込む" className="flex flex-wrap gap-2">
          {["すべて", ...tags].map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={activeTag === tag}
              onClick={() => setActiveTag(tag)}
              className="inline-flex min-h-11 items-center rounded-full border border-frame px-3 text-sm font-semibold text-ink aria-pressed:border-[var(--accent-readable)] aria-pressed:bg-panel aria-pressed:underline aria-pressed:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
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
              aria-labelledby={`research-title-${article.slug}`}
              className="group flex h-full items-start justify-between gap-3 rounded-lg border border-frame bg-panel px-4 py-5 hover:border-[var(--accent-readable)] sm:p-6 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <div className="min-w-0">
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-muted">
                  <span>公開 <time dateTime={article.publishedAt}>{article.publishedAt}</time></span>
                  <span>{article.design}</span>
                  <span>{article.symptomTags.join("・")}</span>
                </span>
                <h3 id={`research-title-${article.slug}`} className="mt-2 font-serif text-lg font-semibold leading-relaxed text-ink group-hover:underline sm:text-xl">{article.title}</h3>
                <span className="mt-2 block text-sm leading-[1.85] sm:text-base text-muted">{article.summary}</span>
              </div>
              <ArrowRight size={16} aria-hidden="true" className="mt-1 shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="text-sm text-muted">このタグの記事はまだありません。</p>
      )}
    </section>
  );
}
