'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useStageReady } from '@/lib/stage';
import type { ProjectScreen } from '@/lib/content';
import { useEffect, useRef, useState } from 'react';
import styles from './ProjectCover.module.css';

export function ProjectCover({ id, name, category, year, screens, priority }: {
  id: string;
  name: string;
  category: string;
  year: string;
  screens: ProjectScreen[];
  priority: boolean;
}) {
  const card = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const ready = useStageReady();

  useEffect(() => {
    const element = card.current;
    if (!element || !ready || element.dataset.entered) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.entered = 'true';
      observer.disconnect();
    }, { threshold: 0.12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ready]);

  useEffect(() => {
    const element = card.current;
    if (!element) return;
    const motion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      element?.style.removeProperty('--pitch');
      element?.style.removeProperty('--yaw');
    }
    function move(event: PointerEvent) {
      if (!element || !motion.matches || event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = element.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        element.style.setProperty('--pitch', `${-y * 6}deg`);
        element.style.setProperty('--yaw', `${x * 8}deg`);
      });
    }
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerleave', reset);
    motion.addEventListener('change', reset);
    return () => {
      reset();
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);

  function selectScreen(index: number) {
    const track = rail.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (!track || !slide) return;
    const first = track.firstElementChild as HTMLElement;
    track.scrollTo({
      left: slide.offsetLeft - first.offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <article ref={card} data-tone={id} className={styles.cover}>
      <div className={styles.caption}>
        <p className={styles.category}>{category} · {year}</p>
        <h2 className={styles.title}>{name}</h2>
        <Link href={`/projects/${id}`} aria-label={`Read the ${name} case study`} className={styles.link}><span aria-hidden className={styles.arrow}>↗</span></Link>
      </div>
      <div className={styles.stage}>
        <div
          ref={rail}
          id={`screens-${id}`}
          className={styles.planes}
          onScroll={(event) => {
            const track = event.currentTarget;
            const max = track.scrollWidth - track.clientWidth;
            if (max > 0) setSelected(Math.round(track.scrollLeft / max * (screens.length - 1)));
          }}
        >
          {screens.map((screen, index) => (
            <div key={screen.src} className={index === 0 ? styles.lead : styles.detail}>
              <Image src={screen.src} alt={screen.alt} fill priority={priority && index === 0}
                sizes={index === 0 ? '(min-width: 768px) 40vw, 83vw' : '(min-width: 768px) 25vw, 83vw'}
                className="object-cover object-top" />
            </div>
          ))}
        </div>
      </div>
      {screens.length > 1 && (
        <div className={styles.switcher} role="group" aria-label={`${name} screen previews`}>
          {screens.map((screen, index) => (
            <button key={screen.src} type="button" aria-controls={`screens-${id}`} aria-pressed={selected === index}
              onClick={() => selectScreen(index)}>
              {screen.label}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
