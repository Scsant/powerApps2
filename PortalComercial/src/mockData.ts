import { PortalData } from "./types";

export const localPortalData: PortalData = {
  source: "local-json",
  currentUser: {
    id: "u-comercial-01",
    displayName: "Camila Santana",
    email: "camila.santana@bracell.com",
    area: "Comercial",
    roles: ["Comercial", "Administrador"],
    jobTitle: "Analista Comercial",
    photoUrl: ""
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
    units: ["Lençóis Paulista", "Macatuba", "Bauru", "Santos", "Escritório SP"],
    statuses: ["Rascunho", "Em análise", "Aprovado", "Reprovado", "Em venda", "Concluído", "Cancelado"],
    priorities: ["Baixa", "Normal", "Alta", "Crítica"],
    stages: [
      "Nova solicitação",
      "Análise inicial",
      "Avaliação técnica",
      "Aprovação gestor",
      "Aprovação Comercial",
      "Coleta de propostas",
      "Negociação",
      "Criação OV SAP",
      "Logística/Retirada",
      "Emissão NF",
      "Finalizado",
      "Cancelado"
    ],
    documentRules: {
      "Ativos": ["Parecer técnico", "Formulário de autorização para baixa", "Documentos complementares"],
      "Obsoletos ou consumíveis": ["Parecer técnico", "Formulário de baixa", "Evidências do estado do item"],
      "Resíduos ou sucatas": ["Documento técnico aplicável", "Fotografias ou evidências", "Laudo ambiental quando aplicável"]
    }
  },
  requests: [
    {
      ID: 101,
      Codigo: "VA-2026-0101",
      Title: "Venda de conjunto de motores inservíveis",
      Tipo: "Inservível",
      Status: "Em análise",
      DataSolicitacao: "2026-07-22T13:20:00Z",
      Solicitante: "Rafael Moreira",
      SolicitanteEmail: "rafael.moreira@bracell.com",
      Area: "Manutenção Industrial",
      Empresa: "Bracell SP Celulose",
      UnidadePlanta: "Lençóis Paulista",
      ModalidadeVenda: "A definir",
      EtapaAtual: "Validação da documentação",
      ResponsavelAtual: "Camila Santana",
      ResponsavelEmail: "camila.santana@bracell.com",
      Prioridade: "Alta",
      ValorEstimadoTotal: 148000,
      StatusAprovGestor: "Pendente",
      StatusLogistica: "Pendente",
      StatusFiscalNF: "Pendente",
      MotivoDestinacao: "Substituição",
      ResponsavelArea: "Marcos Lima",
      JustificativaUrgencia: "Liberação de área para novo equipamento.",
      ResumoSolicitacao: "Conjunto de motores substituídos em parada programada, disponíveis para avaliação comercial.",
      EmailContato: "rafael.moreira@bracell.com",
      TelefoneContato: "+55 14 3000-0101",
      LocalArmazenagem: "Pátio técnico B, baia 04",
      Modified: "2026-07-30T12:10:00Z",
      Created: "2026-07-22T13:20:00Z",
      PrazoPrimeiroContato: "2026-07-24T20:59:00Z",
      PrazoConclusao: "2026-08-21T20:59:00Z",
      UltimaMovimentacao: "2026-07-30T12:10:00Z",
      ProximaAcao: "Validar documentos técnicos enviados"
    },
    {
      ID: 102,
      Codigo: "VA-2026-0102",
      Title: "Destinação de sucata metálica segregada",
      Tipo: "Resíduo",
      Status: "Em venda",
      DataSolicitacao: "2026-07-08T10:00:00Z",
      Solicitante: "Patrícia Alves",
      SolicitanteEmail: "patricia.alves@bracell.com",
      Area: "Utilidades",
      Empresa: "Bracell SP Florestal",
      UnidadePlanta: "Macatuba",
      ModalidadeVenda: "Leilão Superbid",
      EtapaAtual: "Coleta de propostas",
      ResponsavelAtual: "João Pereira",
      ResponsavelEmail: "joao.pereira@bracell.com",
      Prioridade: "Normal",
      ValorEstimadoTotal: 76000,
      StatusAprovGestor: "Aprovado",
      StatusAprovComercial: "Aprovado",
      StatusLogistica: "Pendente",
      StatusFiscalNF: "Em análise fiscal",
      MotivoDestinacao: "Sucateamento",
      ResponsavelArea: "Daniel Rocha",
      ResumoSolicitacao: "Sucata metálica segregada após manutenção, aguardando negociação e programação de retirada.",
      EmailContato: "patricia.alves@bracell.com",
      TelefoneContato: "+55 14 3000-0102",
      LocalArmazenagem: "Área coberta de resíduos, box 2",
      Modified: "2026-07-29T18:35:00Z",
      Created: "2026-07-08T10:00:00Z",
      PrazoPrimeiroContato: "2026-07-10T20:59:00Z",
      PrazoConclusao: "2026-08-07T20:59:00Z",
      UltimaMovimentacao: "2026-07-29T18:35:00Z",
      ProximaAcao: "Registrar análise das propostas recebidas"
    },
    {
      ID: 103,
      Codigo: "VA-2026-0103",
      Title: "Baixa de mobiliário obsoleto",
      Tipo: "Inservível",
      Status: "Rascunho",
      DataSolicitacao: "2026-07-31T11:00:00Z",
      Solicitante: "Camila Santana",
      SolicitanteEmail: "camila.santana@bracell.com",
      Area: "Comercial",
      Empresa: "Bracell Papéis Sudeste (Tissue SP)",
      UnidadePlanta: "Escritório SP",
      ModalidadeVenda: "Venda direta",
      EtapaAtual: "Nova solicitação",
      ResponsavelAtual: "Camila Santana",
      ResponsavelEmail: "camila.santana@bracell.com",
      Prioridade: "Baixa",
      MotivoDestinacao: "Obsolescência",
      ResponsavelArea: "Camila Santana",
      ResumoSolicitacao: "Mobiliário sem utilização aguardando complemento de documentos.",
      EmailContato: "camila.santana@bracell.com",
      TelefoneContato: "+55 11 3000-0103",
      LocalArmazenagem: "Sala de apoio, 3º andar",
      Modified: "2026-07-31T11:15:00Z",
      Created: "2026-07-31T11:00:00Z",
      PrazoPrimeiroContato: "2026-08-04T20:59:00Z",
      PrazoConclusao: "2026-08-30T20:59:00Z",
      UltimaMovimentacao: "2026-07-31T11:15:00Z",
      ProximaAcao: "Completar identificação e anexar evidências"
    }
  ],
  documents: [
    {
      id: "doc-101-1",
      requestId: 101,
      name: "Parecer tecnico motores.pdf",
      type: "Parecer técnico",
      version: "1.0",
      author: "Rafael Moreira",
      date: "2026-07-22T14:10:00Z",
      status: "Pendente",
      notes: "Aguardando validação comercial."
    },
    {
      id: "doc-102-1",
      requestId: 102,
      name: "Laudo ambiental sucata.pdf",
      type: "Laudo ambiental",
      version: "1.1",
      author: "Patrícia Alves",
      date: "2026-07-12T15:40:00Z",
      status: "Validado",
      notes: "Documento validado para continuidade."
    }
  ],
  approvals: [
    {
      id: "apr-101-gestor",
      requestId: 101,
      stage: "Aprovação gestor",
      approver: "Marcos Lima",
      approverEmail: "marcos.lima@bracell.com",
      sentAt: "2026-07-30T12:10:00Z",
      status: "Pendente"
    },
    {
      id: "apr-102-comercial",
      requestId: 102,
      stage: "Aprovação Comercial",
      approver: "Camila Santana",
      approverEmail: "camila.santana@bracell.com",
      sentAt: "2026-07-18T09:00:00Z",
      status: "Aprovado",
      respondedAt: "2026-07-18T15:30:00Z",
      comment: "Prosseguir com coleta de propostas."
    }
  ],
  messages: [
    {
      id: "msg-101-1",
      requestId: 101,
      author: "Camila Santana",
      role: "Comercial",
      date: "2026-07-30T12:05:00Z",
      stage: "Validação da documentação",
      body: "Documentação recebida. Estou validando se o formulário de baixa se aplica a este conjunto."
    },
    {
      id: "msg-102-1",
      requestId: 102,
      author: "Sistema",
      role: "Automático",
      date: "2026-07-29T18:35:00Z",
      stage: "Coleta de propostas",
      body: "Etapa atualizada para coleta de propostas.",
      automatic: true
    }
  ],
  history: [
    {
      id: "hist-101-1",
      requestId: 101,
      date: "2026-07-22T13:20:00Z",
      author: "Rafael Moreira",
      action: "Criação",
      details: "Solicitação criada como rascunho."
    },
    {
      id: "hist-101-2",
      requestId: 101,
      date: "2026-07-30T12:10:00Z",
      author: "Camila Santana",
      action: "Mudança de etapa",
      details: "Encaminhada para aprovação do gestor."
    },
    {
      id: "hist-102-1",
      requestId: 102,
      date: "2026-07-29T18:35:00Z",
      author: "João Pereira",
      action: "Atualização comercial",
      details: "Propostas recebidas e em análise."
    }
  ]
};
