import { ACUPOINT_LOOKUP } from "@/data/acupointLookup";
import { EXTRA_POINTS } from "@/data/tsubo/extraPoints";
import { ARTICLES } from "@/data/articleData";
import { SYMPTOMS } from "@/data/symptomData";
import { RESEARCH_ARTICLES } from "@/data/researchData";
import { ACUPUNCTURE_RESEARCH_ARTICLES } from "@/data/acupunctureResearch";
import { acupunctureResearchHref } from "@/config/acupunctureLearning";
import ContactForm from "./ContactForm";

// Resolve only published sources. No titles, excerpts or identifiers come from user input.
const sources = Object.fromEntries([
  ["/symptoms", "症状別ガイド"],
  ...SYMPTOMS.map(item => ["/symptoms/" + item.id, item.title]),
  ...ARTICLES.map(item => ["/articles/" + item.id, item.title]),
  ...ACUPOINT_LOOKUP.map(point => ["/tsubo/" + point.code.toLowerCase(), point.name + "（" + point.code + "）"]),
  ...EXTRA_POINTS.map(point => [point.href, point.name + "（" + point.code + "）"]),
  ...RESEARCH_ARTICLES.map(paper => ["/research/" + paper.slug, paper.title + "（PMID " + paper.pmid + "）"]),
  ...ACUPUNCTURE_RESEARCH_ARTICLES.map(paper => [acupunctureResearchHref(paper.slug), paper.title]),
]);

export default function ContactPage() {
  return <ContactForm sources={sources} />;
}
