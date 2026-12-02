import { AtlasPenSurface } from "./AtlasPenArt";

// This 200 × 272 coordinate system is shared with the regional highlights.
const torso = "M85 53h30l27 16 11 39 17 40-16 8-23-38-8-21 3 49-3 50-5 57h-16l-2-97-5 97H79l-5-57-3-50 4-49-8 21-23 38-16-8 17-40 11-39z";
const handsAndFeet = "M29 144l16 8-5 16-7 7-10-7 1-11zM155 152l16-8 5 13 1 11-10 7-7-7zM79 247h16l-1 15H70q-1-7 9-15Zm23 0h16q11 8 10 15h-25Z";
const head = "M100 13C112 13 119 20 119 31Q118 40 113 44Q107 51 100 51Q93 50 87 43Q81 37 81 30C81 20 89 13 100 13Z";

export default function AtlasBodySilhouette({ back = false }: { back?: boolean }) {
  return (
    <g aria-hidden="true" pointerEvents="none">
      <AtlasPenSurface d={torso} profile="body" scale={.7} />
      <AtlasPenSurface d={handsAndFeet} profile="limb" scale={.55} />
      <AtlasPenSurface d={head} profile="head" scale={.45} />
      <g fill="none" stroke="#775b42" strokeLinecap="round" strokeLinejoin="round" strokeWidth=".95">
        {back ? (
          <path d="M84 32q3-1 4 4m24 0q1-5 5-4M89 42q4-4 7-2m7 0q3-2 8 2M100 58q-2 30 0 48l-1 26M77 70q13 2 17 12l-7 13q-7-7-10-18M123 70q-13 2-17 12l7 13q7-7 10-18M75 131q10-8 21-3m8 0q12-5 21 3M79 190q7-4 12 1m17 0q8-5 13 0" />
        ) : (
          <path d="M86 29q4-3 9-1m9 0q5-2 9 1M88 32q3 2 6 0m12 0q3 2 6 0M99 32l-1 6 4 0m-7 5q5 2 10-1M81 64q10-1 17 6m4 0q8-7 17-6M76 85q10 5 20 0m8 0q11 5 20-1M98 111q2 3 4 0M77 133q13 4 19 13m8 0q6-9 19-13M78 195q6 5 14 0m16 0q7 5 13-1" />
        )}
        <path d="M60 78q-6 10-8 23m-6 13q-4 17-12 26m107-61q5 10 8 20m6 15q4 15 12 26M77 153q3 13 4 27m39-27q-3 15-4 28M79 208q1 14 5 29m34-29q-1 15-6 29" opacity=".67" />
      </g>
    </g>
  );
}
