import Copyright from "./Copyright";
import Link from "next/link";
import { SITE_NAME } from "@/config/seo";
import { SERIES } from "@/config/series";
import { ACUPUNCTURE_GUIDE } from "@/config/acupunctureLearning";
import { ALL_NAV_ITEMS } from "@/config/navigationItems";
import { ChevronDown } from "lucide-react";
import BrandLogo from "@/components/brand/BrandLogo";

const groups = [
  { title: "調べる", links: [[ALL_NAV_ITEMS.tsubo_compare.href, ALL_NAV_ITEMS.tsubo_compare.label], ["/tsubo/pairs", "ツボの組み合わせを見る"], ["/tsubo/basics", "ツボ図鑑の読み方"], ["/tsubo/practice", "ツボの復習"]] },
  { title: "学ぶ", links: [[ACUPUNCTURE_GUIDE.href, ACUPUNCTURE_GUIDE.label], ["/learn/essentials", "学習の要点"], ["/articles", "解説記事"], ["/research", "研究アーカイブ"], [ALL_NAV_ITEMS.kokushi.href, ALL_NAV_ITEMS.kokushi.label], ["/glossary", "用語集"], ["/library", "古典・論文"], ["/note", "はり太郎のnote記事"]] },
  { title: "練習する", links: [ALL_NAV_ITEMS.clinical_simulation, ALL_NAV_ITEMS.diagnosis, ALL_NAV_ITEMS.gorou, ALL_NAV_ITEMS.cases, ALL_NAV_ITEMS.simulator, ALL_NAV_ITEMS.haiketsu].map(({ href, label }) => [href, label]) },
  { title: "運営・出典", links: [["/about", "執筆・運営者"], ["/editorial-policy", "出典・専門確認の状況"], ["/safety", "受診の目安・安全性"], ["/updates", "更新情報"], ["/contact", "お問い合わせ"]] },
];

export default function Footer() {
  return (
    <footer className="site-footer mt-auto print:hidden">
      <div className="site-footer-inner">
        <Link prefetch={false} href="/" aria-label={SITE_NAME} className="site-footer-brand"><BrandLogo symbolClassName="h-8 w-8" wordmarkClassName="font-serif text-lg font-bold" /></Link>
        <p className="site-footer-operator">運営：<Link prefetch={false} href="/about">はり太郎</Link>（現役の鍼灸師）</p>
        <nav aria-label="主な入口" className="site-footer-primary">
          {[{ href: SERIES.dictionary.href, label: "調べる" }, { href: SERIES.reading.href, label: "学ぶ" }, { href: SERIES.practice.href, label: "練習する" }].map(({ href, label }) => <Link prefetch={false} key={href} href={href}>{label}</Link>)}
          <Link prefetch={false} href={ALL_NAV_ITEMS.symptoms.href}>{ALL_NAV_ITEMS.symptoms.label}</Link>
        </nav>
        <div className="site-footer-groups site-footer-groups--compact">
          {groups.map(group => <details key={group.title} className="site-footer-disclosure">
            <summary><span>{group.title}</span><ChevronDown aria-hidden="true" /></summary>
            <nav aria-label={group.title}><ul>{group.links.map(([href, label]) => <li key={href}><Link prefetch={false} href={href}>{label}</Link></li>)}</ul></nav>
          </details>)}
        </div>
        <div className="site-footer-notice">
          <p>急な症状や悪化があるときは、医療機関に相談してください。</p>
        </div>
        <div className="site-footer-legal">
          <a href="https://note.com/hari_taro" target="_blank" rel="noopener noreferrer">note（はり太郎）</a>
          <a href="https://www.instagram.com/haritaro.jp" target="_blank" rel="noopener noreferrer">Instagram（はり太郎）</a>
          <Link prefetch={false} href="/terms">利用規約</Link>
          <Link prefetch={false} href="/tokushoho">特定商取引法に基づく表記</Link>
          <Link prefetch={false} href="/privacy">プライバシーポリシー</Link>
        </div>
        <p className="site-footer-copyright"><Copyright>© {new Date().getFullYear()} {SITE_NAME}</Copyright></p>
      </div>
    </footer>
  );
}
