export type Gender = "Homme" | "Femme";

export type PublicProfile = {
  id: string;
  first_name: string;
  last_name: string;
  gender: Gender;
  age: number;
  country: string;
  city: string;
  origin_village: string | null;
  marital_status: string;
  education: string;
  profession: string;
  religious_practice: string;
  bio: string | null;
  profile_photo_url: string | null;
  photo_blurred: boolean;
  photo_visible_on_request: boolean;
  is_verified: boolean;
  created_at: string;
};

export type MyProfile = PublicProfile & {
  email: string;
  whatsapp_number: string | null;
  onboarding_completed: boolean;
  updated_at: string;
};

export type ProfileDetail = PublicProfile & {
  photo_revealed: boolean;
};

export type ChatMessage = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  whatsapp_shared: boolean;
  created_at: string;
};

export type Conversation = {
  partner_id: string;
  first_name: string;
  last_name: string;
  profile_photo_url: string | null;
  photo_blurred: boolean;
  last_message: string;
  last_message_at: string;
  last_sender_id: string;
};

export type WhatsappState = {
  meShared: boolean;
  partnerShared: boolean;
  mutual: boolean;
  myWhatsapp: string | null;
  partnerFirstName: string;
  partnerWhatsapp: string | null;
};

export type ProfilePayload = {
  first_name: string;
  last_name: string;
  gender: Gender;
  age: number;
  country: string;
  city: string;
  origin_village: string | null;
  phone: string | null;
  whatsapp_number: string | null;
  marital_status: string;
  education: string;
  profession: string;
  religious_practice: string;
  bio: string | null;
  profile_photo_url: string | null;
  photo_blurred: boolean;
  photo_visible_on_request: boolean;
};

export type ProfileFilters = {
  gender?: string;
  minAge?: string;
  maxAge?: string;
  country?: string;
  city?: string;
  originVillage?: string;
  maritalStatus?: string;
  q?: string;
};
