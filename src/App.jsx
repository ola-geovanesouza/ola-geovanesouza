import { useState } from "react";
import {
  PiArrowDown, PiArrowDownRight, PiArrowUpRight, PiAsteriskBold,
  PiEnvelopeSimple, PiLinkedinLogo, PiPauseFill, PiPlayFill, PiPlus, PiWhatsappLogo,
} from "react-icons/pi";
import { SiteHeader, SiteFooter, linkedIn } from "./SiteChrome.jsx";
import sculpture from "./assets/solucoes-gs.webp";
import journey from "./assets/project-cases/entrepreneurship.webp";
import discovery from "./assets/project-cases/segments.webp";
import integration from "./assets/project-cases/practice.webp";
import product from "./assets/project-cases/portfolio.webp";
import ai from "./assets/project-cases/profession.webp";
import { Recommendations } from "./ReviewCarousel.jsx";

const navigation = [
  { label: "Desafios", href: "#desafios" },
  { label: "Projetos", href: "#projetos" },
  { label: "Como funciona", href: "#como-funciona" },
  { label: "Sobre mim", href: "#sobre" },
  { label: "Contato", href: "#contato" },
];

const sectors = [
  "Infoproduto", "Moda", "Comercial", "iGaming", "Autônomo",
  "Saúde", "Educação", "E-commerce", "Tecnologia", "Indústria",
  "Serviços", "Logística", "Hotelaria", "Varejo",
];

const challenges = [
  {
    question: "Por que meus clientes desistem?",
    service: "Diagnóstico da jornada do cliente",
    description: "Analiso os dados de atendimento e vendas e converso com seus clientes. Identifico onde eles param, testo uma mudança com a equipe e meço se mais pessoas conseguem concluir a compra.",
    example: "Em uma pousada, posso investigar por que hóspedes consultam datas e desistem na hora de reservar. O primeiro teste pode ser mostrar o preço total antes de pedir o cadastro.",
    image: journey,
    subject: "descobrir onde estou perdendo clientes",
  },
  {
    question: "Tenho uma ideia. Vale investir?",
    service: "Discovery e estratégia de produto",
    description: "Converso com quem usaria a solução, testo a ideia com um protótipo e comparo o custo das alternativas. Você recebe uma recomendação sobre o que construir primeiro e o que pode esperar.",
    example: "Uma escola pode testar a matrícula digital com uma turma antes de investir em um portal completo.",
    image: discovery,
    subject: "validar uma ideia de produto",
  },
  {
    question: "Minha equipe faz tudo duas vezes.",
    service: "Automação e integração de sistemas",
    description: "Acompanho uma tarefa do início ao fim, localizo o retrabalho e conecto as ferramentas que você já usa. Testo as exceções com a equipe e deixo um plano para quando uma integração falhar.",
    example: "Em uma distribuidora, um pedido aprovado pode atualizar o estoque e avisar a expedição sem redigitação.",
    image: integration,
    subject: "integrar sistemas e diminuir o retrabalho",
  },
  {
    question: "Meu serviço precisa funcionar online.",
    service: "Sites, plataformas e software sob medida",
    description: "Desenho o caminho do seu cliente, desenvolvo a primeira versão e acompanho o uso depois da publicação. Pode ser um site para captar clientes ou um sistema que muda como você presta o serviço.",
    example: "Um escritório de arquitetura pode reunir referências, versões e aprovações em uma área do cliente.",
    image: product,
    subject: "levar meu serviço para o digital",
  },
  {
    question: "Onde a IA faria diferença aqui?",
    service: "Inteligência artificial aplicada",
    description: "Escolho com você uma tarefa frequente e comparo tempo, custo e erros com o processo atual. Se o teste justificar a mudança, integro a IA ao trabalho com critérios de revisão humana.",
    example: "Em uma loja online, a IA pode organizar dúvidas por assunto e sugerir respostas para a equipe revisar.",
    image: ai,
    subject: "avaliar o uso de IA na minha operação",
  },
];

const projects = [
  {
    sector: "Educação", title: "EduServen", area: "Gestão escolar",
    text: "Conduzi o projeto da primeira conversa com a escola à implantação de uma plataforma de gestão com cinco níveis de acesso.",
  },
  {
    sector: "Saúde", title: "Cuida e Amor", area: "Formação de cuidadores",
    text: "Liderei a descoberta e o desenho de uma plataforma de cursos integrada ao site da agência para receber e capacitar novos cuidadores.",
    link: "https://cuidaeamor.com.br/", linkText: "Visitar o site",
  },
  {
    sector: "Tecnologia B2B", title: "LeadFinder", area: "Prospecção comercial",
    text: "Trabalho no produto e na engenharia de uma plataforma que reúne busca de empresas, qualificação de contatos e acompanhamento de negociações.",
    link: "https://leadfinderbr.com/", linkText: "Conhecer o produto",
  },
  {
    sector: "IA e operações", title: "Atlas AI", area: "Produto AI First",
    text: "Ferramenta intranet que integra MCPs e APIs do ecossistema EA para automatizar decisões, alertar lideranças sobre riscos operacionais e agilizar processos com Claude.",
    accent: "atlas",
  },
  {
    sector: "iGaming", title: "Dot10", area: "Experiência e plataforma digital",
    text: "Projeto de site e plataforma digital para o mercado de iGaming.",
    accent: "dot10",
  },
];

