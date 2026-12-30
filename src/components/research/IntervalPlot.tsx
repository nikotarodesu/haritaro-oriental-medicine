type Props = { value: string; interval: string; ratio?: boolean; extent?: number };

// Keep the exact values in the adjacent definition list. Ratio axes are logarithmic.
export default function IntervalPlot({ value, interval, ratio = false, extent }: Props) {
  const parse = (text: string) => Number(text.trim().replace("−", "-"));
  const [lo, hi] = interval.split("〜").map(parse);
  const estimate = parse(value);
  if (![lo, hi, estimate].every(Number.isFinite) || lo > estimate || estimate > hi || (ratio && lo <= 0)) return null;
  const transform = (v: number) => ratio ? Math.log2(v) : v;
  const bound = Math.max(Math.abs(transform(lo)), Math.abs(transform(hi)));
  const limit = extent ?? (ratio ? Math.max(1, Math.ceil(bound)) : Math.max(0.5, Math.ceil(bound * 2) / 2));
  if (limit < bound) return null;
  const x = (v: number) => 150 + 126 * transform(v) / limit;
  return (
    <svg viewBox="0 0 300 49" className="w-full max-w-md mx-auto" aria-hidden="true" focusable="false">
      <path d="M24 14H276" stroke="currentColor" opacity=".35" />
      <path d="M150 1V29" stroke="currentColor" strokeDasharray="3 2" />
      <g stroke="var(--accent-readable)" strokeWidth="2.5">
        <path d={`M${x(lo)} 8v12m0 -6H${x(hi)}m0 -6v12`} />
        <circle cx={x(estimate)} cy="14" r="4" fill="var(--accent-readable)" />
      </g>
      <g fill="currentColor" textAnchor="middle" fontSize="14">
        <text x="24" y="43">{ratio ? 2 ** -limit : "−" + limit}</text>
        <text x="150" y="43">{ratio ? 1 : 0}</text>
        <text x="276" y="43">{ratio ? 2 ** limit : "+" + limit}</text>
      </g>
    </svg>
  );
}
