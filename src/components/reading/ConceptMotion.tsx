import type { ReactNode } from "react";
import DiagramPlayer from "@/components/design/DiagramPlayer";

// The adjacent table or list carries the full explanation, including when motion is disabled.
function Panels({ children }: { children: ReactNode }) {
  return (
    <DiagramPlayer>
      <div className="concept-panels">{children}</div>
    </DiagramPlayer>
  );
}

function Panel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <svg viewBox="0 0 100 72" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        {children}
      </svg>
      <span>{label}</span>
    </div>
  );
}

function Trace({ d }: { d: string }) {
  return (
    <>
      <path d={d} opacity=".26" />
      <path className="concept-trace" pathLength="1" d={d} />
    </>
  );
}

function SharedObservation() {
  return (
    <DiagramPlayer>
      <div className="concept-branch">
        <span>夕方に疲れる</span>
        <svg viewBox="0 0 300 44" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Trace d="M150 5v5q0 8-9 8H83q-8 0-8 8v13m-5-6 5 6 5-6" />
          <Trace d="M150 5v5q0 8 9 8h58q8 0 8 8v13m-5-6 5 6 5-6" />
        </svg>
        <div><span>原因を調べる</span><span>働きを見立てる</span></div>
      </div>
    </DiagramPlayer>
  );
}

function GuardAndRetain() {
  return (
    <Panels>
      <Panel label="外から守る">
        <path d="M63 8a28 28 0 1 1 0 56a28 28 0 1 1 0-56Z" fill="var(--accent-soft)" />
        <path d="M43 13a31 31 0 0 0 0 46" strokeWidth="3" />
        <Trace d="M5 36h23m-8-7 8 7-8 7" />
        <path className="concept-rebound" d="M23 22H10m13 28H10" strokeDasharray="4 4" />
      </Panel>
      <Panel label="内に保つ">
        <circle cx="50" cy="36" r="28" fill="var(--accent-soft)" />
        <path d="M72 14a31 31 0 0 1 0 44" strokeWidth="3" />
        <Trace d="M68 29Q51 9 37 32T63 49m-8-1 8 1-2 8" />
        <circle cx="51" cy="36" r="3" fill="currentColor" />
      </Panel>
    </Panels>
  );
}

function StorageAndTransit() {
  return (
    <Panels>
      <Panel label="蓄える">
        <path d="M23 26v24q0 10 10 10h34q10 0 10-10V26M19 26h9m44 0h9" />
        {[36, 50, 64].map(x => <circle key={x} cx={x} cy="49" r="5" fill="var(--accent-soft)" />)}
        <g className="concept-settle" fill="var(--guide-rose)" stroke="none">
          <circle cx="43" cy="36" r="5" /><circle cx="57" cy="36" r="5" />
        </g>
      </Panel>
      <Panel label="受け入れて通す">
        <path d="M34 10v4q0 11 10 11h22q21 0 21 21v16M13 10v5q0 30 26 30h18q9 0 9 9v8" />
        <Trace d="M24 6v8q0 21 16 21h21q16 0 16 17v13m-6-6 6 6 6-6" />
      </Panel>
    </Panels>
  );
}

function Seasons() {
  return (
    <Panels>
      <Panel label="春生">
        <path d="M12 60h76" />
        <g className="concept-grow">
          <path d="M50 60V38M50 38Q49 18 24 20q1 20 26 18ZM50 43q3-27 29-29-1 26-29 29Z" fill="var(--accent-soft)" />
          <path d="m35 28 15 10 18-14" />
        </g>
      </Panel>
      <Panel label="夏長">
        <path d="M12 60h76" />
        <g className="concept-grow">
          <path d="M50 60V24M50 51Q19 55 17 32q28-1 33 19Zm0-9q4-22 32-22-1 24-32 22ZM50 28Q28 26 31 8q19 0 19 20Z" fill="var(--accent-soft)" />
          <path d="M50 60V28m-21 12 21 11m0-9 20-14" />
        </g>
      </Panel>
      <Panel label="秋収">
        <path d="M18 42h64l-6 19H24zm9 8h46M50 24q-2-19 16-17-5 13-16 10" />
        <g className="concept-harvest">
          <path d="M50 23c-20-10-19 17-5 17h10c14 0 15-27-5-17Z" fill="var(--action-soft)" stroke="var(--guide-rose)" />
        </g>
      </Panel>
      <Panel label="冬蔵">
        <path d="M12 60h76M27 28h46l-4 9q17 23-8 23H39Q14 60 31 37Z" fill="var(--accent-soft)" />
        <g className="concept-settle"><path d="M23 24q2-9 27-9t27 9ZM45 15v-5h10v5" /></g>
      </Panel>
    </Panels>
  );
}

