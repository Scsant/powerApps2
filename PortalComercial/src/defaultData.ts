import { PortalData } from "./types";

export const defaultPortalData: PortalData = {
  source: "pcf-input",
  currentUser: {
    id: "powerapps-user",
    displayName: "Usuário Bracell",
    email: "",
    area: "Bracell",
    roles: ["Solicitante"]
  },
  config: {
    slaWarningDays: 3,
    firstContactDays: 2,
    conclusionDays: 30,
    allowedAdminRoles: ["Administrador"],
    companies: [
      "Bracell SP Florestal",
      "Bracell SP Celulose",
      "Bracell Papéis Sudeste (Tissue SP)",
      "Bracell SP Projetos/Capex",
      "MSFC Florestal"
    ],
    units: [],
    statuses: ["Rascunho", "Em análise", "Aprovado", "Reprovado", "Em venda", "Concluído", "Cancelado"],
    priorities: ["Baixa", "Normal", "Alta", "Crítica"],
    stages: [
      "Nova solicitação",
      "Análise inicial",
      "Avaliação técnica",
      "Aprovação gestor",
      "Aprovação Comercial",
      "Aprovação CoA",
      "Coleta de propostas",
      "Negociação",
      "Aprovação final",
      "Criação OV SAP",
      "Logística/Retirada",
      "Emissão NF",
      "Encerramento contábil",
      "Finalizado",
      "Cancelado"
    ],
    documentRules: {
      "Ativos": ["Parecer técnico", "Formulário de autorização para baixa", "Documentos complementares"],
      "Obsoletos ou consumíveis": ["Parecer técnico", "Formulário de baixa", "Evidências do estado do item"],
      "Resíduos ou sucatas": ["Documento técnico aplicável", "Fotografias ou evidências", "Laudo ambiental quando aplicável"]
    }
  },
  requests: [],
  documents: [],
  approvals: [],
  messages: [],
  history: []
};
