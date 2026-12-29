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

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function readError(response: Response): Promise<ApiError> {
  let message =
    response.status >= 500
      ? "Une erreur est survenue côté serveur. Merci de réessayer dans un instant."
      : `Erreur ${response.status}`;
  try {
    const data = await response.json();
    const detail =
      (typeof data?.statusMessage === "string" && data.statusMessage.trim()) ||
      (typeof data?.message === "string" && data.message.trim()) ||
      (Array.isArray(data?.stack) && typeof data.stack[0] === "string"
        ? data.stack[0].trim()
        : "");
    if (detail) message = detail;
  } catch {
    // keep fallback message
  }
  return new ApiError(message, response.status);
}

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
    throw await readError(response);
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

  uploadPhoto: async (file: File) => {
    const response = await fetch(`${API_BASE}/profile/photo`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file,
    });
    if (!response.ok) {
      throw await readError(response);
    }
    return (await response.json()) as {
      profile: MyProfile;
      profile_photo_url: string;
    };
  },

  removePhoto: () =>
    request<{ profile: MyProfile }>("/profile/photo", { method: "DELETE" }),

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
