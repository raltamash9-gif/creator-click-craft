import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowUpRight, Wand2, Check } from "lucide-react";


import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Contact";
import { Reveal, SectionLabel } from "@/components/Reveal";
import { getProject, projects, type Project } from "@/lib/projects";
import { thumbnailAlt } from "@/lib/project-presentation";

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return { project };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Case study unavailable — Altamash Design Portfolio" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const t = `${loaderData.project.title} — Thumbnail Case Study | ALTAMASH Design Portfolio`;
    const d = `${loaderData.project.descriptor ? `${loaderData.project.descriptor}. ` : ""}${loaderData.project.overview}`.slice(0, 155);
    const url = `https://altamashportfolio.lovable.app/work/${encodeURIComponent(params.slug)}`;
    const imageUrl = new URL(loaderData.project.src, "https://altamashportfolio.lovable.app").href;
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: t },
        { name: "twitter:description", content: d },
        { property: "og:image", content: imageUrl },
        { name: "twitter:image", content: imageUrl },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  notFoundComponent: CaseNotFound,
  component: CaseStudyPage,
});

function CaseNotFound() {
  return (
    <div className="shell flex min-h-screen flex-col items-center justify-center text-center">
      <h1 className="text-4xl font-extrabold">Case study not found</h1>
      <Link to="/" className="mt-6 text-accent underline">
        Back to Altamash Design Portfolio
      </Link>
    </div>
  );
}

