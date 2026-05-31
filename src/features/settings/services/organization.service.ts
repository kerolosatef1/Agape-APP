import { api } from "@/shared/lib/axios/axios.instance";
import { IOrganization, IEditOrgNamePayload } from "../types/organization.types";

// GET /OrganizationProfileEdit/myOrganization
export const getMyOrganization = async (): Promise<IOrganization> => {
  const { data } = await api.get("/OrganizationProfileEdit/myOrganization");
  return data;
};

// PUT /OrganizationProfileEdit/editOrganizationName
export const editOrgName = async (payload: IEditOrgNamePayload) => {
  const { data } = await api.put("/OrganizationProfileEdit/editOrganizationName", payload);
  return data;
};

// PUT /OrganizationProfileEdit/editOrganizationImage  (multipart)
export const editOrgImage = async (image: { uri: string; name: string; type: string }) => {
  const formData = new FormData();
  // React Native multipart: نمرّر object فيه uri/name/type
  formData.append("OrgImage", {
    uri: image.uri,
    name: image.name,
    type: image.type,
  } as any);

  const { data } = await api.put("/OrganizationProfileEdit/editOrganizationImage", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

// DELETE /OrganizationProfileEdit/deleteOrganizationImage
export const deleteOrgImage = async () => {
  const { data } = await api.delete("/OrganizationProfileEdit/deleteOrganizationImage");
  return data;
};