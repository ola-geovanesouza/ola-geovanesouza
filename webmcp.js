(() => {
  const modelContext = document.modelContext || navigator.modelContext;
  if (!modelContext?.registerTool) return;

  try {
    Promise.resolve(modelContext.registerTool({
    name: "get_geovane_portfolio_info",
    description: "Obtém informações públicas do portfólio de Geovane Souza: áreas de atuação, projetos, negócios, reconhecimento ou contato.",
    inputSchema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "Tema da informação solicitada.",
          enum: ["overview", "areas", "projects", "businesses", "recognition", "contact"]
        }
      },
      additionalProperties: false
    },
    execute: async ({ topic = "overview" } = {}) => {
      const answers = {
        overview: "Geovane Souza é Product Manager e Engenheiro de Software com foco em IA, em Salvador, Bahia. Atua em produto digital, IA aplicada, UX, design, engenharia de software e operação de negócios. Oferece consultoria, projetos fechados e acompanhamento mensal. Conheça os serviços em https://geovanesouza.com/",
        areas: "Geovane atua com consultoria, desenvolvimento de produtos digitais, automações, integrações e IA aplicada. O trabalho conecta estratégia, pesquisa, benchmarking, processos, engenharia, UX, IA, liderança e entrega.",
        projects: "Conheça EduServen, Cuida e Amor, LeadFinder, Atlas AI e Dot10 em https://geovanesouza.com/#projetos",
        businesses: "Negócios: Young DevOps (sócio, produto e IA), LeadFinder (sócio, Product Manager & Ops), GeoServices Tech, JovnArt | gs™ e Portal da Reputação (em desenvolvimento).",
        recognition: "Leia 13 recomendações profissionais em https://geovanesouza.com/#sobre",
        contact: "E-mail: ola@geovanesouza.com. WhatsApp: https://wa.me/5571988895138. LinkedIn: https://www.linkedin.com/in/ola-geovanesouza/. Currículo PDF: https://geovanesouza.com/cv-geovane-vieira-de-souza-pt-br.pdf."
      };
      const text = answers[answers[topic] ? topic : "overview"];
      return { content: [{ type: "text", text }] };
    }
    })).catch(() => {});
  } catch {
    // The page remains fully usable in browsers without WebMCP support.
  }
})();
