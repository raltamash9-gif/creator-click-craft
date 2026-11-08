import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Reveal, SectionLabel } from "@/components/Reveal";
import { categories, projects } from "@/lib/projects";
import { thumbnailAlt, videoDetails } from "@/lib/project-presentation";

const spanClass: Record<string, string> = {
  wide: "md:col-span-2",
  regular: "md:col-span-2",
};

function AmbientThumbnailCard({ src, children }: { src: string; children: ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [glowVisible, setGlowVisible] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      setGlowVisible(true);
      return;
    }

    let frame = 0;
    let removalTimer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      if (entry.isIntersecting) {
        if (removalTimer !== undefined) window.clearTimeout(removalTimer);
        setNearViewport(true);
        setGlowVisible(false);
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => setGlowVisible(true));
      } else {
        cancelAnimationFrame(frame);
        setGlowVisible(false);
        removalTimer = window.setTimeout(() => setNearViewport(false), 600);
      }
    }, { rootMargin: "100% 0px" });

    observer.observe(wrapper);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      if (removalTimer !== undefined) window.clearTimeout(removalTimer);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="thumbnail-card-shell"
      data-glow-visible={glowVisible ? "true" : undefined}
    >
      {nearViewport && (
        <img
          aria-hidden="true"
          alt=""
          src={src}
          decoding="async"
          className="thumbnail-ambient-glow"
        />
      )}
      {children}
    </div>
  );
}

export function Work({
  filter,
  onFilterChange,
}: {
  filter: string;
  onFilterChange: (value: string) => void;
}) {
  const isChannel = !(categories as readonly string[]).includes(filter);
  const visible = projects.filter((p) => {
    if (filter === "All") return true;
    if (isChannel) return p.channel === filter;
    return p.category === filter;
  });

  return (
    <section id="work" className="py-28 lg:py-40">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <Reveal>
            <SectionLabel>Featured Work</SectionLabel>
            <h2 className="mt-6 max-w-2xl text-[clamp(2.5rem,4.4vw,4rem)] leading-[1.02] font-extrabold">
              Thumbnails built to win the scroll.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-base leading-relaxed text-muted-foreground lg:text-lg">
              Every frame is designed around one question: what makes this creator's ideal viewer
              stop moving?
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.05}>
          <div className="mt-12 flex flex-wrap gap-2 lg:mt-16">
            {categories.map((c) => {
              const active = filter === c;
              return (
                <button
                  key={c}
                  type="button"
                  data-cursor="button"
                  onClick={() => onFilterChange(c)}
                  className={`relative rounded-full px-4 py-2 text-sm transition-colors duration-300 ${
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-primary"
                    />
                  )}
                  <span className={`relative z-10 tracking-wide ${active ? "" : "rounded-full"}`}>{c}</span>
                  {!active && (
                    <span className="pointer-events-none absolute inset-0 rounded-full border border-border" />
                  )}
                </button>
              );
            })}
            {isChannel && (
              <span className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm tracking-wide text-accent-foreground">
                {filter}
                <button
                  type="button"
                  data-cursor="button"
                  onClick={() => onFilterChange("All")}
                  className="opacity-80 transition-opacity hover:opacity-100"
                  aria-label="Clear channel filter"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
        </Reveal>

        <motion.div layout className="mt-12 grid gap-8 md:grid-cols-6 lg:mt-16 lg:gap-10">
          <AnimatePresence mode="popLayout">
            {visible.map((item, i) => (
              <motion.article
                key={item.slug}
                layout
                initial={{ opacity: 0, y: 50, scale: 0.94, rotateX: 8 }}
                whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.75, delay: (i % 6) * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className={`group ${spanClass[item.span]} [perspective:1200px] [will-change:transform]`}
              >
                <div>
                  <AmbientThumbnailCard src={item.src}>
                    <Link
                      to="/work/$slug"
                      params={{ slug: item.slug }}
                      data-cursor="view"
                      className="block"
                    >
                      <div className="card-hover">
                        <div className="card-frame relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-ink">
                          <img
                            src={item.src}
                            alt={thumbnailAlt(item)}
                            loading="lazy"
                            decoding="async"
                            width={1280}
                            height={720}
                            className="card-image-reveal h-full w-full object-cover"
                          />
                        </div>
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-1 pt-5 pb-2">
                          <div className="min-w-0">
                            <h3 className="truncate text-lg font-bold tracking-[0.015em]">{item.title}</h3>
                            <p className="mt-1 truncate text-sm tracking-wide text-muted-foreground">
                              {item.category} · {item.year}
                              {item.concept && <span className="ml-2 inline-block rounded border border-border px-1.5 py-0.5 text-[10px] text-subtle">Concept</span>}
                            </p>
                          </div>
                          <ArrowUpRight className="card-arrow h-5 w-5 shrink-0 text-subtle" />
                        </div>
                      </div>
                    </Link>
                  </AmbientThumbnailCard>
                  {videoDetails(item) && (
                    <div className="mt-2 flex items-center gap-3 px-1 text-xs text-muted-foreground">
                      <a href={videoDetails(item)?.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Watch video</a>
                      {videoDetails(item)?.views !== undefined && <span>{videoDetails(item)?.views?.toLocaleString("en-US")} views</span>}
                    </div>
                  )}
                </div>
              </motion.article>
            ))}

          </AnimatePresence>
        </motion.div>

        {visible.length === 0 && (
          <p className="mt-16 text-center text-muted-foreground">
            No projects in this category yet — try another filter.
          </p>
        )}
      </div>
    </section>
  );
}
