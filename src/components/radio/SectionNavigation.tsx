"use client";

import type { RefObject } from "react";
import { useCallback, useRef, useState } from "react";
import { useLenis } from "lenis/react";

export const sectionItems = [
  { id: "radio", label: "RADIO" },
  { id: "frequencies", label: "FREQUENCIES" },
  { id: "about", label: "ABOUT" },
] as const;

export type SectionId = (typeof sectionItems)[number]["id"];

type SectionNavigationProps = {
  sectionRefs: Record<SectionId, RefObject<HTMLElement | null>>;
  onActiveChange: (section: SectionId) => void;
};

export function SectionNavigation({ sectionRefs, onActiveChange }: SectionNavigationProps) {
  const [activeSection, setActiveSection] = useState<SectionId>("radio");
  const activeSectionRef = useRef<SectionId>("radio");

  const handleScroll = useCallback(
    (lenis: { scroll: number }) => {
      const currentScroll = lenis.scroll + window.innerHeight * 0.45;
      let nextSection: SectionId = "radio";

      for (const item of sectionItems) {
        const element = sectionRefs[item.id].current;
        if (element && currentScroll >= element.offsetTop) {
          nextSection = item.id;
        }
      }

      if (nextSection !== activeSectionRef.current) {
        activeSectionRef.current = nextSection;
        setActiveSection(nextSection);
        onActiveChange(nextSection);
      }
    },
    [onActiveChange, sectionRefs],
  );

  const lenis = useLenis(handleScroll);

  const navigateTo = (section: SectionId) => {
    const target = sectionRefs[section].current;
    if (!target) return;
    lenis?.scrollTo(target, { offset: 0 });
  };

  return (
    <nav className="fixed right-8 top-1/2 z-[5] grid -translate-y-1/2 gap-3 max-[800px]:bottom-[22px] max-[800px]:right-5 max-[800px]:top-auto max-[800px]:grid-cols-3 max-[800px]:translate-y-0" aria-label="Section navigation">
      {sectionItems.map((item) => (
        <button
          key={item.id}
          className={`font-mono grid grid-cols-[auto_auto] gap-2 border-0 bg-transparent p-0 text-left text-[9px] uppercase leading-[normal] tracking-[0.16em] ${activeSection === item.id ? "text-foreground" : "text-muted"}`}
          type="button"
          onClick={() => navigateTo(item.id)}
          aria-current={activeSection === item.id ? "page" : undefined}
        >
          <span className="text-[rgb(239_238_233_/_44%)]">{item.id === "radio" ? "01" : item.id === "frequencies" ? "02" : "03"}</span>
          {item.label}
        </button>
      ))}
    </nav>
  );
}
