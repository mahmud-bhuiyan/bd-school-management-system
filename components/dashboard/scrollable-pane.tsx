"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SCROLLBAR_HIDE_MS = 900;

function useScrollPaneClass(className?: string) {
  const [scrolling, setScrolling] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  const onScroll = useCallback(
    (e: React.UIEvent<HTMLElement>, prop?: React.UIEventHandler<HTMLElement>) => {
      prop?.(e);
      setScrolling(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => {
        setScrolling(false);
        hideTimer.current = null;
      }, SCROLLBAR_HIDE_MS);
    },
    []
  );

  const merged = [
    "scroll-pane",
    scrolling ? "scroll-pane--scrolling" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return { mergedClassName: merged, onScroll };
}

type DivProps = Omit<React.ComponentPropsWithoutRef<"div">, "className"> & {
  className?: string;
};

export function ScrollablePane({ className, children, onScroll, ...rest }: DivProps) {
  const { mergedClassName, onScroll: flashOnScroll } = useScrollPaneClass(className);

  return (
    <div
      {...rest}
      className={mergedClassName}
      onScroll={(e) => flashOnScroll(e, onScroll)}
    >
      {children}
    </div>
  );
}

type UlProps = Omit<React.ComponentPropsWithoutRef<"ul">, "className"> & {
  className?: string;
};

export function ScrollableUl({ className, children, onScroll, ...rest }: UlProps) {
  const { mergedClassName, onScroll: flashOnScroll } = useScrollPaneClass(className);

  return (
    <ul
      {...rest}
      className={mergedClassName}
      onScroll={(e) => flashOnScroll(e, onScroll)}
    >
      {children}
    </ul>
  );
}
