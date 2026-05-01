export type Role = "ADMIN" | "RESIDENT" | "GUARD";
export type InviteStatus = "ACTIVE" | "USED" | "CANCELLED" | "EXPIRED";
export type AccessLogStatus = "CHECKED_IN" | "CHECKED_OUT";

export type Meta = {
  total: number;
  page: number;
  limit: number;
};

export type Paginated<T> = {
  items: T[];
  meta: Meta;
};

export type CurrentUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: Role;
  houseId?: string | null;
  isActive?: boolean;
};

export type House = {
  id: string;
  houseNumber: string;
  streetName: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Gate = {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type User = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
  houseId?: string | null;
  house?: Pick<House, "id" | "houseNumber" | "streetName" | "description" | "isActive"> | null;
  createdAt: string;
  updatedAt: string;
};

export type VisitorInvite = {
  id: string;
  visitorName: string;
  visitorPhone: string;
  purpose: string;
  validFrom: string;
  validUntil: string;
  status: InviteStatus;
  residentId: string;
  houseId: string;
  resident: Pick<User, "id" | "fullName" | "email" | "phone" | "isActive">;
  house: Pick<House, "id" | "houseNumber" | "streetName" | "description" | "isActive">;
  createdAt: string;
  updatedAt: string;
};

export type CreatedInvite = VisitorInvite & { otp: string };

export type AccessLog = {
  id: string;
  visitorName: string;
  visitorPhone: string;
  purpose: string;
  residentId: string;
  houseId: string;
  guardId: string;
  gateId: string;
  inviteId: string;
  entryTime: string;
  exitTime?: string | null;
  status: AccessLogStatus;
  createdAt?: string;
  updatedAt?: string;
  resident: Pick<User, "id" | "fullName" | "email" | "phone">;
  guard: Pick<User, "id" | "fullName" | "email" | "phone">;
  house: House;
  gate: Gate;
};

export type LoginResponse = {
  accessToken: string;
  user: CurrentUser;
};

export type AdminDashboard = {
  totalResidents: number;
  totalGuards: number;
  totalHouses: number;
  visitorsToday: number;
  currentlyCheckedInVisitors: number;
  recentLogs: AccessLog[];
};

export type GuardDashboard = {
  entriesToday: number;
  currentlyCheckedInVisitors: AccessLog[];
};

export type ResidentDashboard = {
  activeInvites: number;
  recentVisitorLogs: AccessLog[];
};

export type ApiErrorBody = {
  statusCode?: number;
  message?: string | string[];
  error?: string;
};
