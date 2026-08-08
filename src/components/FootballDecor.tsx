import { useEffect, useRef, useState } from "react";

/**
 * Elementi decorativi a tema calcio:
 * - un pallone che rotola seguendo lo scroll della pagina
 * - una barra "linea di campo" che segue l'avanzamento della lettura
 */
export function BallScrollProgress() {
  const [p, setP] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (raf.current !== null) return;
      raf.current = requestAnimationFrame(() => {
        raf.current = null;
        const h = document.documentElement.scrollHeight - window.innerHeight;
        setP(h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-16 z-40 h-1 select-none"
    >
      <div
        className="h-full bg-pitch-gradient transition-[width] duration-150 ease-out"
        style={{ width: `${p * 100}%` }}
      />
      <div
        className="absolute -top-2 grid size-5 place-items-center rounded-full border-2 border-primary bg-background text-primary shadow-glow transition-[left] duration-150 ease-out"
        style={{ left: `calc(${p * 100}% - 10px)`, transform: `rotate(${p * 1080}deg)` }}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5 15.5 10l-1.3 4h-4.4L8.5 10z" fill="currentColor" stroke="none" />
          <path d="M12 3v4.5M3.4 9.6 8.5 10M20.6 9.6 15.5 10M6.6 19.5l3.2-5.5M17.4 19.5l-3.2-5.5" />
        </svg>
      </div>
    </div>
  );
}

/** Pallone fluttuante che reagisce al movimento del mouse (parallasse leggera). */
export function FloatingBalls() {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setPos({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const balls = [
    { top: "12%", left: "6%", size: 90, depth: 18, delay: "0s" },
    { top: "62%", left: "84%", size: 130, depth: -26, delay: "1.2s" },
    { top: "34%", left: "72%", size: 60, depth: 12, delay: "2.4s" },
  ];

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {balls.map((b, i) => (
        <span
          key={i}
          className="absolute animate-float text-primary/15"
          style={{
            top: b.top,
            left: b.left,
            animationDelay: b.delay,
            transform: `translate3d(${pos.x * b.depth}px, ${pos.y * b.depth}px, 0)`,
          }}
        >
          <svg width={b.size} height={b.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6.2 16.2 9.2 14.6 14h-5.2L7.8 9.2z" />
            <path d="M12 2v4.2M2.6 9 7.8 9.2M21.4 9l-5.2.2M6.2 20.4l3.2-6.4M17.8 20.4l-3.2-6.4" />
          </svg>
        </span>
      ))}
    </div>
  );
}
