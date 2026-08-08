import { IInputs } from "../generated/ManifestTypes";
import { defaultPortalData } from "./defaultData";
import { PortalApproval, PortalConfig, PortalData, PortalRequest, PortalUser } from "./types";

function parseJson<T>(value: string | null | undefined): T | undefined {
  const normalized = value?.trim();

  if (!normalized || normalized === "val") {
    return undefined;
  }

  return JSON.parse(normalized) as T;
}

interface ApprovalStageDef {
  slug: "gestor" | "comercial";
  stage: string;
  statusField: "StatusAprovGestor" | "StatusAprovComercial";
  approverField: "AprovadorGestor" | "AprovadorComercial";
  dateField: "DataAprovGestor" | "DataAprovComercial";
  commentField: "ComentarioGestor" | "ComentarioComercial";
}

const APPROVAL_STAGE_DEFS: ApprovalStageDef[] = [
  {
    slug: "gestor",
    stage: "Aprovação gestor",
    statusField: "StatusAprovGestor",
    approverField: "AprovadorGestor",
    dateField: "DataAprovGestor",
    commentField: "ComentarioGestor"
  },
  {
    slug: "comercial",
    stage: "Aprovação Comercial",
    statusField: "StatusAprovComercial",
    approverField: "AprovadorComercial",
    dateField: "DataAprovComercial",
    commentField: "ComentarioComercial"
  }
];

/**
 * Deriva PortalApproval[] a partir dos campos que já existem em PortalRequest (sem lista SharePoint auxiliar).
 * "Devolvido" é inferido (a lista solicitacaoVenda só tem Pendente/Aprovado/Reprovado/Não aplicável nos
 * campos StatusAprovGestor/StatusAprovComercial) quando a etapa atual regrediu para antes do gate e há comentário.
 */
function buildApprovals(requests: PortalRequest[], stages: string[]): PortalApproval[] {
  const approvals: PortalApproval[] = [];

  for (const request of requests) {
    const stageIndex = stages.indexOf(request.EtapaAtual);

    for (const def of APPROVAL_STAGE_DEFS) {
      const gateIndex = stages.indexOf(def.stage);
      if (gateIndex < 0) continue;

      const rawStatus = request[def.statusField]?.trim();
      const comment = request[def.commentField]?.trim();
      const hasReachedGate = stageIndex >= gateIndex;
      const wasReturned = stageIndex >= 0 && stageIndex < gateIndex && Boolean(comment);

      if (rawStatus === "Não aplicável") continue;
      if (!hasReachedGate && !wasReturned && !rawStatus) continue;

      let status: PortalApproval["status"];
      if (rawStatus === "Aprovado") status = "Aprovado";
      else if (rawStatus === "Reprovado") status = "Reprovado";
      else if (wasReturned) status = "Devolvido";
      else status = "Pendente";

      const isResolved = status === "Aprovado" || status === "Reprovado";

      approvals.push({
        id: `apr-${request.ID}-${def.slug}`,
        requestId: request.ID,
        stage: def.stage,
        approver: (isResolved ? request[def.approverField] : request.ResponsavelAtual) || request.ResponsavelAtual || "",
        approverEmail: request.ResponsavelEmail || "",
        sentAt: request.UltimaMovimentacao || request.Modified,
        status,
        respondedAt: isResolved ? request[def.dateField] : undefined,
        comment: comment || undefined
      });
    }
  }

  return approvals;
}

export function buildPortalData(parameters: IInputs): PortalData {
  try {
    const parsedConfig = parseJson<Partial<PortalConfig>>(parameters.configJson.raw);
    const currentUser = parseJson<PortalUser>(parameters.currentUserJson.raw) ?? defaultPortalData.currentUser;
    const requests = parseJson<PortalRequest[]>(parameters.requestsJson.raw) ?? defaultPortalData.requests;
    const config = parsedConfig ? { ...defaultPortalData.config, ...parsedConfig } : defaultPortalData.config;

    return {
      ...defaultPortalData,
      currentUser,
      requests,
      config,
      approvals: buildApprovals(requests, config.stages),
      source: "pcf-input"
    };
  } catch (error) {
    return {
      ...defaultPortalData,
      requests: [],
      source: "pcf-input",
      parseError: error instanceof Error ? error.message : "Não foi possível interpretar os dados recebidos."
    };
  }
}
