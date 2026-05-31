// Matches your Next.js IAuthResponse exactly
export interface IAuthResponse {
  message: string | null;
  isAuthenticated: boolean;
  userName: string;
  email: string;
  organizationId: string;
  roles: string[];
  expiresOn: string;
  token: string;
  refreshToken?: string;
}

export interface IUser {
  id?: string;
  fullName?: string;
  userName: string;
  email: string;
  organizationId: string;
  roles: string[];
  token: string;
  expiresOn: string;
}

export interface ILoginFormData {
  username: string;
  password: string;
}

export interface IRegisterOrgFormData {
  nameOrganization: string;
  name: string;
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface IRegisterUserFormData {
  name: string;
  userName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface IChangeOrgFormData {
  userName: string;
  password: string;
  organizationId: string;
}

export interface IOrganization {
  id: string;
  name: string;
}

export interface IAuthState {
  userData: IUser | null;
  currentOrganization: IOrganization | null;
  isLoading: boolean;
}
