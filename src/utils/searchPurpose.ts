import { publicationIdentifier, getPointSearchTopic, normalizeSearchText, prepareSearchItem, prepareSearchQuery, scoreSearchItem, searchMatchHint, type SearchableItem, type SearchItemType } from "./search";

import { normalizeSearchAliases } from "./searchAliases";
import { getAtlasClassification } from "./atlasClassificationSearch";

export type SearchPurpose = "auto" | "guide" | "research";
export const SEARCH_PURPOSES: ReadonlyArray<{ id: SearchPurpose; label: string }> = [
  { id: "auto", label: "関連度順" },
  { id: "guide", label: "学習・症状ガイド" },
  { id: "research", label: "論文・原典" },
];

export interface PurposeSearchItem extends SearchableItem {
  type: SearchItemType;
  bodyPart?: string;
  searchRole?: "professional-guide" | "symptom-safety";
  reviewStatus?: "source-checked" | "needs-review" | "do-not-use";
  comparisonCodes?: readonly string[];
}

// These standalone words describe what the reader wants, rather than the condition.
// Keeping the original query when it contains only modifiers also supports "論文".
const RESEARCH_MODIFIERS = new Set([
  "研究", "論文", "文献", "原典", "古典", "エビデンス", "メタ解析", "メタアナリシス",
  "システマティックレビュー", "系統的レビュー", "rct", "research", "study", "trial",
].map(normalizeSearchText));

const LEARNING_MODIFIERS = new Set(["とは", "意味", "定義", "学ぶ", "学習", "入門"]);
const SPOKEN_TOPICS = new Map([
  ["首がこる", "首こり"], ["首が凝る", "首こり"], ["首のこり", "首こり"],
  ["肩がこる", "肩こり"], ["肩が凝る", "肩こり"], ["肩のこり", "肩こり"],
  ["眠れない", "不眠"], ["寝つけない", "不眠"], ["寝付けない", "不眠"],
]);
// When a tool name is split by spaces, keep the atlas context (e.g. ツボ 復習).
const POINT_TOOLS = new Map([
  ["復習", "ツボの復習"], ["小テスト", "ツボの復習"], ["くいず", "ツボの復習"], ["練習", "ツボの復習"],
  ["比較", "ツボを比べる"], ["比べる", "ツボを比べる"], ["組み合わせ", "ツボの組み合わせ"],
  ["図鑑", "ツボ図鑑"], ["一覧", "ツボ図鑑"],
]);
const POINT_LOCATION_END = /\s*(?:の\s*)?(?:(?:(?:つぼ|経穴)\s*の\s*)?(?:場所|位置|部位|目印)(?:\s*(?:は\s*どこ(?:ですか)?|を\s*(?:知りたい|教えて(?:ください)?)))?|(?:は\s*)?どこ(?:にある)?(?:ですか)?)$/u;
const POINT_COMPARISON_END = /\s*(?:の\s*)?(?:(?:場所|位置)\s*の\s*)?(?:違い|ちがい|比較|見分け方)\s*$/u;
const POINT_SEPARATORS = /[\s・、,/]+/u;
const MAX_COMPARISON_POINTS = 4;

function joinedPointCodes(term: string, pointCode: (name: string) => string | undefined, limit: number): string[] | null {
  const exact = pointCode(term);
  if (exact) return [exact];
  if (limit <= 1) return null;

  // A reading can contain 「と」 itself. Split only where both sides resolve.
  for (let joiner = term.lastIndexOf("と"); joiner > 0; joiner = term.lastIndexOf("と", joiner - 1)) {
    const first = pointCode(term.slice(0, joiner));
    if (!first) continue;
    const rest = joinedPointCodes(term.slice(joiner + 1), pointCode, limit - 1);
    if (rest) return [first, ...rest];
  }
  return null;
}

