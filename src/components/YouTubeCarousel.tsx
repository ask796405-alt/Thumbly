import { useState, useEffect, useRef } from 'react';

interface IconItem {
  id: string;
  label: string;
  svg: JSX.Element;
}

const icons: IconItem[] = [
  {
    id: 'play',
    label: 'YouTube',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
        <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zM9 16V8l8 4-8 4z" />
      </svg>
    ),
  },
  {
    id: 'shorts',
    label: 'Shorts',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
        <path d="M10 14.65v-5.3L15 12l-5 2.65zm7.77-4.33c-.77-.32-1.2-.5-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-1.29.68-2.07 2.04-2 3.49.07 1.42.93 2.67 2.22 3.25.03.01 1.2.5 1.2.5L6 14.94c-1.84.96-2.53 3.23-1.56 5.06.97 1.84 3.24 2.53 5.07 1.56L18 17.06c1.29-.68 2.06-2.04 1.99-3.49-.07-1.42-.94-2.68-2.22-3.25z" />
      </svg>
    ),
  },
  {
    id: 'channel',
    label: 'Channel',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
      </svg>
    ),
  },
];

function CarouselItem({ icon }: { icon: IconItem }) {
  return (
    <div className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border border-border/30 bg-surface/40 backdrop-blur-sm whitespace-nowrap shrink-0">
      <span className="text-text-secondary">{icon.svg}</span>
      <span className="text-[10px] sm:text-xs text-text-secondary/70 font-medium tracking-wide uppercase">{icon.label}</span>
    </div>
  );
}

export default function YouTubeCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const speedRef = useRef(-40);
  const targetRef = useRef(-40);
  const setWidthRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    setWidthRef.current = track.scrollWidth / 3;

    const animate = (time: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = time;
        rafRef.current = requestAnimationFrame(animate);
        return;
      }

      const delta = Math.min(time - lastTimeRef.current, 50);
      lastTimeRef.current = time;

      speedRef.current += (targetRef.current - speedRef.current) * 0.08;

      offsetRef.current += (speedRef.current * delta) / 1000;

      const sw = setWidthRef.current;
      if (sw > 0) {
        offsetRef.current = ((offsetRef.current % sw) + sw) % sw - sw;
      }

      track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const setHovered = () => { targetRef.current = 40; };
  const setNormal = () => { targetRef.current = -40; };

  const tripled = [...icons, ...icons, ...icons];

  return (
    <div className="mt-4 sm:mt-5">
      <div
        className="relative overflow-hidden"
        onMouseEnter={setHovered}
        onMouseLeave={setNormal}
        onTouchStart={setHovered}
        onTouchEnd={setNormal}
      >
        <div
          ref={trackRef}
          className="flex items-center gap-1.5 sm:gap-2.5 w-max will-change-transform"
        >
          {tripled.map((icon, i) => (
            <CarouselItem key={`${icon.id}-${i}`} icon={icon} />
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-bg to-transparent pointer-events-none z-10" />
        <div className="absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-bg to-transparent pointer-events-none z-10" />
      </div>
    </div>
  );
}
