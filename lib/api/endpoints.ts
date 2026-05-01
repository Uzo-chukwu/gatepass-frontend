import { api } from "@/lib/api/client";
import type {
  AccessLog,
  AccessLogStatus,
  AdminDashboard,
  CreatedInvite,
  CurrentUser,
  Gate,
  GuardDashboard,
  House,
  InviteStatus,
  LoginResponse,
  Paginated,
  ResidentDashboard,
  Role,
  User,
  VisitorInvite,
} from "@/types/api";

export type PageQuery = { page?: number; limit?: number };

function compactParams(params: Record<string, string | number | boolean | undefined>) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ""));
}

export const authApi = {
  async login(payload: { identifier: string; password: string }) {
    const { data } = await api.post<LoginResponse>("/auth/login", payload);
    return data;
  },
  async me() {
    const { data } = await api.get<CurrentUser>("/auth/me");
    return data;
  },
};

export const usersApi = {
  async list(query: PageQuery & { role?: Role; isActive?: boolean }) {
    const { data } = await api.get<Paginated<User>>("/users", { params: compactParams(query) });
    return data;
  },
  async create(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: Role;
    houseId?: string;
  }) {
    const { data } = await api.post<User>("/users", payload);
    return data;
  },
  async update(id: string, payload: Partial<{ fullName: string; email: string; phone: string; password: string; role: Role; houseId: string }>) {
    const { data } = await api.patch<User>(`/users/${id}`, payload);
    return data;
  },
  async setActive(id: string, active: boolean) {
    const { data } = await api.patch<User>(`/users/${id}/${active ? "activate" : "deactivate"}`);
    return data;
  },
};

export const housesApi = {
  async list(query: PageQuery & { isActive?: boolean }) {
    const { data } = await api.get<Paginated<House>>("/houses", { params: compactParams(query) });
    return data;
  },
  async create(payload: { houseNumber: string; streetName: string; description?: string }) {
    const { data } = await api.post<House>("/houses", payload);
    return data;
  },
  async update(id: string, payload: Partial<{ houseNumber: string; streetName: string; description: string }>) {
    const { data } = await api.patch<House>(`/houses/${id}`, payload);
    return data;
  },
  async setActive(id: string, active: boolean) {
    const { data } = await api.patch<House>(`/houses/${id}/${active ? "activate" : "deactivate"}`);
    return data;
  },
};

export const gatesApi = {
  async list(query: PageQuery & { isActive?: boolean }) {
    const { data } = await api.get<Paginated<Gate>>("/gates", { params: compactParams(query) });
    return data;
  },
  async create(payload: { name: string }) {
    const { data } = await api.post<Gate>("/gates", payload);
    return data;
  },
  async update(id: string, payload: Partial<{ name: string }>) {
    const { data } = await api.patch<Gate>(`/gates/${id}`, payload);
    return data;
  },
  async setActive(id: string, active: boolean) {
    const { data } = await api.patch<Gate>(`/gates/${id}/${active ? "activate" : "deactivate"}`);
    return data;
  },
};

export const invitesApi = {
  async list(query: PageQuery & { status?: InviteStatus }) {
    const { data } = await api.get<Paginated<VisitorInvite>>("/visitor-invites", { params: compactParams(query) });
    return data;
  },
  async create(payload: { visitorName: string; visitorPhone: string; purpose: string; validFrom: string; validUntil: string }) {
    const { data } = await api.post<CreatedInvite>("/visitor-invites", payload);
    return data;
  },
  async cancel(id: string) {
    const { data } = await api.patch<VisitorInvite>(`/visitor-invites/${id}/cancel`);
    return data;
  },
};

export const gateApi = {
  async verifyOtp(otp: string) {
    const { data } = await api.post<VisitorInvite>("/gate/verify-otp", { otp });
    return data;
  },
  async checkIn(payload: { otp: string; gateId: string }) {
    const { data } = await api.post<AccessLog>("/gate/check-in", payload);
    return data;
  },
  async checkOut(accessLogId: string) {
    const { data } = await api.post<AccessLog>("/gate/check-out", { accessLogId });
    return data;
  },
};

export const accessLogsApi = {
  async list(query: PageQuery & { dateFrom?: string; dateTo?: string; houseId?: string; visitorName?: string; status?: AccessLogStatus }) {
    const { data } = await api.get<Paginated<AccessLog>>("/access-logs", { params: compactParams(query) });
    return data;
  },
};

export const dashboardApi = {
  async admin() {
    const { data } = await api.get<AdminDashboard>("/dashboard/admin");
    return data;
  },
  async guard() {
    const { data } = await api.get<GuardDashboard>("/dashboard/guard");
    return data;
  },
  async resident() {
    const { data } = await api.get<ResidentDashboard>("/dashboard/resident");
    return data;
  },
};
