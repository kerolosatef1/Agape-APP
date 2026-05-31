import { api } from "@/shared/lib/axios/axios.instance";
import { IUserProfile } from "../types/profile.types";

// GET /UserProfile/userProfile
export const getUserProfile = async (): Promise<IUserProfile> => {
  const { data } = await api.get("/UserProfile/userProfile");
  return data;
};

// PUT /UserProfile/changeName
export const changeUserName = async (name: string) => {
  const { data } = await api.put("/UserProfile/changeName", { name });
  return data;
};

// PUT /UserProfile/changeEmailAdress
export const changeUserEmail = async (email: string) => {
  const { data } = await api.put("/UserProfile/changeEmailAdress", { email });
  return data;
};

// PUT /UserProfile/editUserImage  (multipart — field: Image)
export const editUserImage = async (uri: string) => {
  const formData = new FormData();
  const filename = uri.split("/").pop() || "profile.jpg";
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : "image/jpeg";

  formData.append("Image", { uri, name: filename, type } as any);

  const { data } = await api.put("/UserProfile/editUserImage", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

// DELETE /UserProfile/deleteUserImage
export const deleteUserImage = async () => {
  const { data } = await api.delete("/UserProfile/deleteUserImage");
  return data;
};