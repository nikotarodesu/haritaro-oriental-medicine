import Link from "next/link";

export default function SymptomIndexNotice({ href, linkText }: { href: string; linkText: string }) {
  return (
    <aside aria-label="この索引について" className="rounded-xl border border-frame bg-panel p-3 text-sm leading-relaxed">
      <p>これは効能の紹介ではありません。伝統資料に、症状と一緒に記載されたツボを引いた索引です。</p>
      <p className="mt-1.5">
        <Link href={href} className="font-semibold underline underline-offset-4">{linkText}</Link>
      </p>
    </aside>
  );
}
