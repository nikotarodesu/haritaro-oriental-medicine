import { jsx, jsxs, director } from "./engine.js";

export function Dialogue({ bubble, notification, patientName, collapsed, onToggleCollapse }) {
  const { text, highlight, who, angry } = bubble;
  const index = highlight ? text.indexOf(highlight) : -1;
  return jsxs("div", {
    className: "dialogue",
    children: [
      jsxs("button", {
        type: "button", onClick: onToggleCollapse, "aria-expanded": !collapsed,
        children: [
          jsx("strong", { children: who === "director" ? director.name + "（院長）" : patientName }),
          jsx("span", { children: collapsed ? "会話を開く ＋" : "閉じる −" }),
        ],
      }),
      !collapsed && jsx("p", {
        "aria-live": "polite", "aria-atomic": true, className: angry ? "angry" : undefined,
        children: index < 0 ? text : [
          text.slice(0, index), jsx("mark", { children: highlight }, "keyword"), text.slice(index + highlight.length),
        ],
      }, bubble.key),
      notification && jsx("div", { role: "status", className: "cue", children: notification.text }, notification.key),
    ],
  });
}