const formats = [
  ["Consultoria", "Para decidir onde investir", "Investigo o problema e entrego um diagnóstico com prioridades, alternativas e um plano que você pode executar com sua equipe."],
  ["Projeto fechado", "Para colocar a solução em uso", "Combinamos entregas, prazo, valor e critérios de aceite. Eu desenvolvo, testo, implanto e ensino a equipe a operar a solução."],
  ["Acompanhamento mensal", "Para evoluir o que já funciona", "Acompanho o uso, reviso os indicadores com você e implemento melhorias dentro de uma carga mensal combinada."],
];

const whatsapp = (topic) =>
  "https://wa.me/5571988895138?text=" + encodeURIComponent(
    "Oi, Geovane! Vi sua página de serviços e gostaria de conversar sobre como " + topic + "."
  );

function SectorStrip() {
  const [paused, setPaused] = useState(false);
  return <div className="svc-sectors" aria-label="Segmentos que posso atender">
    <div className="svc-ribbon">
      <div className="svc-track" data-paused={paused}>
        {[0, 1].map(copy => (
          <ul key={copy} aria-hidden={copy === 1}>
            {sectors.map(sector => <li key={sector}>{sector}<PiAsteriskBold aria-hidden="true" /></li>)}
          </ul>
        ))}
      </div>
    </div>
    <button type="button" aria-label={paused ? "Retomar movimento dos segmentos" : "Pausar movimento dos segmentos"} onClick={() => setPaused(!paused)}>
      {paused ? <PiPlayFill /> : <PiPauseFill />}
    </button>
  </div>;
}

function Intro() {
  return <section className="hero svc-intro" aria-labelledby="services-title">
    <div className="section-frame svc-hero-grid">
      <div className="svc-intro-copy">
        <div className="eyebrow"><span className="eyebrow-line" />Consultoria em tecnologia e produto</div>
        <h1 id="services-title">
          <span>Qual problema </span>
          <span>você quer </span>
          <span className="text-green">resolver?</span>
        </h1>
        <p>Investigo o que trava seu negócio e coloco a solução em prática. Crio produtos digitais, integro sistemas e automatizo processos com IA.</p>
        <div className="hero-actions">
          <a className="button button-orange" href={whatsapp("resolver um desafio do meu negócio")} target="_blank" rel="noreferrer">
            Falar com Geovane <PiArrowUpRight aria-hidden="true" />
          </a>
          <a className="text-link" href="#desafios">Como posso ajudar <PiArrowDown aria-hidden="true" /></a>
        </div>
      </div>
      <img className="svc-sculpture" src={sculpture} width="1254" height="1254" fetchPriority="high" alt="" />
    </div>
    <SectorStrip />
  </section>;
}

function Challenges() {
  const [current, setCurrent] = useState(0);
  const selected = challenges[current];
  return <section className="svc-section section-frame" id="desafios" aria-labelledby="desafios-title">
    <div className="eyebrow"><span className="eyebrow-line" />Como posso ajudar</div>
    <h2 id="desafios-title">Por onde <span className="text-blue">começar?</span></h2>
    <div className="svc-explorer">
      <div className="svc-questions">
        {challenges.map(({ question, service, description, subject, example }, index) => (
          <details key={question} name="desafios" open={current === index}
            onToggle={event => {
              if (event.currentTarget.open) setCurrent(index);
              else setCurrent(previous => previous === index ? null : previous);
            }}>
            <summary>
              <span className="svc-index">0{index + 1}</span>
              <span>{question}</span>
              <PiPlus aria-hidden="true" />
            </summary>
            <div className="svc-answer">
              <h3>{service}</h3>
              <p>{description}</p>
              <p className="svc-mobile-example">{example}</p>
              <a className="svc-link" href={whatsapp(subject)} target="_blank" rel="noreferrer">
                Conversar sobre isso <PiArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </details>
        ))}
      </div>
      <figure className="svc-example">
        <img key={current} src={selected?.image ?? discovery} width="1536" height="1024" alt="" loading="lazy" />
        <figcaption aria-live="polite">
          <strong>{selected ? "Exemplo de aplicação" : "Seu desafio é outro?"}</strong>
          <p>{selected?.example ?? "Me conte o que está acontecendo. Vamos investigar juntos por onde começar."}</p>
          {!selected && <a className="svc-link" href="#contato">Falar comigo <PiArrowDownRight aria-hidden="true" /></a>}
        </figcaption>
      </figure>
    </div>
  </section>;
}

