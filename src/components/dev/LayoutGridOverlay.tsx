"use client";

import { useEffect, useState } from "react";

const columnLabels = Array.from({ length: 12 }, (_, index) => index + 1);

export function LayoutGridOverlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey || event.key.toLowerCase() !== "g") return;
      event.preventDefault();
      setVisible((current) => !current);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (process.env.NODE_ENV !== "development" || !visible) return null;

  return (
    <aside className="font-mono pointer-events-none fixed inset-0 z-20 px-8 text-[9px] uppercase tracking-[0.12em] text-[rgb(255_125_178_/_78%)] max-[800px]:px-5" aria-hidden="true">
      <div className="absolute inset-y-0 left-8 right-8 bg-[linear-gradient(to_right,rgb(255_125_178_/_24%)_1px,transparent_1px)] bg-[length:calc(100%_/_12)_100%] max-[800px]:left-5 max-[800px]:right-5" />
      <div className="absolute inset-y-0 left-8 right-8 z-[1] grid grid-cols-12 max-[800px]:left-5 max-[800px]:right-5">
        {columnLabels.map((label) => (
          <span className="pt-2 pl-1" key={label}>{String(label).padStart(2, "0")}</span>
        ))}
      </div>
      <p className="absolute right-8 top-[10px] z-[1] m-0 text-[rgb(255_125_178_/_90%)] max-[800px]:right-5">12-column grid · Ctrl + G</p>
    </aside>
  );
}
