"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
export function HomeCarousel({ images }: { images: string[] }) {
  const slides = [...new Set(images.filter(Boolean))].slice(0, 8);
  const [ready, setReady] = useState(false);
  const [index, setIndex] = useState(0),
    [dragging, setDragging] = useState(false),
    [focused, setFocused] = useState(false),
    [paused, setPaused] = useState(false),
    [reduced, setReduced] = useState(true),
    [visible, setVisible] = useState(true);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  useEffect(
    () =>
      setIndex((current) => Math.min(current, Math.max(0, slides.length - 1))),
    [slides.length],
  );
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(media.matches);
    preference();
    media.addEventListener("change", preference);
    const visibility = () => setVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (
      paused ||
      dragging ||
      focused ||
      reduced ||
      !visible ||
      !ready ||
      slides.length < 2
    )
      return;
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % slides.length),
      6000,
    );
    return () => clearTimeout(timer);
  }, [
    index,
    paused,
    dragging,
    focused,
    reduced,
    visible,
    ready,
    slides.length,
  ]);
  const go = (next: number) => setIndex((next + slides.length) % slides.length);
  if (!slides.length) return null;
  return (
    <section
      className={`home-carousel${dragging ? " is-dragging" : ""}`}
      aria-label="Carrusel de portada"
      aria-roledescription="carrusel"
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setFocused(false);
      }}
      onPointerDown={(event) => {
        if (
          !event.isPrimary ||
          event.button !== 0 ||
          slides.length < 2 ||
          (event.target as HTMLElement).closest("button")
        )
          return;
        pointer.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
      }}
      onPointerUp={(event) => {
        const start = pointer.current;
        if (!start || start.id !== event.pointerId) return;
        pointer.current = null;
        setDragging(false);
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
          go(index + (dx < 0 ? 1 : -1));
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={() => {
        pointer.current = null;
        setDragging(false);
      }}
      onLostPointerCapture={() => {
        pointer.current = null;
        setDragging(false);
      }}
      onDragStart={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(index + 1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(index - 1);
        }
      }}
    >
      {slides.length > 1 && (
        <div className="carousel-controls">
          <button
            type="button"
            className="carousel-playback"
            aria-label={
              paused || reduced ? "Reanudar carrusel" : "Pausar carrusel"
            }
            disabled={reduced}
            onClick={() => setPaused((current) => !current)}
          >
            {paused || reduced ? (
              <Play size={16} aria-hidden="true" />
            ) : (
              <Pause size={16} aria-hidden="true" />
            )}
            <span>{paused || reduced ? "Reanudar" : "Pausar"}</span>
          </button>
          <span className="carousel-status" role="status">
            {reduced
              ? "Movimiento reducido"
              : paused
                ? "Pausado"
                : focused
                  ? "Pausado por foco"
                  : dragging
                    ? "Pausado al arrastrar"
                    : !visible
                      ? "Pausado en segundo plano"
                      : "Automático"}
          </span>
          <div className="carousel-dots" aria-label="Elegir imagen de portada">
            {slides.map((src, i) => (
              <button
                type="button"
                key={src}
                aria-label={`Mostrar imagen ${i + 1}`}
                aria-current={index === i ? "true" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </div>
      )}
      <div className="carousel-viewport">
        <div className="carousel-frame">
          {slides.map((src, i) => (
            <div
              className={`carousel-slide${index === i ? " is-active" : ""}`}
              key={src}
              aria-hidden={index !== i}
              aria-label={`Imagen ${i + 1} de ${slides.length}`}
              role="group"
              aria-roledescription="diapositiva"
              data-image={src}
            >
              {(i === 0 ||
                i === index ||
                (ready && i === (index + 1) % slides.length)) && (
                <Image
                  draggable={false}
                  onLoad={() => setReady(true)}
                  src={src}
                  alt={`Colección Jham-or, ambiente ${i + 1}`}
                  fill
                  sizes="100vw"
                  priority={i === 0}
                  loading={i === 0 ? undefined : "eager"}
                />
              )}
            </div>
          ))}
        </div>
        {slides.length > 1 && (
          <>
            <button
              type="button"
              className="carousel-arrow previous"
              aria-label="Imagen anterior"
              onClick={() => go(index - 1)}
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              className="carousel-arrow next"
              aria-label="Imagen siguiente"
              onClick={() => go(index + 1)}
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
