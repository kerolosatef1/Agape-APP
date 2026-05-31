export interface IOrganization {
  organizationId: string;
  organizationName: string;
  organizationImagePath: string | null;
}

export interface IEditOrgNamePayload {
  organizationName: string;
}