/*
*This is auto generated from the ControlManifest.Input.xml file
*/

// Define IInputs and IOutputs Type. They should match with ControlManifest.
export interface IInputs {
    currentUserJson: ComponentFramework.PropertyTypes.StringProperty;
    requestsJson: ComponentFramework.PropertyTypes.StringProperty;
    configJson: ComponentFramework.PropertyTypes.StringProperty;
    selectedRequestId: ComponentFramework.PropertyTypes.StringProperty;
}
export interface IOutputs {
    currentActionJson?: string;
}
