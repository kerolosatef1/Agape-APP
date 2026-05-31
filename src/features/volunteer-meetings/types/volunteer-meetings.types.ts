export interface IVolunteerMeeting {
  volunteersMeetingId: number;
  description: string;
  attendanceCount: number;
  date: string;
  seasonId: number;
  organizationId: string;
}

export interface IVolunteerMeetingPayload {
  description: string;
  attendanceCount: number;
}

export interface IVolunteerMeetingUser {
  userId: string;
  volunteerMeetingId: number;
  seasonId: number;
  organizationId: string;
}

export interface IVolunteerMeetingUserPayload {
  userId: string;
  volunteerMeetingId: number;
}