function Shortage() {
  return (
    <Panel label="不足">
      <path d="M18 18h64v36H18Z" strokeDasharray="4 4" />
      <g className="concept-ink"><path d="M24 24h13v24H24Z" fill="currentColor" stroke="none" /></g>
    </Panel>
  );
}
function Blocked() {
  return (
    <Panel label="滞り">
      <path d="M10 18h80M10 54h80M65 23v26" />
      <g className="concept-gather" stroke="none" fill="var(--guide-rose)">
        {[24, 38, 52].map(x => <circle key={x} cx={x} cy="36" r="5" />)}
      </g>
    </Panel>
  );
}
function Patterns() {
  return (
    <Panels>
      <Shortage /><Blocked />
      <Panel label="逆向き">
        <path d="M16 25h68m-8-7 8 7-8 7" strokeDasharray="4 3" />
        <Trace d="M84 47H16m8-7-8 7 8 7" />
      </Panel>
      <Panel label="下へ沈む">
        <path d="M17 17h66M17 58h66" strokeDasharray="4 4" />
        <Trace d="M50 22v31m-9-9 9 9 9-9" />
      </Panel>
    </Panels>
  );
}

function Balance() {
  return (
    <Panels>
      <Panel label="不足を補う">
        <path d="M14 36h72" strokeDasharray="3 4" />
        <path d="M20 59h60" strokeWidth="4" />
        <Trace d="M50 54V36m-7 7 7-7 7 7" />
      </Panel>
      <Panel label="過剰を減らす">
        <path d="M14 36h72" strokeDasharray="3 4" />
        <path d="M20 13h60" strokeWidth="4" />
        <Trace d="M50 18v18m-7-7 7 7 7-7" />
      </Panel>
    </Panels>
  );
}

function Functions() {
  return (
    <Panels>
      <Panel label="気">
        <path d="M17 25h32c17 0 17-21 3-21q-9 0-9 9M30 49h25c16 0 13 18 2 18q-9 0-9-8" />
        <Trace d="M10 37h66c18 0 18-25 3-25q-9 0-9 9" />
      </Panel>
      <Panel label="血">
        <path d="M50 6Q29 32 29 44a21 21 0 0 0 42 0Q71 32 50 6Z" fill="var(--action-soft)" />
        <Trace d="M37 43q0 13 13 14" />
      </Panel>
      <Panel label="津液">
        <path d="M13 47q9-7 18 0t18 0 18 0 18 0M13 57q9-7 18 0t18 0 18 0 18 0" />
        <path className="concept-settle" d="M50 11q-9 11-9 16a9 9 0 0 0 18 0q0-5-9-16Z" fill="var(--accent-soft)" />
      </Panel>
    </Panels>
  );
}

function CauseAndProcess() {
  return (
    <Panels>
      <Panel label="何が関わった？">
        <path d="M42 11a25 25 0 1 0 17 44A30 30 0 0 1 42 11Z" fill="var(--accent-soft)" />
        <Trace d="M59 18a10 10 0 1 1 16 8q-6 4-6 10M69 43v1" />
      </Panel>
      <Panel label="どんな経過？">
        <circle cx="15" cy="36" r="8" /><circle cx="50" cy="36" r="8" /><circle cx="85" cy="36" r="8" />
        <Trace d="M25 36h14m-5-5 5 5-5 5M60 36h14m-5-5 5 5-5 5" />
      </Panel>
    </Panels>
  );
}

function WindowAndSeat() {
  return (
    <Panels>
      <Panel label="明るさで見る">
        <path d="M11 9h55v44H11ZM7 53h63M39 9v44M11 32h55" />
        <circle cx="25" cy="21" r="6" fill="var(--accent-soft)" />
        <Trace d="M30 26 57 53M38 22l44 30M22 28l21 29" />
      </Panel>
      <Panel label="動きで見る">
        <path d="M47 24v23h29M49 48v15m24-15v15" />
        <circle cx="58" cy="15" r="6" fill="var(--accent-soft)" />
        <Trace d="M58 24v16h21v20h8M58 27l13 8h6M9 38h25l-6-6m6 6-6 6M15 49h13" />
      </Panel>
    </Panels>
  );
}

function TwoQuestions() {
  return (
    <Panels>
      <Panel label="冷えと熱">
        <path d="M25 18v36M10 27l30 18M10 45l30-18" />
        <Trace d="M20 21l5 5 5-5M20 51l5-5 5 5M12 33l7-1-2-7M33 47l-2-7 7-1M12 39l7 1-2 7M33 25l-2 7 7 1" />
        <circle cx="74" cy="36" r="10" fill="var(--accent-soft)" />
        <Trace d="M74 16v5m0 30v5M54 36h5m30 0h5M60 22l4 4m20 20 4 4M60 50l4-4m20-20 4-4" />
      </Panel>
      <Panel label="不足と過剰の例">
        <path d="M15 15v42h28V15M57 15v42h28V15" />
        <path d="M16 47h26v9H16ZM58 17h26v39H58Z" fill="var(--accent-soft)" stroke="none" />
        <path d="M7 36h86" strokeDasharray="3 5" opacity=".55" />
        <Trace d="M16 47h26M58 17h26" />
      </Panel>
    </Panels>
  );
}

export const conceptArtwork = {
  "window-seat": WindowAndSeat,
  "two-questions": TwoQuestions,
  "cause-process": CauseAndProcess,
  "three-functions": Functions,
  "shared-observation": SharedObservation,
  "guard-retain": GuardAndRetain,
  "storage-transit": StorageAndTransit,
  "four-seasons": Seasons,
  "qi-patterns": Patterns,
  "shortage-stagnation": () => <Panels><Shortage /><Blocked /></Panels>,
  "supplement-reduce": Balance,
};
