import type { ServiceArea } from './serviceAreas';

export type Role = 'homeowner' | 'worker';
export type Trade = 'Plumber' | 'Electrician' | 'Aircon cleaner' | 'Carpenter' | 'Painter' | 'Mason';
export type LocationMode = 'static' | 'live';
export type Availability = 'available' | 'busy' | 'off';

export type WorkerListing = {
  user_id: string;
  display_name: string;
  trade: string;
  extra_trades?: string[] | null;
  skills: string;
  price_range: string;
  introduction: string;
  availability: Availability;
  service_area: ServiceArea | null;
  completed_jobs_count?: number;
  avg_rating?: number | null;
  review_count?: number;
  endorsement_count?: number;
  blurred_latitude?: number;
  blurred_longitude?: number;
};

export type WorkerReview = {
  service_request_id: string;
  rating: number;
  comment: string;
  endorsed: boolean;
  created_at: string;
};

export type WorkerStats = {
  completed_jobs_count: number;
  total_quoted_earnings: number;
  avg_rating: number | null;
  review_count: number;
  endorsement_count: number;
};

export type RequestStatus = 'pending' | 'accepted' | 'declined';
export type ProofStatus = 'pending_confirmation' | 'confirmed';

export type JobProofView = {
  status: ProofStatus;
  beforeUrl: string | null;
  afterUrl: string | null;
  submittedAt: string;
  confirmedAt: string | null;
};

export type ServiceRequest = {
  id: string;
  homeowner_id: string;
  worker_id: string;
  task_description: string;
  quantity: number;
  quoted_price: number | null;
  status: RequestStatus;
  created_at: string;
  worker_arrived_at?: string | null;
  homeowner_arrival_confirmed_at?: string | null;
  jobProof: JobProofView | null;
  hasReview?: boolean;
};

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  targetScreen: 'requests';
};

export const TRADE_OPTIONS: { label: Trade; icon: string; color: string }[] = [
  { label: 'Plumber', icon: '🔧', color: '#2A78A8' },
  { label: 'Electrician', icon: '⚡', color: '#B87D00' },
  { label: 'Aircon cleaner', icon: '❄️', color: '#0B8A96' },
  { label: 'Carpenter', icon: '🪚', color: '#8A5A33' },
  { label: 'Painter', icon: '🎨', color: '#6E56CF' },
  { label: 'Mason', icon: '🧱', color: '#8C4A32' },
];
