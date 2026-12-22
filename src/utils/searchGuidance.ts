import { getPointSearchTopic, normalizeSearchText } from "./search";
import type { SearchResultItem } from "@/types/searchCatalog";

// This selects an information panel only. Never assign urgency to the person searching.
export function showUrgentGuidance(query: string) {
  const text = normalizeSearchText(query).replace(/\s/g, "");
  return /胸痛|胸[のがにを]?(強い|激しい|強く)?(痛|いた|圧迫|締め|しめ|苦し)|息(が)?(苦し|くるし|できない|切れ)|呼吸(が)?(困難|苦し)|ろれつ|呂律|言葉が出ない|急に話し|片(側|方|腕|足).{0,8}(力|動か|麻痺|しびれ)|半身.{0,4}(麻痺|しびれ)|突然.{0,8}(頭痛|頭が痛|激痛)|激しい頭痛|意識が(ない|戻らない)|急な頭痛/.test(text);
}

export function isPointLookup(item: SearchResultItem, query: string) {
  if (item.type !== "acupoint") return false;
  const term = getPointSearchTopic(normalizeSearchText(query));
  return [item.exactCode, ...(item.exactTerms ?? [])].some(name => name && normalizeSearchText(name) === term);
}
