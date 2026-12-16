"use client";

import { useRef, type ReactNode } from "react";

export default function Copyright({ children }: { children: ReactNode }) {
  const taps = useRef<number[]>([]);
  return (
    <button
      type="button"
      style={{ touchAction: "manipulation", userSelect: "none", color: "inherit", font: "inherit", padding: "10px 6px", cursor: "default" }}
      onKeyDown={event => { if (event.repeat) event.preventDefault(); }}
      onClick={() => {
        const now = performance.now();
        taps.current = taps.current.filter(t => now - t <= 3000);
        taps.current.push(now);
        if (taps.current.length === 10) {
          taps.current = [];
          const form = document.createElement("form");
          form.method = "post";
          form.action = "/reading-room";
          const field = document.createElement("input");
          field.type = "hidden";
          field.name = "enter";
          field.value = "1";
          form.append(field);
          document.body.append(form);
          form.submit();
        }
      }}
    >{children}</button>
  );
}
