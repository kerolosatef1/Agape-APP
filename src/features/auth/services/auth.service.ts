import { api } from "../../../shared/lib/axios/axios.instance";
import { API_CONFIG } from "../../../shared/constants/api";
import {
  IAuthResponse,
  ILoginFormData,
  IRegisterOrgFormData,
  IRegisterUserFormData,
  IChangeOrgFormData,
} from "../types/auth.types";

export const authService = {
  // POST /Auth/token — same as Next.js
  async login(data: ILoginFormData): Promise<IAuthResponse> {
    const response = await api.post(API_CONFIG.AUTH.TOKEN, data);
    return response.data;
  },

  // POST /Auth/register-organization
  async registerOrganization(data: IRegisterOrgFormData) {
    const response = await api.post(API_CONFIG.AUTH.REGISTER_ORG, data);
    return response.data;
  },

  // POST /Auth/register (user under org)
  async registerUser(data: IRegisterUserFormData) {
    const response = await api.post(API_CONFIG.AUTH.REGISTER_USER, data);
    return response.data;
  },

  // GET /Auth/Organizations
  async getOrganizations() {
    const response = await api.get(API_CONFIG.AUTH.ORGANIZATIONS);
    return response.data;
  },

  // POST /Auth/changeOrganization
  async changeOrganization(data: IChangeOrgFormData) {
    const response = await api.post(API_CONFIG.AUTH.CHANGE_ORG, data);
    return response.data;
  },

  // POST /account/logout
  async logout() {
    const response = await api.post(API_CONFIG.AUTH.LOGOUT);
    return response.data;
  },

  
  async forgotPassword(email: string) {
    const response = await api.post("/Auth/forgot-password", { email });
    return response.data;
  },

  
  async resetPassword(data: { email: string; token: string; password: string }) {
    const response = await api.post("/Auth/reset-password", data);
    return response.data;
  },
};