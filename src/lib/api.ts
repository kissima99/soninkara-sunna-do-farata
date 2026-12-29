import type {
  ChatMessage,
  Conversation,
  MyProfile,
  ProfileDetail,
  ProfileFilters,
  ProfilePayload,
  PublicProfile,
  WhatsappState,
} from "@/lib/types";

const API_BASE = "/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Erreur ${response.status}`;
    try {
      const data = await response.json();
      if (data?.statusMessage) message = data.statusMessage;
      else if (data?.message) message = data.message;
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const api = {
  me: () =>
    request<{
      user: { id: string; name: string; email: string } | null;
      profile: MyProfile | null;
    }>("/me"),

  saveProfile: (payload: ProfilePayload) =>
    request<{ profile: MyProfile }>("/profile", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listProfiles: (filters: ProfileFilters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        params.set(key, String(value));
      }
    });
    const suffix = params.toString() ? `?${params.toString()}` : "";
    return request<{ profiles: PublicProfile[] }>(`/profiles${suffix}`);
  },

  getProfile: (id: string) =>
    request<{ profile: ProfileDetail; whatsapp: { mutual: boolean } }>(
      `/profiles/${id}`,
    ),

  listConversations: () =>
    request<{ conversations: Conversation[] }>("/conversations"),

  listMessages: (partnerId: string) =>
    request<{ messages: ChatMessage[] }>(
      `/messages?partnerId=${encodeURIComponent(partnerId)}`,
    ),

  sendMessage: (receiverId: string, content: string) =>
    request<{ message: ChatMessage }>("/messages", {
      method: "POST",
      body: JSON.stringify({ receiverId, content }),
    }),

  getWhatsapp: (partnerId: string) =>
    request<WhatsappState>(
      `/whatsapp?partnerId=${encodeURIComponent(partnerId)}`,
    ),

  shareWhatsapp: (partnerId: string) =>
    request<WhatsappState>("/whatsapp", {
      method: "POST",
      body: JSON.stringify({ partnerId }),
    }),
};
