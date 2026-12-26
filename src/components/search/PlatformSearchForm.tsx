import { Search } from "lucide-react";
import { SEARCH_QUERY_LIMIT } from "@/utils/search";
import type { SearchPurpose } from "@/utils/searchPurpose";

interface PlatformSearchFormProps {
  query?: string;
  category?: string;
  purpose?: SearchPurpose;
  id?: string;
  label?: string;
  labelHidden?: boolean;
  placeholder?: string;
}

export default function PlatformSearchForm({
  query = "",
  category,
  purpose,
  id = "platform-query",
  label = "ツボ・症状・東洋医学の用語を探す",
  labelHidden = false,
  placeholder = "合谷、肩こり、手首のツボ",
}: PlatformSearchFormProps) {
  return (
    <form action="/search" method="get" role="search" className="platform-search" aria-label="サイト内検索" data-analytics-action="platform_search">
      {category && category !== "all" && <input type="hidden" name="category" value={category} />}
      {purpose && purpose !== "auto" && <input type="hidden" name="purpose" value={purpose} />}
      <label htmlFor={id} className={labelHidden ? "sr-only" : undefined}>{label}</label>
      <div className="platform-search-controls">
        <Search aria-hidden="true" />
        <input id={id} name="q" type="search" defaultValue={query} placeholder={placeholder} autoComplete="off" maxLength={SEARCH_QUERY_LIMIT}
          required pattern={".*\\S.*"} title="空白以外の文字を入力してください" />
        <button type="submit">検索</button>
      </div>
    </form>
  );
}
