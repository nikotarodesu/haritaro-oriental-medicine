export type DiagramIllustration =
  | "window-seat" | "two-questions"
  | "cause-process" | "three-functions"
  | "shared-observation" | "guard-retain" | "storage-transit" | "four-seasons"
  | "qi-patterns" | "shortage-stagnation" | "supplement-reduce"
  | "temperature" | "dawn" | "qi-blood" | "five-elements" | "meridian" | "water"
  | "reading-sources" | "daily-goals" | "research-reading"
  | "zong-qi" | "movement-directions" | "lung-movement" | "five-elements-family"
  | "meridian-branch" | "body-front-back"
  | "assessment-observations" | "assessment-consent" | "assessment-axes" | "treatment-outcome" | "treatment-timeline"
  | "case-time-comparison" | "soap-record" | "case-visit-response" | "case-follow-up";
export type DiagramIcon = "sun" | "footprints" | "rain" | "moon" | "sunrise" | "eye" | "ear" | "speech" | "hand";

type DiagramPoint = readonly [label: string, explanation: string, icon?: DiagramIcon];
type DiagramRelation = readonly [from: string, to: string, label?: string];
type DiagramCell = string | readonly { label: string; tone?: "warm" | "cool" | "positive" | "neutral" }[];

interface DiagramBase {
  title: string;
  note?: string;
  afterSection?: number;
  anchor?: string;
  illustration?: DiagramIllustration;
}

export type LectureDiagram = DiagramBase & (
  | { layout: "compare" | "flow"; items: readonly DiagramPoint[] }
  | { layout: "relations"; items: readonly DiagramRelation[]; directional?: boolean }
  | { layout: "matrix"; columns: readonly string[]; rows: readonly { label: string; cells: readonly DiagramCell[] }[] }
  | { layout: "bars"; rows: readonly { label: string; percent: number }[] }
);
