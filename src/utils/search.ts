import { normalizeSearchAliases } from './searchAliases';
import type { SearchPurpose } from './searchPurpose';
import { whoAtlasPages } from '@/data/tsubo/atlas/whoAtlasPages';

// Accommodate complete journal article titles in both search surfaces.
export const SEARCH_QUERY_LIMIT = 300;

function normalizePointCode(value: string): string {
  // Only normalize a complete code. Leave date separators and punctuation in mixed text intact.
  const match = /^([a-z]{2})\s*(?:[-‐‑‒–—−]\s*)?(\d{1,2})$/u.exec(value);
  if (!match) return value;
  const code = match[1] + match[2];
  return Object.hasOwn(whoAtlasPages, code) ? code : value;
}

/** Normalize both the query and the index, preserving word boundaries. */
export function normalizeSearchText(text: string): string {
  const normalized = text.normalize('NFKC').toLowerCase()
    .replace(/[āâēêīîōôūû]/g, char => char.normalize('NFD')[0])
    .replace(/[\u30a1-\u30f6]/g, char => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/谿/g, '渓').replace(/兪/g, '輸')
    .replace(/\b[a-z]{2}\s+\d{1,2}(?![a-z\d+])/g, normalizePointCode)
    .replace(/\s+/g, ' ').trim();
  return normalizeSearchAliases(normalizePointCode(normalized));
}

const POINT_QUESTION_END = /\s*(?:の\s*(?:近く|周り)\s*の|(?:周辺|付近|近く)\s*の|の|に\s*(?:ある|効く|きく|よい|いい|使う)|と\s*(?:関連|関係)する)\s*(?:つぼ|経穴)(?:\s*(?:は\s*どこ(?:ですか)?|を\s*(?:探す|知りたい|教えて(?:ください)?)))?$/u;

export function getPointSearchTopic(normalizedQuery: string): string {
  const question = normalizedQuery.replace(/[?？。!！]+\s*$/, "").trim();
  // Keep compounds such as ツボの復習 and 経穴比較 intact. Strip only standalone
  // qualifiers, allowing either word order and retaining all other search terms.
  const topic = question.replace(POINT_QUESTION_END, "").trim().split(" ")
    .filter(word => word !== "つぼ" && word !== "経穴").join(" ");
  return normalizePointCode(topic || normalizedQuery);
}

export interface SearchableItem {
  type?: SearchItemType;
  title: string;
  subtitle?: string;
  context?: string;
  tags?: string[];
  exactCode?: string;
  exactTerms?: string[];
  relatedQueryNote?: { term: string; text: string };
}
export type SearchItemType = 'article' | 'acupoint' | 'lecture' | 'case' | 'tool' | 'glossary' | 'kokushi' | 'classic' | 'paper' | 'symptom';
export type SearchCategory = 'all' | 'symptom' | 'atlas' | 'reading' | 'practice';
export const SEARCH_CATEGORIES: ReadonlyArray<{ id: SearchCategory; label: string }> = [
  { id: 'all', label: 'すべて' },
  { id: 'symptom', label: '一般向けガイド' },
  { id: 'atlas', label: '図鑑' },
  { id: 'reading', label: '講義・研究' },
  { id: 'practice', label: '演習' },
];

export function parseSearchCategory(value: unknown): SearchCategory {
  return SEARCH_CATEGORIES.find(category => category.id === value)?.id ?? 'all';
}

