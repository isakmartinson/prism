"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

export function SmoothScrollProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ReactLenis
      root
      options={{
        anchors: true,
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