function pointLookupResult<T extends PurposeSearchItem>(
  indexes: Array<ReturnType<typeof prepareSearchItem<T>>>,
  normalized: string,
) {
  const locationTopic = normalized.replace(POINT_LOCATION_END, "").trim();
  const comparisonTopic = locationTopic.replace(POINT_COMPARISON_END, "").trim();
  if (locationTopic === normalized && comparisonTopic === normalized &&
      !POINT_SEPARATORS.test(normalized) && !normalized.includes("と")) return;

  const points = indexes.filter(index => index.item.type === "acupoint");
  const exactPoint = (name: string) => {
    const normalizedName = normalizeSearchText(name);
    return points.find(index => index.code === normalizedName) ??
      points.find(index => index.exactTerms.includes(normalizedName));
  };
  if (locationTopic !== normalized && locationTopic) {
    const point = exactPoint(locationTopic);
    if (point) return { item: point.item, score: 150, hint: "位置を調べる経穴名・コード " + point.item.title };
  }

  const terms = comparisonTopic.replace(/\s*と\s*/gu, "と").split(POINT_SEPARATORS).filter(Boolean);
  if (terms.length > MAX_COMPARISON_POINTS) return;
  const codes: string[] = [];
  for (const term of terms) {
    const resolved = joinedPointCodes(term, name => exactPoint(name)?.code, MAX_COMPARISON_POINTS - codes.length);
    if (!resolved || codes.length + resolved.length > MAX_COMPARISON_POINTS) return;
    codes.push(...resolved);
  }
  const distinct = [...new Set(codes)];
  if (distinct.length < 2) return;
  const comparison = indexes.find(({ item: { comparisonCodes } }) => comparisonCodes &&
    distinct.every(code => comparisonCodes.includes(code)));
  if (comparison) return { item: comparison.item, score: 150, hint: "比較する経穴コード「" + distinct.map(code => code.toUpperCase()).join("」「") + "」" };
}

export function preparePurposeSearchQuery(query: string, requestedPurpose: SearchPurpose = "auto") {
  const rawQuery = prepareSearchQuery(query.replace(/[?？。!！]+\s*$/, ""));
  const identifier = publicationIdentifier(rawQuery.normalized);
  const originalQuery = identifier ? prepareSearchQuery(identifier) : rawQuery;
  // Support a short definition question without treating "とは" as part of the term.
  const lookupQuery = originalQuery.normalized.endsWith("とは") && originalQuery.normalized.length > 2
    ? prepareSearchQuery(originalQuery.normalized.slice(0, -2)) : originalQuery;
  const hasResearchModifiers = originalQuery.tokens.some(token => RESEARCH_MODIFIERS.has(token));
  const researchFocus = originalQuery.tokens.some(token => token === "古典" || token === "原典") ? "classic" : hasResearchModifiers ? "paper" : "all";
  const learningFocus = lookupQuery !== originalQuery || originalQuery.tokens.some(token => LEARNING_MODIFIERS.has(token));
  const topicTokens = lookupQuery.tokens.filter(token => !RESEARCH_MODIFIERS.has(token) && !LEARNING_MODIFIERS.has(token));
  const purpose = requestedPurpose === "auto" ? hasResearchModifiers ? "research" : "guide" : requestedPurpose;
  const topicQuery = (hasResearchModifiers || learningFocus) && topicTokens.length
    ? prepareSearchQuery(topicTokens.join(" ")) : originalQuery;
  // Match the topic of a question so results can point to a relevant guide.
  const bareTopic = getPointSearchTopic(topicQuery.normalized);
  const classification = getAtlasClassification(bareTopic);
  const pointTool = topicQuery.tokens.some(token => token === "つぼ" || token === "経穴") ? POINT_TOOLS.get(bareTopic) : undefined;
  const searchTopic = classification?.name ?? pointTool ?? SPOKEN_TOPICS.get(bareTopic) ?? bareTopic;
  return {
    purpose,
    classification,
    matchedTopic: !classification && (searchTopic !== bareTopic || normalizeSearchAliases(query.trim()) !== query.trim()) ? searchTopic : undefined,
    researchFocus,
    learningFocus,
    query: searchTopic && searchTopic !== topicQuery.normalized ? prepareSearchQuery(searchTopic) : topicQuery,
  };
}

