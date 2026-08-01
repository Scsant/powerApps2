import * as React from "react";
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { PortalApp } from "./src/PortalApp";
import { buildPortalData } from "./src/dataAdapter";

export class PortalComercial implements ComponentFramework.ReactControl<IInputs, IOutputs> {
  private notifyOutputChanged!: () => void;
  private currentActionJson = "";

  public init(
    context: ComponentFramework.Context<IInputs>,
    notifyOutputChanged: () => void
  ): void {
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
}
