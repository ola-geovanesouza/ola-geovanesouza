import { useEffect, useState } from "react";
import { PiArrowDownRight, PiArrowUp, PiList, PiX } from "react-icons/pi";

export function scrollToSection(event, id) {
  event.preventDefault();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelector(id)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
}

function Brand({ footer = false }) {
  return <span className={footer ? "footer-brand" : "brand-lockup"}><span className="brand-logo-crop" aria-hidden="true"><img src="/brand-gs-transparent.png" alt="" width="160" height="88" /></span>{footer ? <span>🌐⛳️</span> : <><span className="brand-divider">|</span><span>Geovane Souza</span></>}</span>;
}

function PageProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(maxScroll > 0 ? window.scrollY / maxScroll : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);
  return <div className="page-progress" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />;
}

export function SiteHeader({ navItems, isHomepage = false }) {
  function closeMenu(event) {
    if (event.key === "Escape") {
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary")?.focus();
    }
  }

  function followLink(event) {
    event.currentTarget.closest("details")?.removeAttribute("open");
    const href = event.currentTarget.getAttribute("href");
    if (href.startsWith("#") && !isHomepage) scrollToSection(event, href);
  }

  return <>
    <PageProgress />
    <a className="skip-link" href="#main-content">Pular para o conteúdo</a>
    <header className="site-nav">
      <a className="brand-link" href={isHomepage ? "#top" : "/"} aria-label="Geovane Souza — voltar ao início" onClick={followLink}><Brand /></a>
      <nav className="desktop-nav" aria-label="Navegação principal">
        {navItems.map(({ label, href }) => <a key={href} href={href} onClick={followLink}>{label}</a>)}
      </nav>
      <details className="mobile-nav-disclosure" onKeyDown={closeMenu}>
        <summary className="mobile-menu-toggle" aria-label="Menu do site" aria-controls="mobile-navigation">
          <PiList className="mobile-menu-open-icon" aria-hidden="true" />
          <PiX className="mobile-menu-close-icon" aria-hidden="true" />
        </summary>
        <nav id="mobile-navigation" className="mobile-menu" aria-label="Navegação mobile">
          {navItems.map(({ label, href }) => (
            <a key={href} href={href} onClick={followLink}>{label}<PiArrowDownRight aria-hidden="true" /></a>
          ))}
        </nav>
      </details>
      <a className="availability-pill" href="#contato" aria-label="Disponível para conversar sobre projetos" onClick={followLink}>
        <span className="availability-dot" aria-hidden="true" />Disponível
      </a>
    </header>
  </>;
}

export function SiteFooter({ isHomepage = false }) {
  return <footer className="site-footer">
    <Brand footer />
    <nav className="footer-links" aria-label="Informações do site">
      <a href="/sobre/">Sobre mim</a><a href="/projetos/">Projetos</a>
      {isHomepage ? <a href="/portfolio/">Portfólio</a> : <a href="/">Serviços</a>}
      <a href="/contato/">Contato</a>
      <a href="/privacidade/">Privacidade</a>
      <a href="https://www.linkedin.com/in/ola-geovanesouza/" target="_blank" rel="me noreferrer">LinkedIn</a>
      <a href="https://github.com/ola-geovanesouza" target="_blank" rel="me noreferrer">GitHub</a>
    </nav>
    <span>Salvador, BA · 2026</span>
    <a href="#top" onClick={isHomepage ? undefined : (event) => scrollToSection(event, "#top")}>Voltar ao topo <PiArrowUp aria-hidden="true" /></a>
  </footer>;
}
