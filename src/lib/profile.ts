import { api } from "@/lib/api-client";

export interface BusinessInfo {
  businessName?: string;
  description?: string;
  address?: string;
  logo?: string;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  status: string;
  phone?: string;
  businessInfo?: BusinessInfo;
  createdAt?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  image?: string;
  phone?: string;
  businessInfo?: BusinessInfo;
}

export function fetchProfile(signal?: AbortSignal): Promise<UserProfile> {
  return api.get<UserProfile>("/profile", undefined, signal);
}

export function updateProfile(payload: UpdateProfilePayload): Promise<UserProfile> {
  return api.patch<UserProfile>("/profile", payload);
}
