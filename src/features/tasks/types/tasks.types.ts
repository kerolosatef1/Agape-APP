export interface ITask {
  taskId: number;
  taskDescription: string;
  status: boolean;
  taskScore: number;
  date: string;
  organizationId: string;
  seasonId: number;
}

export interface ITaskPayload {
  taskDescription: string;
  status: boolean;
  taskScore: number;
}

export interface ITaskUser {
  userId: string;
  taskId: number;
  organizationId: string;
  seasonId: number;
}

export interface ITaskUserPayload {
  userId: string;
  taskId: number;
}