import * as React from "react";
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { PortalApp } from "./src/PortalApp";
import { buildPortalData } from "./src/dataAdapter";

export class PortalComercial implements ComponentFramework.ReactControl<IInputs, IOutputs> {
  private notifyOutputChanged!: () => void;
  private currentActionJson = "";
  private context!: ComponentFramework.Context<IInputs>;

  public init(
    context: ComponentFramework.Context<IInputs>,
    notifyOutputChanged: () => void
  ): void {
    this.context = context;
    this.notifyOutputChanged = notifyOutputChanged;
    context.mode.trackContainerResize(true);
  }

  public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
    const data = buildPortalData(context.parameters);
    const rawSelectedRequestId = context.parameters.selectedRequestId.raw?.trim();
    const selectedRequestId = rawSelectedRequestId && rawSelectedRequestId !== "val" ? rawSelectedRequestId : undefined;

    return React.createElement(PortalApp, {
      data,
      selectedRequestId,
      loadResource: (resourceName: string, mimeType: string) => this.loadImageResource(resourceName, mimeType),
      onAction: (action) => {
        this.currentActionJson = JSON.stringify({
          ...action,
          timestamp: new Date().toISOString(),
          source: "pcf-local-preview"
        });
        this.notifyOutputChanged();
      }
    });
  }

  public getOutputs(): IOutputs {
    return {
      currentActionJson: this.currentActionJson
    };
  }

  public destroy(): void {
    // React platform controls are disposed by the framework.
  }

  private loadImageResource(
    resourceName: string,
    mimeType: string
  ): Promise<string | undefined> {
    return new Promise((resolve) => {
      this.context.resources.getResource(
        resourceName,
        (resource) => {
          const url = resource.startsWith("data:") || resource.startsWith("blob:") || resource.startsWith("http")
            ? resource
            : `data:${mimeType};base64,${resource}`;
          resolve(url);
        },
        () => resolve(undefined)
      );
    });
  }
}
