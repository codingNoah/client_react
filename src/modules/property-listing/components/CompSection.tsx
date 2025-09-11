import React, { useCallback, useEffect, useRef, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Section = {
  value: string;
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
};

export function CompSection({
  sections,
  className,
}: {
  sections: Section[];
  className?: string;
}) {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const sectionsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const [active, setActive] = useState<string>(sections[0]?.value ?? "");
  const [sectionsReady, setSectionsReady] = useState(false);
  const scrollContainerRef = useRef<Window | HTMLElement | null>(null);

  const getScrollParent = (el: Element | null): HTMLElement | null => {
    let node: HTMLElement | null = el as HTMLElement | null;
    while (node && node.parentElement) {
      node = node.parentElement;
      const style = node ? window.getComputedStyle(node) : null;
      if (!style) continue;
      const overflowY = style.overflowY;
      const isScrollable =
        (overflowY === "auto" || overflowY === "scroll") &&
        node.scrollHeight > node.clientHeight;
      if (isScrollable) return node;
    }
    return null;
  };

  const scrollToSection = useCallback((value: string) => {
    const el = sectionsRef.current[value];
    if (!el) return;
    try {
      el.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });
    } catch {
      const rect = el.getBoundingClientRect();
      const current = window.scrollY || document.documentElement.scrollTop;
      const target =
        current + rect.top + rect.height / 2 - window.innerHeight / 2;
      window.scrollTo({ top: Math.max(target, 0), behavior: "smooth" });
    }
    setActive(value);
  }, []);

  // Setup scroll tracking once sections are mounted
  useEffect(() => {
    if (!sectionsReady) return;
    const firstSection = sectionsRef.current[sections[0]?.value ?? ""];
    const container =
      getScrollParent(headerRef.current || firstSection) ?? window;
    scrollContainerRef.current = container;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const containerEl = scrollContainerRef.current;
        const centerRefY =
          containerEl && containerEl !== window
            ? (containerEl as HTMLElement).getBoundingClientRect().top +
              (containerEl as HTMLElement).clientHeight / 2
            : window.innerHeight / 2;

        let best: { key: string; dist: number } | null = null;
        for (const s of sections) {
          const el = sectionsRef.current[s.value];
          if (!el) continue;
          const r = el.getBoundingClientRect();
          const center = r.top + r.height / 2;
          const dist = Math.abs(center - centerRefY);
          if (!best || dist < best.dist) best = { key: s.value, dist };
        }
        if (best && best.key !== active) setActive(best.key);
        ticking = false;
      });
    };

    if (container === window) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    } else {
      (container as HTMLElement).addEventListener(
        "scroll",
        onScroll as any,
        { passive: true } as any,
      );
      window.addEventListener("resize", onScroll);
    }

    // Run once to set the correct initial active, even before user interaction
    onScroll();

    return () => {
      if (container === window) {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      } else {
        (container as HTMLElement).removeEventListener(
          "scroll",
          onScroll as any,
        );
        window.removeEventListener("resize", onScroll);
      }
    };
  }, [sectionsReady, sections, active]);

  // Helper to assign refs and detect readiness
  const bindSectionRef = (value: string) => (el: HTMLDivElement | null) => {
    sectionsRef.current[value] = el;
    const allPresent = sections.every((s) => sectionsRef.current[s.value]);
    if (allPresent && !sectionsReady) setSectionsReady(true);
  };

  return (
    <div className={"flex w-full flex-col " + (className ?? "")}>
      {/* Sticky Header Nav */}
      <div
        ref={headerRef}
        className="dark:bg-background/80 sticky top-0 z-20 -mx-4 -mt-4 mb-4 border-b border-[hsl(218_26%_92%)] bg-white/80 px-4 py-3 backdrop-blur dark:border-white/40"
      >
        <Tabs
          value={active}
          onValueChange={scrollToSection}
          className="w-full p-0"
        >
          <TabsList className="flex w-full justify-start gap-6 border-0 !bg-transparent p-0">
            {sections.map((s) => (
              <TabsTrigger
                key={s.value}
                value={s.value}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(s.value);
                }}
                className="text-muted-foreground !hover:bg-transparent data-[state=active]:border-primary data-[state=active]:text-primary flex max-w-fit items-center gap-2 rounded-none border-0 border-b-2 border-transparent !bg-transparent px-0 pb-2 !shadow-none hover:bg-none focus-visible:!bg-transparent focus-visible:ring-0 data-[state=active]:!bg-none dark:!bg-transparent dark:hover:!bg-transparent dark:active:!bg-transparent dark:data-[state=active]:border-white dark:data-[state=active]:!bg-transparent dark:data-[state=active]:text-white"
              >
                {s.icon}
                {s.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Sections stacked vertically */}
      <div className="flex min-h-[50dvh] w-full flex-col gap-6">
        {sections.map((s) => (
          <div
            key={s.value}
            id={`section-${s.value}`}
            ref={bindSectionRef(s.value)}
            className="scroll-mt-24"
          >
            {s.content}
          </div>
        ))}
      </div>
    </div>
  );
}

export default CompSection;
