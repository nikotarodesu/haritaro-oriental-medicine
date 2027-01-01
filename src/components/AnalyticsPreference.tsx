"use client";

import { useEffect, useState } from "react";
import { ANALYTICS_OPT_OUT, setAnalyticsDisabled } from "@/utils/analytics";

export default function AnalyticsPreference() {
  const [off, setOff] = useState<boolean | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    function read() {
      try { setOff(localStorage.getItem(ANALYTICS_OPT_OUT) === "1"); }
      catch { setError(true); }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

  function toggle() {
    try {
      if (off) localStorage.removeItem(ANALYTICS_OPT_OUT);
      else {
        localStorage.setItem(ANALYTICS_OPT_OUT, "1");
        setAnalyticsDisabled(true);
      }
      window.location.reload();
    } catch { setError(true); }
  }

  return (
    <div id="analytics-preference" className="scroll-mt-28 rounded-xl border border-frame p-4">
      <p className="font-semibold">このブラウザでのアクセス集計（GA4）</p>
      <p>運営者の動作確認などを集計から外せます。設定はこのブラウザに保存され、変更するとページが再読み込みされます。学習履歴には影響しません。</p>
      {error ? <p role="alert">設定を保存できません。ブラウザのサイトデータ設定をご確認ください。</p>
        : <button type="button" className="page-secondary-action mt-2" disabled={off === null} onClick={toggle}>
          {off === null ? "設定を確認中" : off ? "GA4の集計除外を解除する" : "このブラウザをGA4の集計から除外する"}
        </button>}
    </div>
  );
}
