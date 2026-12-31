"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ArtistJar from "./ArtistJar";
import type { ArtistEntry } from "@/features/artists/artists";
import styles from "./artist-showcase.module.css";

// Artists wall (Riles 2026-12-30): every featured artist's biggest
// picture lines up in one horizontal wall, panel against panel with
// no gap, sliding slowly sideways and looping. The panel at the
// center of the screen is the current artist; a small intro line
// sits under it. The jar and its name column shrink to the far
// left of the wall and may cover the left picture. Hovering a big
// picture simply swaps it for that artist's two smaller works,
// seamless halves, no fragment animation. The position is always
// normalized into [0, count), so wheel/drag/tween wrap forever in
// both directions over the cloned panels: no end, no empty space.
const WHEEL_ROWS_PER_PX = 0.008;
const WHEEL_MAX_ROWS = 2;
const INITIAL_INDEX = 1; // rests on Rhema, like the original axis
function wrapOffset(value: number, count: number): number {
  let wrapped = ((value % count) + count) % count;
  if (wrapped > count / 2) wrapped -= count;
  return wrapped;
}

// Infinite loop: fold any position back into [0, count). The track
// renders three copies, so position p and p +/- count look identical;
// normalizing on every update means the wall can roll forever in
// either direction and never runs off the cloned panels.
function normalizePosition(value: number, count: number): number {
  return ((value % count) + count) % count;
}

