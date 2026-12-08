import { permanentRedirect } from "next/navigation";

// The index moved to /learn (E-1, 2026-12-08): lectures, exercises and
// mini-cases are all listed there now. The exercise pages themselves stay
// under /curriculum/<id>. Legacy ?lecture= links are handled by proxy.ts.
export default function CurriculumPage() {
  permanentRedirect("/learn");
}
