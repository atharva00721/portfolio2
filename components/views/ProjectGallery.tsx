"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import NextImage from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Project } from '@/types';

type Group = NonNullable<Project['gallery']>[number];

interface ProjectGalleryProps {
  gallery: Group[];
}

const arrowClass =
  'inline-flex size-9 items-center justify-center rounded-full border border-rule text-ink-soft transition-colors hover:border-ink-muted hover:text-ink aria-disabled:cursor-not-allowed aria-disabled:opacity-35';

/** Stacked blurs, each masked closer to the edge, so the blur ramps up gradually. */
const EdgeBlur: React.FC<{ side: 'left' | 'right'; visible: boolean }> = ({ side, visible }) => (
  <div
    aria-hidden
    className={`pointer-events-none absolute inset-y-0 w-8 transition-opacity duration-300 ${side === 'left' ? 'left-0' : 'right-0'} ${visible ? 'opacity-100' : 'opacity-0'}`}
  >
    {[0.5, 1, 2, 3].map((blur, i) => {
      const mask = `linear-gradient(to ${side}, transparent ${i * 20}%, black ${i * 20 + 40}%)`;
      return (
        <div
          key={blur}
          className="absolute inset-0"
          style={{ backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`, maskImage: mask, WebkitMaskImage: mask }}
        />
      );
    })}
    <div className={`absolute inset-0 from-[var(--edge,var(--color-paper))]/70 to-transparent ${side === 'left' ? 'bg-linear-to-r' : 'bg-linear-to-l'}`} />
  </div>
);

const Carousel: React.FC<{
  group: Group;
  onOpen: (url: string) => void;
}> = ({ group, onOpen }) => {
  const track = useRef<HTMLDivElement>(null);
  const phone = group.layout === 'phone';

  const [edges, setEdges] = useState({ left: false, right: false });

  const updateEdges = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    if (!track.current) return;
    const observer = new ResizeObserver(updateEdges);
    // The images can change width while the track itself stays the same.
    for (const el of [track.current, ...track.current.children]) observer.observe(el);
    return () => observer.disconnect();
  }, [updateEdges]);

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    el?.scrollBy({ left: direction * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="border-b p-6 md:p-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl italic">{group.title}</h3>
          {group.note && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{group.note}</p>}
        </div>
        <div className="flex shrink-0 gap-2" hidden={!edges.left && !edges.right}>
          <button type="button" aria-label={`Scroll ${group.title} back`} aria-disabled={!edges.left} onClick={() => edges.left && scroll(-1)} className={arrowClass}>
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label={`Scroll ${group.title} forward`} aria-disabled={!edges.right} onClick={() => edges.right && scroll(1)} className={arrowClass}>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="relative mt-6">
        <div
          ref={track}
          onScroll={updateEdges}
          tabIndex={0}
          role="region"
          aria-label={`${group.title} images`}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory rounded-sm pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {group.images.map((image) => (
            <figure key={image.url} className={`shrink-0 snap-start ${phone ? 'w-[44%] sm:w-[30%] lg:w-[21%]' : 'w-[88%] sm:w-[82%]'}`}>
              <button type="button" onClick={() => onOpen(image.url)} className="block w-full cursor-zoom-in rounded-[inherit]">
                <NextImage
                  src={image.url}
                  alt={image.alt}
                  width={phone ? 640 : 1600}
                  height={phone ? 1391 : 1000}
                  sizes={phone ? '(min-width: 1024px) 220px, (min-width: 640px) 30vw, 44vw' : '(min-width: 640px) 900px, 88vw'}
                  className={`w-full border border-rule ${group.cropped ? 'aspect-video object-cover object-top' : 'h-auto'} ${phone ? 'rounded-2xl' : 'rounded-sm'}`}
                />
              </button>
              <figcaption className="mt-2 text-xs text-ink-muted">{image.alt}</figcaption>
            </figure>
          ))}
        </div>
        <EdgeBlur side="left" visible={edges.left} />
        <EdgeBlur side="right" visible={edges.right} />
      </div>
    </div>
  );
};

const ProjectGallery: React.FC<ProjectGalleryProps> = ({ gallery }) => {
  const images = gallery.flatMap((group) => group.images.map((image) => ({ ...image, group: group.title })));
  const count = images.length;
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = open !== null;

  const move = useCallback(
    (step: number) => setOpen((i) => (i === null ? i : (i + step + count) % count)),
    [count],
  );

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const opener = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'Escape') setOpen(null);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      dialog?.close();
      opener?.focus({ preventScroll: true });
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, move]);

  const current = open === null ? null : images[open];

  return (
    <>
      {gallery.map((group) => (
        <Carousel
          key={group.title}
          group={group}
          onOpen={(url) => setOpen(images.findIndex((image) => image.url === url))}
        />
      ))}

      {current && createPortal(
        <dialog
          ref={dialogRef}
          onCancel={() => setOpen(null)}
          aria-modal="true"
          aria-label={current.alt}
          className="fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none flex-col bg-black/95 p-2 text-white sm:p-4"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const delta = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(delta) > 50) move(delta < 0 ? 1 : -1);
          }}
        >
          <button type="button" aria-label="Close" className="self-end p-2 text-white/70 hover:text-white" onClick={() => setOpen(null)}>
            <X size={28} aria-hidden="true" />
          </button>
          <div className="flex min-h-0 flex-1 items-center gap-2">
            <button type="button" aria-label="Previous image" onClick={(e) => { e.stopPropagation(); move(-1); }} className="p-1 text-white/70 hover:text-white sm:p-2">
              <ChevronLeft size={28} aria-hidden="true" />
            </button>
            <div className="relative h-full flex-1" onClick={(e) => e.stopPropagation()}>
              <NextImage key={current.url} src={current.url} alt={current.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <button type="button" aria-label="Next image" onClick={(e) => { e.stopPropagation(); move(1); }} className="p-1 text-white/70 hover:text-white sm:p-2">
              <ChevronRight size={28} aria-hidden="true" />
            </button>
          </div>
          <p className="pt-3 text-center font-mono text-xs text-white/70">
            {current.group}: {current.alt} · {open! + 1} / {count}
          </p>
        </dialog>,
        document.body,
      )}
    </>
  );
};

export default ProjectGallery;
