export enum Status {
  Wishlist = 'wishlist',
  Applied = 'applied',
  Interview = 'interview',
  Offer = 'offer',
}

export interface Job {
  id: string;
  companyName: string;
  role: string;
  status: Status;
  dateOfApplied?: Date;
  jobUrl?: string;
  notes?: string;
  createdAt: Date;
}
export interface JobDto {
  companyName: string;
  role: string;
  status: Status;
  dateOfApplied?: Date;
  jobUrl?: string;
  notes?: string;
  createdAt: Date;
}

export interface ApiJob {
  id: string;
  company_name: string;
  role: string;
  status: string;
  date_of_applied?: string | null;
  job_url?: string;
  notes?: string;
  created_at: string;
  user_id: string;
}

export interface ApiJobDto {
  company_name: string;
  role: string;
  status: string;
  date_of_applied?: string | null;
  job_url?: string;
  notes?: string;
  created_at: string;
  user_id: string;
}
