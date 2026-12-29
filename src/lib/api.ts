const API_BASE = "/api";

export async function apiRequest(
  path: string,
  options: RequestInit = {}
): Promise<any> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.statusMessage || `Erreur ${response.status}`);
  }

  return response.json();
}

export const usersApi = {
  create: (data: any) => apiRequest("/users", { method: "POST", body: JSON.stringify(data) }),
  getById: (id: string) => apiRequest(`/users/me?userId=${id}`),
  update: (id: string, data: any) => apiRequest(`/profiles?userId=${id}`, { method: "PATCH", body: JSON.stringify(data) }),
};

export const profilesApi = {
  getAll: (params?: {
    gender?: string;
    minAge?: string;
    maxAge?: string;
    country?: string;
    city?: string;
    originVillage?: string;
    maritalStatus?: string;
    excludeId?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.gender) searchParams.set("gender", params.gender);
    if (params?.minAge) searchParams.set("minAge", params.minAge);
    if (params?.maxAge) searchParams.set("maxAge", params.maxAge);
    if (params?.country) searchParams.set("country", params.country);
    if (params?.city) searchParams.set("city", params.city);
    if (params?.originVillage) searchParams.set("originVillage", params.originVillage);
    if (params?.maritalStatus) searchParams.set("maritalStatus", params.maritalStatus);
    if (params?.excludeId) searchParams.set("excludeId", params.excludeId);
    return apiRequest(`/profiles?${searchParams.toString()}`);
  },
  getById: (id: string) => apiRequest(`/profiles/${id}`),
};

export const messagesApi = {
  getConversation: (user1: string, user2: string) =>
    apiRequest(`/messages?user1=${user1}&user2=${user2}`),
  send: (data: { senderId: string; receiverId: string; content: string; whatsappShared?: boolean }) =>
    apiRequest("/messages", { method: "POST", body: JSON.stringify(data) }),
};

export const authApi = {
  login: (data: { email: string; password: string }) =>
    apiRequest("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  register: (data: any) =>
    apiRequest("/auth/register", { method: "POST", body: JSON.stringify(data) }),
};