/** Relevance only selects matches; purpose determines the kinds of matching pages shown first. */
export function rankPurposeSearchResults<T extends PurposeSearchItem>(
  indexes: Array<ReturnType<typeof prepareSearchItem<T>>>,
  context: ReturnType<typeof preparePurposeSearchQuery>,
) {
  const { classification } = context;
  const pointLookup = classification || context.purpose === "research" ? undefined : pointLookupResult(indexes, context.query.normalized);
  const cautionPoint = context.query.normalized.replace(/妊娠中?|妊婦|注意事項|注意点?|禁忌|強く押す|押し方/gu, "").replace(/\s+/g, "");
  const compactQuery = context.query.normalized.replace(/\s+/gu, "");
  const matches = indexes
    .filter(index => index.item.reviewStatus !== "do-not-use")
    .map(index => {
      const { item } = index;
      if (item.searchRole === "symptom-safety") {
        const matchesPhrase = index.exactTerms.some(term => term.replace(/\s+/gu, "") === compactQuery);
        return { index, item, score: matchesPhrase ? 150 : 0, hint: null };
      }
      if (item.type === "acupoint" && cautionPoint && cautionPoint !== compactQuery &&
        (index.code === cautionPoint || index.exactTerms.includes(cautionPoint))) {
        return { index, item, score: 250, hint: "位置を調べる前に注意事項を確認してください。" };
      }
      if (classification && item.type === "acupoint") {
        const belongs = classification.type === "region" ? item.bodyPart === classification.name
          : Boolean(item.bodyPart) && index.code.startsWith(classification.codePrefix.toLowerCase());
        return { index, item, score: belongs ? 125 : 0, hint: null };
      }
      return { index, item, score: scoreSearchItem(index, context.query), hint: item.type === "case" ? null : searchMatchHint(index, context.query) };
    })
    .filter(result => result.score > 0);

  const isSymptomQuery = matches.some(({ index, item }) =>
    (item.type === "symptom" || item.searchRole === "professional-guide") &&
    context.query.tokens.some(token => token.length >= 2 && (index.title.includes(token) || index.tags.includes(token))),
  );
  const hasExactDefinition = matches.some(({ index, item }) =>
    item.type === "glossary" && index.exactTerms.includes(context.query.normalized),
  );

  function priority({ index, item }: typeof matches[number]) {
    // An explicit point name, reading, alias or code remains a direct lookup in either mode.
    if (item.type === "acupoint" && (index.code === context.query.normalized || index.exactTerms.includes(context.query.normalized))) return 100;
    if (context.purpose === "research") {
      if (item.type === "paper") return item.reviewStatus === "source-checked" ? 90 : 75;
      if (item.type === "classic") return context.researchFocus === "classic" ? 95 : context.researchFocus === "paper" ? 70 : 85;
      return 60;
    }
    if (item.searchRole === "symptom-safety") return 105;
    if (classification && item.type === "acupoint") return 95;
    if (item.type === "article" && index.exactTerms.includes(context.query.normalized)) return 99;
    if (item.type === "tool" && index.exactTerms.includes(context.query.normalized)) return 99;
    if (isSymptomQuery && item.type === "symptom") return 99;
    if (item.type === "glossary" && index.exactTerms.includes(context.query.normalized)) return 98;
    if (isSymptomQuery) {
      if (item.searchRole === "professional-guide") return 90;
      if (item.type === "acupoint") return 80;
    }
    if ((hasExactDefinition || context.learningFocus) && item.type === "lecture" &&
        context.query.tokens.some(token => index.title.includes(token))) return 75;
    if (item.type === "paper") return 30;
    if (item.type === "classic") return 40;
    return 60;
  }

  const ranked = matches.map(result => ({ ...result, priority: priority(result) }))
    .sort((a, b) => b.priority - a.priority || b.score - a.score)
    .map(({ item, score, hint }) => ({ item, score, hint }));
  return pointLookup ? [pointLookup, ...ranked.filter(result => result.item !== pointLookup.item)] : ranked;
}