function CaseStudyPage() {
  const { project } = Route.useLoaderData() as { project: Project };
  const [revealed, setRevealed] = useState(false);
  const related = project.related
    .map((slug: string) => projects.find((p) => p.slug === slug))
    .filter((p): p is Project => Boolean(p));

  return (
    <div className="relative z-[2] min-h-screen bg-transparent">

      <Nav />
      <main className="relative z-[1] bg-transparent pt-32 lg:pt-40">
        <div className="shell">
          <Reveal>
            <Link
              to="/"
              hash="work"
              data-cursor="link"
              className="inline-flex items-center gap-2 text-sm tracking-wide text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              All work
            </Link>

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className={`shadow-lift mt-8 flex items-center justify-center overflow-hidden rounded-[2rem] border border-border bg-ink ${project.processSteps ? "aspect-video p-0" : "p-6 lg:min-h-[500px]"}`}
            >
              <img
                src={project.src}
                alt={thumbnailAlt(project)}
                decoding="async"
                width={1920}
                height={1080}
                className={project.processSteps ? "h-full w-full object-contain" : "h-auto max-h-[70vh] w-full object-contain"}
              />
            </motion.div>
          </Reveal>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" }}
          >
            <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <h1 className="max-w-3xl text-[clamp(2.4rem,5vw,4.4rem)] leading-[1.02] font-extrabold">
                {project.title}
              </h1>
              {project.descriptor && (
                <p className="mt-4 max-w-2xl text-sm leading-relaxed tracking-wide text-muted-foreground lg:text-base">
                  {project.descriptor}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {[project.category, project.channel, project.year].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-border px-4 py-2 text-[11px] tracking-[0.14em] text-subtle uppercase"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Overview + challenge */}
        <section className="py-20 lg:py-28">
          <div className="shell grid gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal>
              <SectionLabel>Project Overview</SectionLabel>
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
                {project.overview.split("\n\n").map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <SectionLabel>Creative Challenge</SectionLabel>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
                {project.challenge}
              </p>
              <ul className="mt-8 space-y-3">
                {project.challengePoints.map((p, i) => (
                  <motion.li
                    key={p}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ duration: 0.5, delay: 0.5 + i * 0.1, ease: "easeOut" }}
                    className="flex gap-3 text-sm text-muted-foreground"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {p}
                  </motion.li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* Design thinking */}
        <section className="py-24 lg:py-32">
          <div className="shell">
            <Reveal>
              <SectionLabel>{project.processSteps ? "Creative Direction" : "Design Thinking"}</SectionLabel>
              <h2 className="mt-6 max-w-2xl text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05] font-extrabold">
                Why every decision was made.
              </h2>
            </Reveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2">
              {project.thinking.map((t, i) => (
                <Reveal key={t.heading} delay={(i % 2) * 0.07}>
                  <div className=" h-full glass-card rounded-3xl p-8">
                    <h3 className="text-lg font-bold tracking-[0.015em]">{t.heading}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Visual breakdown / PSD layer reveal */}
        <section className="py-24 lg:py-32">
          <div className="shell">
            <Reveal>
              <SectionLabel>{project.processLabel ?? "Visual Breakdown"}</SectionLabel>
              <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <h2 className="max-w-2xl text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05] font-extrabold">
                {project.processSteps ? "From story to final frame." : "How the composite was built."}
                </h2>
                {!project.processSteps && (
                  <button
                    type="button"
                    data-cursor="button"
                    onClick={() => setRevealed((v) => !v)}
                    className="hover:shadow-glow inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-[transform,opacity,color,background-color,border-color] duration-300 hover:scale-[1.03] hover:bg-accent"
                  >
                    <Wand2 className="h-4 w-4" />
                    {revealed ? "Hide Design Process" : "Reveal Design Process"}
                  </button>
                )}
              </div>
            </Reveal>

            {project.processSteps ? (
              <ol className="mt-12">
                {project.processSteps.map((step, i) => (
                  <li
                    key={step.title}
                    className="relative grid gap-2 border-l border-border pb-8 pl-8 last:border-transparent sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-8 sm:pb-10"
                  >
                    <span className="absolute -left-2 top-1 grid h-4 w-4 place-items-center rounded-full border border-border bg-background text-[8px] font-semibold text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-base font-bold tracking-[0.015em]">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                  </li>
                ))}
              </ol>
            ) : (
            <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
              <div className="shadow-lift relative aspect-[16/9] overflow-hidden rounded-3xl border border-border bg-ink">
                <img
                  src={project.src}
                  alt={thumbnailAlt(project)}
                  loading="lazy"
                  decoding="async"
                  width={1280}
                  height={720}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <AnimatePresence>
                  {revealed &&
                    project.layers.map((layer, i) => (
                      <motion.span
                        key={layer.name}
                        aria-hidden
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.75, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.6, delay: i * 0.75, ease: "easeInOut" }}
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(${140 + i * 24}deg, oklch(0.16 0.005 260 / 0.85), transparent 65%)`,
                        }}
                      />
                    ))}
                </AnimatePresence>
              </div>

              <ol className="space-y-3">
                {project.layers.map((layer, i) => (
                  <motion.li
                    key={layer.name}
                    initial={false}
                    animate={
                      revealed
                        ? { opacity: 1, x: 0 }
                        : { opacity: 0.35, x: -8 }
                    }
                    transition={{
                      duration: 0.7,
                      delay: revealed ? i * 0.75 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="glass-card rounded-2xl p-5"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="text-[11px] tracking-[0.2em] text-subtle">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-base font-bold tracking-[0.015em]">{layer.name}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {layer.body}
                    </p>
                  </motion.li>
                ))}
              </ol>
            </div>
            )}
          </div>
        </section>

        {/* Tools */}
        <section className="py-24 lg:py-32">
          <div className="shell">
            <Reveal>
              <SectionLabel>Tools Used</SectionLabel>
              <h2 className="mt-6 text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05] font-extrabold">
                The toolkit behind the frame.
              </h2>
            </Reveal>
            <div className="mt-10 flex flex-wrap gap-3">
              {project.tools.map((tool, i) => (
                <Reveal key={tool} delay={Math.min(i * 0.05, 0.3)}>
                  <span className=" inline-flex items-center gap-2 glass-card rounded-full px-5 py-3 text-sm tracking-wide">
                    <Check className="h-4 w-4 text-accent" />
                    {tool}
                  </span>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Final thumbnail */}
        <section className="py-24 lg:py-32">
          <div className="shell">
            <Reveal>
              <SectionLabel>Final Thumbnail</SectionLabel>
              <div className="shadow-lift mt-8 overflow-hidden rounded-[2rem] border border-border bg-ink">
                <img
                  src={project.src}
                  alt={thumbnailAlt(project)}
                  loading="lazy"
                  decoding="async"
                  width={1280}
                  height={720}
                  className="h-auto w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Related */}
        <section className="border-t border-border py-24 lg:py-32">
          <div className="shell">
            <Reveal>
              <SectionLabel>Related Projects</SectionLabel>
              <h2 className="mt-6 text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05] font-extrabold">
                Keep exploring.
              </h2>
            </Reveal>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {related.map((r, i) => (
                <Reveal key={r.slug} delay={i * 0.07}>
                  <Link
                    to="/work/$slug"
                    params={{ slug: r.slug }}
                    data-cursor="view"
                    className="group block"
                  >
                    <motion.div
                      whileHover={{ y: -10 }}
                      transition={{ type: "spring", stiffness: 240, damping: 22 }}
                      className=" overflow-hidden glass-card rounded-3xl p-3 transition-shadow duration-500"
                    >
                      <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-ink">
                        <img
                          src={r.src}
                          alt={thumbnailAlt(r)}
                          loading="lazy"
                  decoding="async"
                          width={1280}
                          height={720}
                          className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-4 px-3 pt-5 pb-2">
                        <div className="min-w-0">
                        <h3 className="truncate text-base font-bold tracking-[0.015em]">{r.title}</h3>
                        <p className="mt-1 truncate text-sm tracking-wide text-muted-foreground">
                          {r.category} · {r.year}
                        </p>
                        </div>
                        <ArrowUpRight className="h-5 w-5 shrink-0 text-subtle transition-[transform,opacity,color,background-color,border-color] duration-300 group-hover:rotate-45 group-hover:text-accent" />
                      </div>
                    </motion.div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