export function matchesSearchCategory(item: { type: SearchItemType; url: string }, category: SearchCategory): boolean {
  if (category === 'all') return true;
  if (item.type === 'symptom' || /^\/(?:safety|symptoms)(?:[?#]|$)/.test(item.url)) return category === 'symptom';
  if (item.type === 'case' || /^\/learn#(?:exercise|mini-case)-topics$/.test(item.url) || /^\/(?:clinical|simulator|practice|diagnosis|learn\/review|tsubo\/practice)(?:[/?#]|$)/.test(item.url)) return category === 'practice';
  if (item.type === 'acupoint' || /^\/(?:tsubo|kikei)(?:[/?#]|$)/.test(item.url)) return category === 'atlas';
  return category === 'reading';
}

export function searchResultsHref(query: string, category: SearchCategory, page = 1, purpose: SearchPurpose = 'auto'): string {
  const params = new URLSearchParams({ q: query });
  if (category !== 'all') params.set('category', category);
  if (purpose !== 'auto') params.set('purpose', purpose);
  if (page > 1) params.set('page', String(page));
  return '/search?' + params.toString();
}

/** Prepare once per query, rather than normalize again for every indexed item. */
export function prepareSearchQuery(query: string) {
  const normalized = normalizeSearchText(query);
  return { normalized, tokens: [...new Set(normalized.split(' ').filter(Boolean))] };
}

/** No selection starts at the first/last result; list ends stay visible instead of wrapping. */
export function nextSearchResultIndex(current: number, direction: 'next' | 'previous', count: number): number {
  if (count <= 0) return -1;
  if (current < 0 || current >= count) return direction === 'next' ? 0 : count - 1;
  return direction === 'next' ? Math.min(current + 1, count - 1) : Math.max(current - 1, 0);
}

export function matchesSearchText(query: string, fields: string[]): boolean {
  const { tokens } = prepareSearchQuery(query);
  const text = fields.map(normalizeSearchText).join(' ');
  return tokens.every(token => text.includes(token));
}
export function prepareSearchItem<T extends SearchableItem>(item: T) {
  return { item, title: normalizeSearchText(item.title), subtitle: normalizeSearchText([item.context, item.subtitle].filter(Boolean).join(' ')),
    tags: (item.tags || []).map(normalizeSearchText), code: normalizeSearchText(item.exactCode || ''),
    exactTerms: (item.exactTerms || []).map(normalizeSearchText) };
}
export function scoreSearchItem(index: ReturnType<typeof prepareSearchItem>, query: string | ReturnType<typeof prepareSearchQuery>): number {
  const { normalized, tokens } = typeof query === 'string' ? prepareSearchQuery(query) : query;
  if (!normalized) return 0;
  const exactTerm = index.exactTerms.includes(normalized);
  let score = index.code === normalized ? 150 : exactTerm ? 125 : 0;
  for (const token of tokens) {
    const titleScore = index.title === token ? 120 : index.title.startsWith(token) ? 90 : index.title.includes(token) ? 60 : 0;
    const tagScore = index.tags.some(tag => tag === token) ? 45 : index.tags.some(tag => tag.includes(token)) ? 25 : 0;
    const subtitleScore = index.subtitle.includes(token) ? 20 : 0;
    if (!(titleScore || tagScore || subtitleScore || index.code === token || exactTerm)) return 0;
    score += titleScore + tagScore + subtitleScore;
  }
  return score;
}

/** Explain hidden-field matches without revealing exercise answers from indexed tags. */
export function searchMatchHint(index: ReturnType<typeof prepareSearchItem>, query: ReturnType<typeof prepareSearchQuery>): string | null {
  if (!query.tokens.length) return null;
  if (index.code && index.code === query.normalized) return '経穴コードが一致「' + index.item.exactCode?.toUpperCase() + '」';
  const note = index.item.relatedQueryNote;
  if (note && query.tokens.includes(normalizeSearchText(note.term))) return note.text;
  if (index.exactTerms.includes(query.normalized) && !index.title.includes(query.normalized)) {
    const term = index.item.exactTerms?.[index.exactTerms.indexOf(query.normalized)];
    if (term && index.item.type === 'paper') return '研究の概要と結果に「' + term + '」を掲載';
    return term ? '索引の名前・読み方「' + term + '」に一致' : null;
  }
  const missing = query.tokens.filter(token => !index.title.includes(token) && !index.subtitle.includes(token));
  const terms = [...new Set(missing.map(token => {
    const exactIndex = index.tags.indexOf(token);
    return index.item.tags?.[exactIndex >= 0 ? exactIndex : index.tags.findIndex(tag => tag.includes(token))];
  }).filter(Boolean))];
  return terms.length ? '索引語「' + terms.join('」「') + '」に一致' : null;
}

export function publicationIdentifier(query: string) {
  const pmid = /^(?:pmid\s*:?\s*|https?:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/)(\d{1,9})\/?$/u.exec(query);
  const doi = /^(?:doi\s*:?\s*|https?:\/\/(?:dx\.)?doi\.org\/)(10\.\d{4,9}\/\S+)$/u.exec(query);
  return pmid?.[1] ?? doi?.[1];
}
