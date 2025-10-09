import { Tables } from "./database.types";

export type Profile = Tables<"profiles">;

export interface ProfileCreateData {
  username: string;
  full_name?: string;
  bio?: string;
  location?: string;
  avatar_url?: string;
}

export interface OnboardingData {
  username: string;
  full_name: string;
  bio?: string;
  location?: string;
}
