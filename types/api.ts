export type UserRole = "CLIENT" | "WORKER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  createdAt?: string;
}

/** The part of a user the API shows to other people. */
export type PublicUser = Pick<User, "id" | "firstName" | "lastName" | "phone">;

/** An uploaded ID waits for an admin to check it. */
export type NationalIdStatus = "NONE" | "UPLOADED" | "VERIFIED";

export interface Worker {
  id: string;
  userId: string;
  user: PublicUser;
  bio: string;
  businessName?: string;
  cities: string[];
  categories: string[];
  rating: number;
  reviewCount: number;
  jobsCompleted?: number;
  startsAt?: number;
  verified: boolean;
  /** Only on your own profile. */
  nationalIdStatus?: NationalIdStatus;
}

export type JobStatus = "OPEN" | "CLOSED" | "EXPIRED";

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  city: string;
  status: JobStatus;
  expiresAt: string;
  clientId: string;
  client?: PublicUser;
  proposalCount?: number;
  /** Only on the job detail. A worker gets just their own proposal here. */
  proposals?: Proposal[];
  createdAt: string;
}

export type ProposalStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export interface ProposalWorker {
  id: string;
  userId: string;
  name: string;
  rating: number;
  reviewCount: number;
}

export interface Proposal {
  id: string;
  jobId: string;
  worker?: ProposalWorker;
  job?: Job;
  message: string;
  priceEstimate: number;
  status: ProposalStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  workerId: string;
  client?: Pick<User, "firstName" | "lastName">;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  jobId?: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  otherUser: PublicUser;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

/** A link to a worker's ID, for admins. fileId names the file behind it. */
export interface NationalIdLink {
  url: string;
  fileId: string;
}

export type IdRefusalReason = "UNREADABLE" | "WRONG_DOCUMENT" | "NAME_MISMATCH";

export interface Notification {
  id: string;
  userId: string;
  type: string;
  /** In English. The app says it in its own language from type and data. */
  title: string;
  body: string;
  data: NotificationData;
  isRead: boolean;
  createdAt: string;
}

/** What differs between notifications of one type. */
export interface NotificationData {
  jobTitle?: string;
  city?: string;
  reason?: IdRefusalReason;
}

export type SubscriptionTier = "BASIC" | "PRO";

export interface Subscription {
  tier: SubscriptionTier;
  /** The last payment failed, so the plan gives no access until it goes through. */
  isPaused: boolean;
  currentPeriodEnd?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

/** Shape of every paged list the API returns. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
