export interface IMember {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  organizationId: string;
  isActive: boolean;
  createdAt: string;
}

export interface IRegisterMemberData {
  name: string;
  email?: string;
  phone?: string;
}
