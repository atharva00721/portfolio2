import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import NextImage from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Project } from '../../types';

type Group = NonNullable<Project['gallery']>[number];

interface ProjectGalleryProps {
  gallery: Group[];
  borderClass: string;
  mutedText: string;
}

const arrowClass = 'p-2 rounded-full border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors';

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
    <div className={`absolute inset-0 from-white/60 dark:from-black/60 to-transparent ${side === 'left' ? 'bg-linear-to-r' : 'bg-linear-to-l'}`} />
  </div>
);

const Carousel: React.FC<{
  group: Group;
  borderClass: string;
  mutedText: string;
  onOpen: (url: string) => void;
}> = ({ group, borderClass, mutedText, onOpen }) => {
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
    observer.observe(track.current);
    return () => observer.disconnect();
  }, [updateEdges]);

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    el?.scrollBy({ left: direction * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className={`p-8 border-b ${borderClass}`}>
      <div className="flex items-center justify-between gap-4 mb-1">
        <h3 className="font-serif italic text-xl">{group.title}</h3>
        <div className="flex gap-2 shrink-0">
          <button type="button" aria-label={`Scroll ${group.title} back`} onClick={() => scroll(-1)} className={arrowClass}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" aria-label={`Scroll ${group.title} forward`} onClick={() => scroll(1)} className={arrowClass}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      {group.note && <p className={`text-sm ${mutedText}`}>{group.note}</p>}
      <div className="relative mt-6">
      <div ref={track} onScroll={updateEdges} className="flex gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {group.images.map((image) => (
          <figure key={image.url} className={`shrink-0 snap-start ${phone ? 'w-[45%] sm:w-[31%]' : 'w-full'}`}>
            <button type="button" onClick={() => onOpen(image.url)} className="block w-full cursor-zoom-in">
              <NextImage
                src={image.url}
                alt={image.alt}
                width={phone ? 640 : 1600}
                height={phone ? 1391 : 1000}
                sizes={phone ? '(min-width: 640px) 200px, 45vw' : '(min-width: 1024px) 600px, 90vw'}
                className={`w-full h-auto border ${borderClass} ${phone ? 'rounded-2xl' : 'rounded-sm'}`}
              />
            </button>
            <figcaption className={`mt-2 text-xs ${mutedText}`}>{image.alt}</figcaption>
          </figure>
        ))}
      </div>
      <EdgeBlur side="left" visible={edges.left} />
      <EdgeBlur side="right" visible={edges.right} />
      </div>
    </div>
  );
};

const ProjectGallery: React.FC<ProjectGalleryProps> = ({ gallery, borderClass, mutedText }) => {
  const images = gallery.flatMap((group) => group.images.map((image) => ({ ...image, group: group.title })));
  const count = images.length;
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef(0);
  const isOpen = open !== null;

  const move = useCallback(
    (step: number) => setOpen((i) => (i === null ? i : (i + step + count) % count)),
    [count],
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'Escape') setOpen(null);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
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
          borderClass={borderClass}
          mutedText={mutedText}
          onOpen={(url) => setOpen(images.findIndex((image) => image.url === url))}
        />
      ))}

      {current && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          className="fixed inset-0 z-[100] flex flex-col bg-black/95 text-white p-4"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const delta = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(delta) > 50) move(delta < 0 ? 1 : -1);
          }}
        >
          <button type="button" aria-label="Close" autoFocus className="self-end p-2 text-white/70 hover:text-white">
            <X size={28} />
          </button>
          <div className="flex flex-1 min-h-0 items-center gap-2">
            <button type="button" aria-label="Previous image" onClick={(e) => { e.stopPropagation(); move(-1); }} className="p-2 text-white/70 hover:text-white">
              <ChevronLeft size={40} />
            </button>
            <div className="relative flex-1 h-full" onClick={(e) => e.stopPropagation()}>
              <NextImage key={current.url} src={current.url} alt={current.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <button type="button" aria-label="Next image" onClick={(e) => { e.stopPropagation(); move(1); }} className="p-2 text-white/70 hover:text-white">
              <ChevronRight size={40} />
            </button>
          </div>
          <p className="pt-3 text-center text-sm text-white/70">
            {current.group}: {current.alt} · {open! + 1} / {count}
          </p>
        </div>,
        document.body,
      )}
    </>
  );
};

export default ProjectGallery;
