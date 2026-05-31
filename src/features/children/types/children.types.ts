export interface IChild {
  chiledId: number;
  chiledName: string;
  gender: boolean; // true = ولد، false = بنت
  description: string;
  typeNeedy: boolean;
  classId: number;
  organizationId: string;
}

export interface IAddChildPayload {
  chiledName: string;
  gender: boolean;
  description: string;
  typeNeedy: boolean;
  classId: number;
}

export interface IEditChildPayload extends IAddChildPayload {}