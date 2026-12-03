import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { PageHero } from "@/components/section";
import { EVENT } from "@/data/conference";
import { ALL_GALLERY_PHOTOS, GALLERY_CHAPTERS } from "@/data/gallery";

const PHOTO_INDEX = new Map(ALL_GALLERY_PHOTOS.map((photo, index) => [photo.src, index]));

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Conference Gallery — The Care Conference 2026" },
      {
        name: "description",
        content:
          "Sixty photographs from The Care Conference 2026, held on 19 November 2026 at IALA Hub, The Chair Centre, Lagos. Free to view, no sign-in required.",
      },
      { property: "og:title", content: "Conference Gallery — The Care Conference 2026" },
      {
        property: "og:description",
        content: "Arrivals, keynotes, panels, pitches and the people who made the day.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const [active, setActive] = useState<number | null>(null);

  const close = useCallback(() => setActive(null), []);
  const step = useCallback((direction: number) => {
    setActive((current) => {
      if (current === null) return current;
      return (current + direction + ALL_GALLERY_PHOTOS.length) % ALL_GALLERY_PHOTOS.length;
    });
  }, []);

  useEffect(() => {
    if (active === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [active, close, step]);

  const current = active === null ? null : ALL_GALLERY_PHOTOS[active];

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="The Care Conference 2026, in pictures."
        lede="Sixty photographs from 19 November 2026 — the room filling, the case being made, the rooms and pitches, and the people who carried the day."
        backgroundImage="/gallery-2026/MCA2026_24.jpg"
      >
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-md border border-white/25 px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.12em] text-ink-foreground/80">
            <Images className="size-4" />
            Free to view. No sign-in.
          </span>
          <Link
            to="/recap"
            className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3.5 font-display text-sm font-bold uppercase tracking-[0.1em] text-accent-foreground transition-opacity hover:opacity-90"
          >
            Read the Recap
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </PageHero>

      {/* CHAPTER NAV */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8">
          <nav aria-label="Gallery sections" className="flex flex-wrap gap-2">
            {GALLERY_CHAPTERS.map((chapter) => (
              <a
                key={chapter.id}
                href={`#${chapter.id}`}
                className="rounded-full border border-border px-4 py-2 font-display text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
              >
                {chapter.title}
              </a>
            ))}
          </nav>
          <p className="mt-4 max-w-[70ch] text-xs leading-relaxed text-muted-foreground">
            Photographs are shared for personal and editorial use with credit to {EVENT.organiser}.
            To request a correction or the removal of an image, please{" "}
            <Link to="/contact" className="font-medium text-primary hover:underline">
              contact us
            </Link>
            .
          </p>
        </div>
      </section>

      {/* CHAPTERS */}
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        {GALLERY_CHAPTERS.map((chapter, chapterIndex) => (
          <section
            key={chapter.id}
            id={chapter.id}
            className={`scroll-mt-24 ${chapterIndex > 0 ? "mt-20 border-t border-border pt-16" : ""}`}
          >
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow text-primary">
                  {String(chapterIndex + 1).padStart(2, "0")} /{" "}
                  {String(GALLERY_CHAPTERS.length).padStart(2, "0")}
                </p>
                <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight lg:text-3xl">
                  {chapter.title}
                </h2>
                <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
                  {chapter.note}
                </p>
              </div>
              <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {chapter.photos.length} photographs
              </p>
            </div>

            <div className="mt-7 columns-1 gap-4 sm:columns-2 lg:columns-3">
              {chapter.photos.map((photo) => {
                const index = PHOTO_INDEX.get(photo.src);
                return (
                  <figure key={photo.src} className="mb-4 break-inside-avoid">
                    <button
                      type="button"
                      onClick={() => setActive(index ?? null)}
                      className="group block w-full overflow-hidden rounded-lg bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      aria-label={`Open photograph: ${photo.caption}`}
                    >
                      <img
                        src={photo.src}
                        alt={photo.caption}
                        loading="lazy"
                        decoding="async"
                        className="w-full transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </button>
                    <figcaption className="mt-2 px-0.5 text-xs leading-relaxed text-muted-foreground">
                      {photo.caption}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* BOTTOM CTA */}
      <section className="border-t border-border bg-linen">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 lg:flex-row lg:items-center">
          <div>
            <p className="eyebrow text-primary">The record of the day</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold lg:text-3xl">
              What the room agreed, and what comes next.
            </h2>
            <p className="mt-2 max-w-[60ch] text-muted-foreground">
              Read the post-conference recap: the position, the Ministry’s charge and the way
              forward.
            </p>
          </div>
          <Link
            to="/recap"
            className="group inline-flex shrink-0 items-center gap-2 rounded-md bg-primary px-7 py-4 font-display text-sm font-bold uppercase tracking-[0.1em] text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Read the Recap
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* LIGHTBOX */}
      {current ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="size-5" />
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              step(-1);
            }}
            aria-label="Previous photograph"
            className="absolute left-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              step(1);
            }}
            aria-label="Next photograph"
            className="absolute right-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
          >
            <ChevronRight className="size-6" />
          </button>

          <figure
            className="flex max-h-full w-full max-w-6xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={current.src}
              alt={current.caption}
              className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
            />
            <figcaption className="mt-4 flex max-w-3xl flex-col items-center gap-1 px-4 text-center">
              <span className="text-sm leading-relaxed text-white/90">{current.caption}</span>
              <span className="text-xs text-white/50">
                {(active ?? 0) + 1} / {ALL_GALLERY_PHOTOS.length}
              </span>
            </figcaption>
          </figure>
        </div>
      ) : null}
    </>
  );
}
