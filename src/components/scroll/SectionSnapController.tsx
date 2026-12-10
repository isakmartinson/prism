"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import type { VirtualScrollData } from "lenis";
import type { SectionId } from "@/components/radio/SectionNavigation";
import { sectionSnapConfig } from "@/config/scroll";

type SectionSnapControllerProps = {
  sectionRefs: Record<SectionId, React.RefObject<HTMLElement | null>>;
};

const sectionIds: SectionId[] = ["radio", "frequencies", "about"];

export function SectionSnapController({ sectionRefs }: SectionSnapControllerProps) {
  const lenis = useLenis();
  const sceneTouchActive = useRef(false);

  useEffect(() => {
    if (!lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timeoutId: number | undefined;
    let gestureDirection = 0;
    let gestureBaseIndex = 0;

    const getAnchors = () =>
      sectionIds.map((id) => sectionRefs[id].current?.offsetTop ?? 0);

    const getDirectionalBaseIndex = (scroll: number, direction: number, anchors: number[]) => {
      if (direction > 0) {
        let index = 0;
        for (let anchorIndex = 1; anchorIndex < anchors.length; anchorIndex += 1) {
          if (anchors[anchorIndex] <= scroll + 1) index = anchorIndex;
        }
        return index;
      }

      let index = anchors.length - 1;
      for (let anchorIndex = 0; anchorIndex < anchors.length; anchorIndex += 1) {
        if (anchors[anchorIndex] >= scroll - 1) {
          index = anchorIndex;
          break;
        }
      }
      return index;
    };

    const canSnapTouch = () =>
      sectionIds.every((id) => {
        const element = sectionRefs[id].current;
        return element ? element.scrollHeight <= window.innerHeight + 2 : true;
      });

    const settle = () => {
      timeoutId = undefined;
      if (!gestureDirection || sceneTouchActive.current) return;

      const anchors = getAnchors();
      const baseAnchor = anchors[gestureBaseIndex] ?? 0;
      const nextIndex = Math.max(
        0,
        Math.min(anchors.length - 1, gestureBaseIndex + gestureDirection),
      );
      const nextAnchor = anchors[nextIndex] ?? baseAnchor;
      const distance = Math.abs(nextAnchor - baseAnchor);
      const distanceTravelled = Math.abs(lenis.scroll - baseAnchor);
      const threshold = Math.min(
        0.95,
        Math.max(0.05, sectionSnapConfig.threshold / sectionSnapConfig.sensitivity),
      );
      const targetIndex = distance > 0 && distanceTravelled / distance >= threshold ? nextIndex : gestureBaseIndex;
      const target = anchors[targetIndex];

      if (typeof target === "number") {
        lenis.scrollTo(target, {
          duration: sectionSnapConfig.duration,
          easing: sectionSnapConfig.easing,
          userData: { initiator: "section-snap" },
        });
      }

      gestureDirection = 0;
    };

    const scheduleSettle = (delay: number) => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(settle, delay);
    };

    const handleVirtualScroll = ({ deltaY, event }: VirtualScrollData) => {
      const isTouch = event.type.includes("touch");
      if ((isTouch && !canSnapTouch()) || (isTouch && sceneTouchActive.current)) return;
      if (event.type === "touchmove") return;

      const direction = Math.sign(deltaY);
      if (!direction) return;

      const anchors = getAnchors();
      if (gestureDirection !== direction) {
        gestureDirection = direction;
        gestureBaseIndex = getDirectionalBaseIndex(lenis.scroll, direction, anchors);
      }

      scheduleSettle(isTouch ? sectionSnapConfig.touchIdleDetectionMs : sectionSnapConfig.idleDetectionMs);
    };

    const handlePointerDown = (event: PointerEvent) => {
      sceneTouchActive.current = event.pointerType === "touch" && event.target instanceof Element && Boolean(event.target.closest("canvas"));
    };

    const handlePointerEnd = () => {
      sceneTouchActive.current = false;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) return;

      const focusedElement = document.activeElement;
      if (focusedElement instanceof HTMLElement && focusedElement !== document.body && focusedElement.matches("button, a, input, textarea, select, [contenteditable='true']")) return;

      const direction = ["ArrowUp", "PageUp"].includes(event.key) ? -1 : 1;
      if (!["Home", "End"].includes(event.key)) {
        const anchors = getAnchors();
        const baseIndex = getDirectionalBaseIndex(lenis.scroll, direction, anchors);
        const targetIndex = Math.max(0, Math.min(anchors.length - 1, baseIndex + direction));
        const target = anchors[targetIndex];

        event.preventDefault();
        if (typeof target === "number") {
          lenis.scrollTo(target, {
            duration: sectionSnapConfig.duration,
            easing: sectionSnapConfig.easing,
            userData: { initiator: "keyboard-section-snap" },
          });
        }

        gestureDirection = 0;
        return;
      }

      scheduleSettle(sectionSnapConfig.idleDetectionMs);
    };

    const removeVirtualScroll = lenis.on("virtual-scroll", handleVirtualScroll);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerEnd, { passive: true });
    window.addEventListener("pointercancel", handlePointerEnd, { passive: true });
    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      removeVirtualScroll();
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [lenis, sectionRefs]);

  return null;
}
