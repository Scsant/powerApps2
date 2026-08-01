import { IInputs } from "../generated/ManifestTypes";
import { defaultPortalData } from "./defaultData";
import { PortalConfig, PortalData, PortalRequest, PortalUser } from "./types";

function parseJson<T>(value: string | null | undefined): T | undefined {
  const normalized = value?.trim();

  if (!normalized || normalized === "val") {
    return undefined;
  }

  return JSON.parse(normalized) as T;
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
