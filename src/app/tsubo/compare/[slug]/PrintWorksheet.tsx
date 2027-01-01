"use client";

export default function PrintWorksheet() {
  function printSheet() {
    const root = document.documentElement;
    root.setAttribute("data-print-worksheet", "");
    const reset = () => root.removeAttribute("data-print-worksheet");
    window.addEventListener("afterprint", reset, { once: true });
    try { window.print(); }
    catch { reset(); }
  }

  return <button type="button" className="page-secondary-action" onClick={printSheet}>図と記入欄を印刷</button>;
}
