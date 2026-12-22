import { useEffect, useRef } from 'react';

export type AtmosphereKind = 'lluvia' | 'polvo';

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Vida sobre una ilustración: lluvia o motas de polvo a la luz del gas, más
 * jirones de niebla (CSS). Dibuja a 30 fps, solo mientras se ve en pantalla,
 * y se queda quieta si el sistema pide reducir el movimiento.
 */
export function Atmosphere({ kind }: { kind: AtmosphereKind }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || calm()) return;
    let raf = 0;
    let last = 0;
    let visible = true;
    const rain = kind === 'lluvia';
    const drops = Array.from({ length: rain ? 90 : 34 }, () => ({ x: Math.random(), y: Math.random(), z: 0.35 + Math.random() * 0.65, p: Math.random() * 6.28 }));

    const size = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    };
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden || t - last < 33) return;
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);
      for (const d of drops) {
        if (rain) {
          d.y += dt * (1.5 + d.z * 1.3);
          d.x -= dt * 0.14;
          if (d.y > 1.05) {
            d.y = -0.1;
            d.x = Math.random() * 1.15;
          }
          ctx.strokeStyle = `rgba(214, 224, 226, ${0.1 + d.z * 0.16})`;
          ctx.lineWidth = d.z;
          ctx.beginPath();
          ctx.moveTo(d.x * w, d.y * h);
          ctx.lineTo(d.x * w + 3 * d.z, d.y * h - 20 * d.z);
          ctx.stroke();
        } else {
          d.y -= dt * 0.012 * d.z;
          d.x += dt * 0.01 * Math.sin(t / 2600 + d.p);
          if (d.y < -0.02) d.y = 1.02;
          ctx.fillStyle = `rgba(255, 214, 150, ${0.1 + 0.32 * d.z * (0.5 + 0.5 * Math.sin(t / 1500 + d.p))})`;
          ctx.beginPath();
          ctx.arc(d.x * w, d.y * h, 0.6 + d.z * 0.9, 0, 6.28);
          ctx.fill();
        }
      }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting));
    io.observe(canvas);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [kind]);

  return (
    <div className={`atmosphere ${kind}`} aria-hidden="true">
      <i className="mist" />
      <i className="mist b" />
      <canvas ref={ref} />
    </div>
  );
}
