"use client";

import { useState } from "react";

export default function CitationCopy({ label, text }: { label: string; text: string }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("コピーしました");
    } catch {
      setMessage("上の書誌情報を選択してコピーしてください");
    }
  }
  return (
    <div className="min-w-0 text-sm leading-relaxed">
      <p className="select-all [overflow-wrap:anywhere]">{text}</p>
      <div className="flex flex-wrap items-center gap-x-3 print:hidden">
        <button type="button" className="ui-text-link min-h-11" onClick={copy}>{label}</button>
        <span role="status">{message}</span>
      </div>
    </div>
  );
}
