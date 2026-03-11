export type SubmissionStatus = 'pending' | 'approved' | 'rejected';
export type OrgType = 'Academic' | 'Regular';

export interface Submission {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  hours: number;
  description: string;
  supervisorName: string;
  supervisorEmail: string;
  orgType: OrgType;
  district?: string;
  status: SubmissionStatus;
  rejectionReason?: string;
  createdAt: Date;
  approvedAt?: Date;
}
