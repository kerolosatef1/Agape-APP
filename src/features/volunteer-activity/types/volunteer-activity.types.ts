export interface IVolunteerActivity {
  volunteerActivityId: number;
  userId: string;
  classId: number;
  isTopic: boolean;
  topicName: string;
  attendClass: boolean;
  date: string;
  visitation: boolean;
  lessonPreparation: boolean;
  organizationId: string;
  seasonId: number;
}

export interface IVolunteerActivityPayload {
  userId: string;
  classId: number;
  isTopic: boolean;
  topicName: string;
  attendClass: boolean;
  visitation: boolean;
  lessonPreparation: boolean;
}