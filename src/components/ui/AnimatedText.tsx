"use client";

import type { ElementType, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

export const animatedTextDefaults = {
  duration: 900,
  speed: 60,
  characterSet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%/+-_",
  unresolvedCharacterOpacity: 0.55,
} as const;

type AnimatedTextProps = {
  as?: Extract<ElementType, "span" | "p" | "h1" | "h2" | "h3" | "div">;
  animated?: boolean;
  children: ReactNode;
  className?: string;
  duration?: number;
  speed?: number;
  characterSet?: string;
  unresolvedCharacterOpacity?: number;
  triggerKey?: string | number;
};

type AnimatedCharacter = {
  character: string;
  resolved: boolean;
  opacity: number;
};

function textFromChildren(children: ReactNode) {
  return typeof children === "string" || typeof children === "number"
    ? String(children)
    : "";
}

function exactFrame(text: string): AnimatedCharacter[] {
  return [...text].map((character) => ({
    character,
    resolved: true,
    opacity: 1,
  }));
}

function randomCharacter(characterSet: string) {
  return characterSet[Math.floor(Math.random() * characterSet.length)] ?? "_";
}

function scrambledFrame(
  text: string,
  characterSet: string,
  unresolvedCharacterOpacity: number,
): AnimatedCharacter[] {
  return [...text].map((character) => {
    const shouldResolve = !/[A-Z0-9]/i.test(character);
    return {
      character: shouldResolve ? character : randomCharacter(characterSet),
      resolved: shouldResolve,
      opacity: shouldResolve ? 1 : unresolvedOpacity(unresolvedCharacterOpacity),
    };
  });
}

function unresolvedOpacity(baseOpacity: number) {
  return Math.min(1, Math.max(0.35, baseOpacity + (Math.random() - 0.5) * 0.4));
}

export function AnimatedText({
  as,
  animated = true,
  children,
  className = "",
  duration = animatedTextDefaults.duration,
  speed = animatedTextDefaults.speed,
  characterSet = animatedTextDefaults.characterSet,
  unresolvedCharacterOpacity = animatedTextDefaults.unresolvedCharacterOpacity,
  triggerKey,
}: AnimatedTextProps) {
  const Tag = as ?? "span";
  const text = textFromChildren(children);
  const [frame, setFrame] = useState<AnimatedCharacter[]>(() => exactFrame(text));
  const previousTriggerKey = useRef(triggerKey);

  useEffect(() => {
    if (!animated || previousTriggerKey.current === triggerKey) return;
    previousTriggerKey.current = triggerKey;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const reducedMotionTimeout = window.setTimeout(() => {
        setFrame(exactFrame(text));
      }, 0);
      return () => window.clearTimeout(reducedMotionTimeout);
    }

    const initialFrame = scrambledFrame(
      text,
      characterSet,
      unresolvedCharacterOpacity,
    );
    const unresolvedIndices = initialFrame
      .map((character, index) => (character.resolved ? -1 : index))
      .filter((index) => index >= 0)
      .sort(() => Math.random() - 0.5);

    if (unresolvedIndices.length === 0) {
      const exactFrameTimeout = window.setTimeout(() => {
        setFrame(exactFrame(text));
      }, 0);
      return () => window.clearTimeout(exactFrameTimeout);
    }

    const startedAt = performance.now();
    const interval = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / duration);
      const resolvedCount = progress >= 1
        ? unresolvedIndices.length
        : Math.floor(progress * unresolvedIndices.length);
      const resolvedSet = new Set(unresolvedIndices.slice(0, resolvedCount));

      setFrame(
        initialFrame.map((character, index) => {
          if (resolvedSet.has(index)) {
            return {
              character: text[index] ?? character.character,
              resolved: true,
              opacity: 1,
            };
          }

          if (character.resolved) return character;

          return {
            character: randomCharacter(characterSet),
            resolved: false,
            opacity: unresolvedOpacity(unresolvedCharacterOpacity),
          };
        }),
      );

      if (progress >= 1) {
        window.clearInterval(interval);
        setFrame(exactFrame(text));
      }
    }, Math.max(16, speed));

    const initialFrameTimeout = window.setTimeout(() => {
      setFrame(initialFrame);
    }, 0);

    return () => {
      window.clearTimeout(initialFrameTimeout);
      window.clearInterval(interval);
    };
  }, [animated, characterSet, duration, speed, text, triggerKey, unresolvedCharacterOpacity]);

  return (
    <Tag className={`relative ${className}`} aria-label={text}>
      <span className="sr-only">{text}</span>
      <span className="invisible whitespace-pre" aria-hidden="true">{text}</span>
      <span className="absolute inset-0 whitespace-pre" aria-hidden="true">
        {frame.map((character, index) => (
          <span key={`${index}-${character.resolved ? "resolved" : "unresolved"}`} style={{ opacity: character.opacity }}>
            {character.character}
          </span>
        ))}
      </span>
    </Tag>
  );
}
