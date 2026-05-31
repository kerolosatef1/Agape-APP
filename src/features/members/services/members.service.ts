import { api } from "../../../shared/lib/axios/axios.instance";
import { API_CONFIG } from "../../../shared/constants/api";
import { IMember, IRegisterMemberData } from "../types/members.types";

export const membersService = {
  async getAll(): Promise<IMember[]> {
    const response = await api.get(API_CONFIG.MEMBERS.LIST);
    return response.data?.data || response.data;
  },

  async getById(id: string): Promise<IMember> {
    const response = await api.get(API_CONFIG.MEMBERS.BY_ID(id));
    return response.data?.data || response.data;
  },

  async register(data: IRegisterMemberData) {
    const response = await api.post(API_CONFIG.MEMBERS.REGISTER, data);
    return response.data;
  },

  async update(id: string, data: Partial<IRegisterMemberData>) {
    const response = await api.put(API_CONFIG.MEMBERS.BY_ID(id), data);
    return response.data;
  },

  async delete(id: string) {
    const response = await api.delete(API_CONFIG.MEMBERS.BY_ID(id));
    return response.data;
  },
};
