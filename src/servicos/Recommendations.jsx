import { useEffect, useRef, useState } from "react";
import { PiArrowLeft, PiArrowRight, PiPauseFill, PiPlayFill } from "react-icons/pi";
import { recommendations } from "../recommendations.js";

const total = recommendations.length;
const number = (n) => String(n).padStart(2, "0");

export function Recommendations() {
  const container = useRef(null);
  const touchStart = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPlaying(!preference.matches);
    syncMotion();
    preference.addEventListener("change", syncMotion);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(container.current);
    return () => {
      preference.removeEventListener("change", syncMotion);
      observer.disconnect();
    };
  }, []);

  const rotating = playing && visible && !hovering && !expanded;
  useEffect(() => {
    if (!rotating) return;
    let timer;
    function resetTimer() {
      window.clearTimeout(timer);
      if (!document.hidden) {
        timer = window.setTimeout(() => setIndex((index + 1) % total), 10000);
      }
    }
    resetTimer();
    document.addEventListener("visibilitychange", resetTimer);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", resetTimer);
    };
  }, [index, rotating]);

  function move(step) {
    setExpanded(false);
    setIndex(current => (current + step + total) % total);
  }

  function handleSwipe(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || expanded) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) {
      move(dx < 0 ? 1 : -1);
    }
  }

  return <div ref={container} className="svc-reviews" role="region" aria-roledescription="carrossel"
    aria-label="Recomendações profissionais" onKeyDown={event => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        move(event.key === "ArrowRight" ? 1 : -1);
      }
    }}>
    <div className="svc-review-slides" aria-live={rotating ? "off" : "polite"}
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovering(true); }}
      onPointerLeave={() => setHovering(false)}
      onFocusCapture={() => setPlaying(false)}
      onTouchStart={event => { touchStart.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchEnd={handleSwipe}>
      {recommendations.map(({ name, role, text, longText, image }, position) => {
        const active = position === index;
        return <figure key={name} aria-hidden={!active} inert={!active}
          aria-label={`${position + 1} de ${total}`} className="svc-review">
          <blockquote>{`“${text}”`}</blockquote>
          {longText && <details open={active && expanded} onToggle={event => {
            if (!active) return;
            setExpanded(event.currentTarget.open);
            if (event.currentTarget.open) setPlaying(false);
          }}>
            <summary>{active && expanded ? "Recolher depoimento" : "Ler depoimento completo"}</summary>
            {longText.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </details>}
          <figcaption>
            <img src={image} alt="" width="48" height="48" loading="lazy" decoding="async" />
            <div><strong>{name}</strong><br />{role}</div>
          </figcaption>
        </figure>;
      })}
    </div>
    <div className="svc-review-footer">
      <a className="svc-link" href="/portfolio/#reconhecimento">Mais recomendações <PiArrowRight aria-hidden="true" /></a>
      <div className="svc-review-controls">
        <span aria-hidden="true">{number(index + 1)} / {number(total)}</span>
        <button type="button" aria-label="Recomendação anterior" onClick={() => move(-1)}>
          <PiArrowLeft aria-hidden="true" />
        </button>
        <button type="button" aria-label={playing ? "Pausar recomendações" : "Reproduzir recomendações"}
          onClick={() => { setExpanded(false); setPlaying(!playing); }}>
          {playing ? <PiPauseFill aria-hidden="true" /> : <PiPlayFill aria-hidden="true" />}
        </button>
        <button type="button" aria-label="Próxima recomendação" onClick={() => move(1)}>
          <PiArrowRight aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>;
}