export default function ArtistShowcase({ items }: { items: ArtistEntry[] }) {
  const count = items.length;
  // Position in panels (float). 0 centers the first artist.
  const [position, setPosition] = useState(INITIAL_INDEX);
  const [panelWidth, setPanelWidth] = useState(480);
  const [hovered, setHovered] = useState<string | null>(null);
  const [tapped, setTapped] = useState<string | null>(null);
  const positionRef = useRef(INITIAL_INDEX);
  const pausedRef = useRef(false);
  const tweenRef = useRef<{ from: number; to: number; start: number } | null>(
    null,
  );
  const wallRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ lastX: number; moved: number } | null>(null);
  const suppressClickRef = useRef(false);

  const activeIndex =
    count === 0 ? -1 : ((Math.round(position) % count) + count) % count;
  const active = activeIndex >= 0 ? items[activeIndex] : undefined;

  const commitPosition = useCallback(
    (next: number) => {
      const normalized = normalizePosition(next, count);
      positionRef.current = normalized;
      setPosition(normalized);
    },
    [count],
  );

  // Measure one panel so the track can center the current panel.
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const measure = () => {
      const panel = wall.querySelector<HTMLElement>("[data-panel]");
      if (panel) setPanelWidth(panel.offsetWidth);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wall);
    return () => observer.disconnect();
  }, []);

  // Slow auto-slide. Pauses on hover, drag, and reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      last = now; void last;
      const tween = tweenRef.current;
      if (tween) {
        const t = Math.min(1, (now - tween.start) / 650);
        const eased = 1 - Math.pow(1 - t, 3);
        const next = tween.from + (tween.to - tween.from) * eased;
        commitPosition(next);
        if (t >= 1) tweenRef.current = null;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [commitPosition]);

  // Original axis behavior: mouse wheel rolls it by hand, manual only.
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      tweenRef.current = null;
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const rows = Math.max(-WHEEL_MAX_ROWS, Math.min(WHEEL_MAX_ROWS, delta * WHEEL_ROWS_PER_PX));
      commitPosition(positionRef.current + rows);
    };
    wall.addEventListener("wheel", onWheel, { passive: false });
    return () => wall.removeEventListener("wheel", onWheel);
  }, [commitPosition]);

  const bringToCenter = useCallback(
    (index: number) => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false;
        return;
      }
      const delta = wrapOffset(index - positionRef.current, count);
      if (Math.abs(delta) < 0.02) return;
      tweenRef.current = {
        from: positionRef.current,
        to: positionRef.current + delta,
        start: performance.now(),
      };
    },
    [count],
  );

  // Drag the wall sideways by hand.
  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    suppressClickRef.current = false;
    dragRef.current = { lastX: event.clientX, moved: 0 };
    tweenRef.current = null;
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.lastX;
    drag.lastX = event.clientX;
    drag.moved += Math.abs(dx);
    commitPosition(positionRef.current - dx / panelWidth);
  };
  const endDrag = () => {
    if (dragRef.current && dragRef.current.moved > 6) {
      suppressClickRef.current = true;
    }
    dragRef.current = null;
  };

  if (!active) return null;

  // Three copies of the list so the loop never shows an edge.
  const copies = [-count, 0, count];
  const trackX = -position * panelWidth;

  return (
    <div className={styles.wallWrap}>
      <div
        ref={wallRef}
        className={styles.wall}
        data-testid="artist-wall"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          endDrag();
          pausedRef.current = false;
          setHovered(null);
        }}
      >
        <div
          className={styles.track}
          style={{
            transform: `translateX(calc(50vw - ${panelWidth / 2 + count * panelWidth}px + ${trackX}px))`,
          }}
        >
          {copies.flatMap((base) =>
            items.map((item, index) => {
              const slot = base + index;
              const key = `${base}-${item.id}`;
              const isCenter = slot === Math.round(position);
              const revealed = hovered === key || tapped === key;
              const large = item.photos?.large;
              const small = item.photos?.small;
              return (
                <button
                  key={key}
                  type="button"
                  data-panel="true"
                  data-testid={`wall-panel-${item.id}`}
                  data-center={isCenter}
                  className={`${styles.panel} ${revealed ? styles.revealed : ""}`}
                  aria-label={item.name}
                  aria-pressed={isCenter}
                  onMouseEnter={() => {
                    pausedRef.current = true;
                    setHovered(key);
                  }}
                  onMouseLeave={() => {
                    pausedRef.current = false;
                    setHovered(null);
                  }}
                  onFocus={() => {
                    pausedRef.current = true;
                    setHovered(key);
                  }}
                  onBlur={() => {
                    pausedRef.current = false;
                    setHovered(null);
                  }}
                  onClick={() => {
                    // Touch: first tap swaps to the two small pics, tap again centers.
                    if (
                      window.matchMedia("(hover: none)").matches &&
                      tapped !== key
                    ) {
                      setTapped(key);
                      pausedRef.current = true;
                      return;
                    }
                    setTapped(null);
                    pausedRef.current = false;
                    bringToCenter(index);
                  }}
                >
                  {/* Underneath: the artist's smaller works, two
                      halves, no gap. */}
                  {small ? (
                    <span
                      className={`${styles.smallMosaic} ${
                        small.length === 4
                          ? styles.smallGrid4
                          : small.length === 3
                            ? styles.smallGrid3
                            : small.length > 2
                              ? styles.smallGrid
                              : ""
                      } ${
                        item.id === "izabela-ciesinska"
                          ? styles.smallGridIzabela
                          : item.id === "joan-zander-millard"
                            ? styles.smallGridJoan
                            : ""
                      }`}
                      aria-hidden="true"
                    >
                      {small.map((src, i) => (
                        <span
                          key={i}
                          className={styles.smallHalf}
                          style={{ backgroundImage: `url("${src}")` }}
                        />
                      ))}
                    </span>
                  ) : null}
                  {/* On top: the big picture. Hover simply fades it
                      out, leaving the two small pics. No shatter. */}
                  {large ? (
                    <span
                      aria-hidden="true"
                      className={styles.bigPic}
                      style={{ backgroundImage: `url("${large}")` }}
                    />
                  ) : null}
                </button>
              );
            }),
          )}
        </div>

        {/* Jar + name axis, shrunk to the far left of the wall. */}
        <div className={styles.axis} data-testid="artist-axis">
          {/* Jar stays fixed in one spot, directly above where
              Kassandra Gandionco's name sits at rest. It does not
              move, shift, or rotate as the names roll. No shadow. */}
          <ArtistJar
            angle={90}
            reducedMotion={false}
            className={styles.jar}
            style={{
              width: 64,
              height: 64,
              transform: "translateY(28px)",
            }}
          />
          <div className={styles.names}>
            {items.map((item, index) => {
              const offset = wrapOffset(index - position, count);
              const distance = Math.abs(offset);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.name} ${
                    index === activeIndex ? styles.nameActive : ""
                  }`}
                  style={{
                    transform: `translateY(${75 + offset * 21}px) translateY(-50%)`,
                    opacity: Math.max(0, 1 - distance / 2.6),
                  }}
                  onClick={() => bringToCenter(index)}
                  aria-pressed={index === activeIndex}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Small intro under the center picture. */}
      <div className={styles.intro} data-testid="artist-intro">
        <p className={styles.introLine}>
          <span className={styles.introName}>{active.name}</span>
          {[active.region, active.line].filter(Boolean).length > 0
            ? ` · ${[active.region, active.line].filter(Boolean).join(" · ")}`
            : ""}
        </p>
        {active.bio ? <p className={styles.introBio}>{active.bio}</p> : null}
      </div>
    </div>
  );
}
