export type PortalView = "home" | "requests" | "new" | "details" | "approvals" | "admin";

export type RequestStatus =
  | "Rascunho"
  | "Em análise"
  | "Aprovado"
  | "Reprovado"
  | "Em venda"
  | "Concluído"
  | "Cancelado";

export type Priority = "Baixa" | "Normal" | "Alta" | "Crítica";

export interface PortalUser {
  id: string;
  displayName: string;
  email: string;
  area: string;
  roles: string[];
  jobTitle?: string;
  photoUrl?: string;
}

export interface PortalRequest {
  ID: number;
  Title: string;
  Tipo: "Resíduo" | "Inservível";
  Status: RequestStatus;
  DataSolicitacao: string;
  Solicitante: string;
  SolicitanteEmail: string;
  Area: string;
  Empresa: string;
  UnidadePlanta: string;
  ModalidadeVenda: string;
  EtapaAtual: string;
  ResponsavelAtual: string;
  ResponsavelEmail: string;
  Prioridade: Priority;
  ValorEstimadoTotal?: number;
  ValorFinalVenda?: number;
  ClienteComprador?: string;
  StatusAprovGestor?: string;
  AprovadorGestor?: string;
  DataAprovGestor?: string;
  ComentarioGestor?: string;
  StatusLogistica?: string;
  StatusFiscalNF?: string;
  NumeroOVSAP?: string;
  NumeroNF?: string;
  ParecerTecnico?: string;
  FormularioBaixaCoA?: string;
  DataConclusao?: string;
  ObservacoesFinais?: string;
  StatusAprovComercial?: string;
  DataAprovComercial?: string;
  ComentarioComercial?: string;
  AprovadorComercial?: string;
  MotivoDestinacao: string;
  ResponsavelArea: string;
  JustificativaUrgencia?: string;
  ResumoSolicitacao: string;
  EmailContato: string;
  TelefoneContato: string;
  LocalArmazenagem: string;
  Modified: string;
  Created: string;
  PrazoPrimeiroContato: string;
  PrazoConclusao: string;
  UltimaMovimentacao: string;
  ProximaAcao: string;
  Codigo: string;
}

export interface PortalDocument {
  id: string;
  requestId: number;
  name: string;
  type: string;
  version: string;
  author: string;
  date: string;
  status: "Validado" | "Pendente" | "Correção solicitada";
  notes: string;
}

export interface PortalApproval {
  id: string;
  requestId: number;
  stage: string;
  approver: string;
  approverEmail: string;
  sentAt: string;
  status: "Pendente" | "Aprovado" | "Reprovado" | "Devolvido";
  respondedAt?: string;
  comment?: string;
  refusalReason?: string;
}

export interface PortalMessage {
  id: string;
  requestId: number;
  author: string;
  role: string;
  date: string;
  stage: string;
  body: string;
  automatic?: boolean;
}

export interface PortalHistoryEntry {
  id: string;
  requestId: number;
  date: string;
  author: string;
  action: string;
  details: string;
}

export interface PortalConfig {
  slaWarningDays: number;
  firstContactDays: number;
  conclusionDays: number;
  allowedAdminRoles: string[];
  companies: string[];
  units: string[];
  stages: string[];
  statuses: RequestStatus[];
  priorities: Priority[];
  documentRules: Record<string, string[]>;
}

export interface PortalData {
  currentUser: PortalUser;
  requests: PortalRequest[];
  documents: PortalDocument[];
  approvals: PortalApproval[];
  messages: PortalMessage[];
  history: PortalHistoryEntry[];
  config: PortalConfig;
  source: "pcf-input" | "local-json";
  parseError?: string;
}

export interface PortalAction {
  type: string;
  requestId?: number;
  payload?: Record<string, unknown>;
}
