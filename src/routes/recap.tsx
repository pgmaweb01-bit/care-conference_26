import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Download, ExternalLink, FileText, Images, Quote } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/section";
import { EVENT, POLICY_LAYERS } from "@/data/conference";
import { GALLERY_TEASER } from "@/data/gallery";
import { RECAP } from "@/data/recap";

const COMMUNIQUE_PDF = "/care-conference-2026-communique.pdf";
const COMMUNIQUE_FILE_NAME = "The-Care-Conference-2026-Communique.pdf";

export const Route = createFileRoute("/recap")({
  head: () => ({
    meta: [
      { title: "Post-Conference Recap — The Care Conference 2026" },
      {
        name: "description",
        content:
          "The Care Conference 2026 convened on 19 November 2026 in Lagos and put forward one position: home healthcare is infrastructure. Read the communiqué, the Ministry’s charge and the way forward.",
      },
      { property: "og:title", content: "Post-Conference Recap — The Care Conference 2026" },
      {
        property: "og:description",
        content:
          "350+ delegates, five policy layers and a national charge: read what happened at The Care Conference 2026 and what comes next.",
      },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "/recap" },
    ],
    links: [{ rel: "canonical", href: "/recap" }],
  }),
  component: RecapPage,
});

function RecapPage() {
  return (
    <>
      <PageHero
        eyebrow="Post-Conference Recap"
        title="The conference ended. The work has not."
        lede={RECAP.lede}
        backgroundImage="/gallery-2026/MCA2026_40.jpg"
      >
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3.5 font-display text-sm font-bold uppercase tracking-[0.1em] text-accent-foreground transition-opacity hover:opacity-90"
          >
            <Images className="size-4" />
            View the Photos
          </Link>
          <a
            href="#communique"
            className="inline-flex items-center gap-2 rounded-md border border-white/25 px-6 py-3.5 font-display text-sm font-bold uppercase tracking-[0.1em] text-ink-foreground transition-colors hover:bg-white/10"
          >
            <FileText className="size-4" />
            Read the Communiqué
          </a>
        </div>
        <p className="mt-6 font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-foreground/60">
          {RECAP.date} &middot; {RECAP.venue}
        </p>
      </PageHero>

      {/* COMMUNIQUÉ DOCUMENT */}
      <section className="section-pad">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="The Communiqué"
            title="Read the document, as issued."
            lede="The full post-conference communiqué from The Care Conference 2026, embedded below. Read it here or download a copy."
          />

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={COMMUNIQUE_PDF}
              download={COMMUNIQUE_FILE_NAME}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 font-display text-sm font-bold uppercase tracking-[0.1em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Download className="size-4" />
              Download PDF
            </a>
            <a
              href={COMMUNIQUE_PDF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-input px-6 py-3.5 font-display text-sm font-bold uppercase tracking-[0.1em] transition-colors hover:bg-secondary"
            >
              <ExternalLink className="size-4" />
              Open in New Tab
            </a>
          </div>

          <div
            id="communique"
            className="mt-8 scroll-mt-24 overflow-hidden rounded-xl border border-border bg-card shadow-sm"
          >
            <iframe
              src={`${COMMUNIQUE_PDF}#view=FitH`}
              title="The Care Conference 2026 Communiqué"
              className="h-[75vh] w-full"
            />
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Having trouble viewing?{" "}
            <a
              href={COMMUNIQUE_PDF}
              download={COMMUNIQUE_FILE_NAME}
              className="font-medium text-primary hover:underline"
            >
              Download the PDF
            </a>{" "}
            and open it in your preferred PDF reader.
          </p>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-px bg-border">
          {RECAP.stats.map((stat) => (
            <div key={stat.label} className="bg-background px-6 py-8 text-center sm:py-10">
              <p className="font-display text-4xl font-extrabold text-primary sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* THE CONVENING */}
      <section className="section-pad">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="The Convening"
              title="One day. One room. One position."
              lede="The conference was built as a single working day: testimony, evidence, panels and a plan, held together by the people who deliver and receive care."
            />
            <div className="mt-8 rounded-lg border border-border bg-card p-6">
              <p className="eyebrow text-primary">The theme</p>
              <p className="mt-3 font-display text-lg font-bold leading-snug">{RECAP.theme}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{RECAP.subtitle}</p>
              <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
                {RECAP.date}
                <br />
                {RECAP.venue}
              </p>
            </div>
          </div>
          <div className="lg:col-span-7">
            {RECAP.convening.map((paragraph) => (
              <p key={paragraph} className="mt-5 text-lg leading-relaxed first:mt-0">
                {paragraph}
              </p>
            ))}
            <div className="mt-8">
              <h3 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-primary">
                The programme carried
              </h3>
              <ul className="mt-5 space-y-4">
                {RECAP.programme.map((item) => (
                  <li key={item} className="flex gap-4">
                    <span className="mt-2 block size-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="leading-relaxed text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: "url('/gallery-2026/MCA2026_20.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/70" />
        <div className="relative mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:py-24">
          <Quote className="size-10 text-accent" aria-hidden="true" />
          <blockquote className="mt-6 font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {RECAP.closing}
          </blockquote>
          <div className="mt-8">
            <p className="font-display text-sm font-bold">{RECAP.signature.name}</p>
            <p className="mt-1 text-sm text-ink-foreground/60">{RECAP.signature.role}</p>
          </div>
        </div>
      </section>

      {/* THE POSITION */}
      <section id="the-position" className="section-pad scroll-mt-20 bg-linen">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="The Position"
            title="Home healthcare is health system infrastructure."
            lede={RECAP.position}
          />

          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {POLICY_LAYERS.map((layer) => (
              <article key={layer.no} className="bg-card p-7">
                <p className="font-display text-3xl font-extrabold text-primary/25">{layer.no}</p>
                <h3 className="mt-3 font-display text-base font-bold leading-snug">
                  {layer.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{layer.body}</p>
              </article>
            ))}
            <div className="flex flex-col justify-between bg-primary p-7 text-primary-foreground">
              <p className="eyebrow text-primary-foreground/70">The spine</p>
              <p className="mt-6 font-display text-xl font-bold leading-tight">
                You cannot finance care you cannot count.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-7">
              <FileText className="size-5 text-primary" aria-hidden="true" />
              <p className="mt-4 leading-relaxed text-muted-foreground">{RECAP.dataNote}</p>
            </div>
            <div className="rounded-lg border-l-3 border-accent bg-card p-7">
              <p className="eyebrow text-accent">The point of greatest risk</p>
              <p className="mt-4 font-display text-lg font-bold leading-snug">
                The transition from hospital to home.
              </p>
              <p className="mt-3 leading-relaxed text-muted-foreground">{RECAP.riskNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* THE OUTCOME */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <p className="eyebrow text-primary-foreground/60">The Outcome</p>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight lg:text-4xl">
              {RECAP.outcome.title}
            </h2>
          </div>
          <div className="lg:col-span-8">
            <p className="font-display text-xl font-bold leading-snug lg:text-2xl">
              {RECAP.outcome.body}
            </p>
            <p className="mt-5 max-w-[62ch] leading-relaxed text-primary-foreground/75">
              {RECAP.outcome.detail}
            </p>
            <p className="mt-8 inline-block border-t border-primary-foreground/25 pt-5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-primary-foreground/80">
              From the conference hall into the policy process.
            </p>
          </div>
        </div>
      </section>

      {/* WAY FORWARD */}
      <section className="section-pad">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="The Way Forward"
            title="From convening to drafting."
            lede="Five things follow the conference, and each one has a home in the policy work now beginning."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {RECAP.wayForward.map((step, index) => (
              <article key={step.title} className="rounded-lg border border-border bg-card p-7">
                <span className="font-display text-sm font-bold text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
            {RECAP.updates}
          </p>
        </div>
      </section>

      {/* APPRECIATION */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow="Appreciation" title="The room made the argument." />
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              {RECAP.appreciation}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-lg border border-border bg-background p-7">
              <p className="font-display text-base font-bold">{RECAP.signature.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{RECAP.signature.credentials}</p>
              <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
                {RECAP.signature.role}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {EVENT.organiser}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY TEASER */}
      <section className="section-pad">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="The Day in Pictures"
              title="One hundred and twenty photographs from the room."
              lede="Arrivals, keynotes, panels, pitches and the people who made the day."
            />
            <Link
              to="/gallery"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-border px-7 py-3.5 font-display text-sm font-bold uppercase tracking-[0.1em] transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              Open the Gallery
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {GALLERY_TEASER.slice(0, 6).map((src) => (
              <Link key={src} to="/gallery" className="group relative overflow-hidden rounded-lg">
                <img
                  src={src}
                  alt="The Care Conference 2026"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-0 bg-ink/0 transition-colors group-hover:bg-ink/15" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