function Work() {
  return <section className="svc-section section-frame" id="projetos" aria-labelledby="projetos-title">
    <div className="eyebrow"><span className="eyebrow-line" />Projetos selecionados</div>
    <h2 id="projetos-title">Na <span className="text-green">prática.</span></h2>
    <div className="svc-projects">
      {projects.map(project => (
        <article key={project.title} data-accent={project.accent}>
          <div className="svc-label">{project.sector}</div>
          <h3>{project.title}</h3>
          {!project.accent && <strong>{project.area}</strong>}
          <p>{project.text}</p>
          {project.accent && <strong className="svc-label">{project.area}</strong>}
          {project.link && (
            <a className="svc-link" href={project.link} target="_blank" rel="noreferrer">
              {project.linkText}<PiArrowUpRight aria-hidden="true" />
            </a>
          )}
        </article>
      ))}
    </div>
  </section>;
}

function Process() {
  return <section className="svc-section section-frame" id="como-funciona" aria-labelledby="process-title">
    <div className="eyebrow"><span className="eyebrow-line" />Como funciona</div>
    <div className="svc-split">
      <div>
        <h2 id="process-title">Como vamos <br /><span className="text-blue">trabalhar?</span></h2>
        <p>Na primeira conversa, você me mostra uma situação do dia a dia. Juntos, definimos se faz sentido investigar, construir ou melhorar o que já existe.</p>
        <a className="svc-link" href="#contato">Marcar uma conversa <PiArrowDownRight aria-hidden="true" /></a>
      </div>
      <div className="svc-formats">
        {formats.map(([title, purpose, copy]) => (
          <article key={title}>
            <div className="svc-label">{purpose}</div><h3>{title}</h3><p>{copy}</p>
          </article>
        ))}
      </div>
    </div>
  </section>;
}

function About() {
  return <section className="svc-section section-frame svc-split" id="sobre" aria-labelledby="sobre-title">
    <div>
      <div className="eyebrow"><span className="eyebrow-line" />Sobre mim</div>
      <h2 id="sobre-title">Sou <span className="text-green">Geovane.</span></h2>
      <p>Comecei no suporte de TI e passei a liderar projetos de produto e inteligência artificial. Hoje trabalho diretamente com profissionais e pequenas e médias empresas, de Salvador para todo o Brasil.</p>
      <p>Você conversa comigo desde a primeira pergunta. Eu também cuido da implantação e acompanho como a solução funciona na rotina.</p>
    </div>
    <Recommendations />
  </section>;
}

function Contact() {
  return <div className="contact-frame">
    <span className="contact-watermark" aria-hidden="true">gs<sup>™</sup></span>
    <section id="contato" className="contact-section section-frame" aria-labelledby="contact-title">
      <div className="contact-copy">
        <div className="eyebrow eyebrow-dark"><span className="eyebrow-line" />Contato</div>
        <h2 id="contact-title">Me conte seu<br /><span>desafio.</span></h2>
        <p>A primeira conversa é gratuita e dura 20 minutos. Quero entender o que acontece hoje e o que você gostaria de mudar.</p>
      </div>
      <div className="contact-actions">
        <a className="button button-dark" href={whatsapp("marcar uma conversa de 20 minutos")} target="_blank" rel="noreferrer">
          <PiWhatsappLogo aria-hidden="true" /> Conversar pelo WhatsApp
        </a>
        <a className="button button-outline-dark" href="mailto:ola@geovanesouza.com?subject=Conversa%20sobre%20meu%20neg%C3%B3cio">
          <PiEnvelopeSimple aria-hidden="true" /> ola@geovanesouza.com
        </a>
        <a className="button button-outline-dark" href={linkedIn} target="_blank" rel="me noreferrer">
          <PiLinkedinLogo aria-hidden="true" /> Ver perfil no LinkedIn
        </a>
      </div>
    </section>
  </div>;
}

export function App() {
  return <div className="site-shell services" data-theme="light" id="top">
    <SiteHeader navItems={navigation} />
    <main id="main-content">
      <Intro />
      <div className="light-content">
        <Challenges />
        <Work />
        <Process />
        <About />
        <Contact />
      </div>
    </main>
    <SiteFooter />
  </div>;
}
