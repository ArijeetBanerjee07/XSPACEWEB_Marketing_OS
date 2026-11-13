export type SocialProvider = "LINKEDIN" | "TWITTER" | "FACEBOOK" | "INSTAGRAM";

export interface NetworkValidationRule {
  maxCharacters: number;
  requiresMedia: boolean;
  maxMediaItems: number;
  allowedMediaTypes: ("image" | "video")[];
  maxHashtags?: number;
}

export const NETWORK_RULES: Record<SocialProvider, NetworkValidationRule> = {
  TWITTER: {
    maxCharacters: 280,
    requiresMedia: false,
    maxMediaItems: 4,
    allowedMediaTypes: ["image", "video"],
    maxHashtags: 10,
  },
  LINKEDIN: {
    maxCharacters: 3000,
    requiresMedia: false,
    maxMediaItems: 9,
    allowedMediaTypes: ["image", "video"],
  },
  FACEBOOK: {
    maxCharacters: 63206,
    requiresMedia: false,
    maxMediaItems: 10,
    allowedMediaTypes: ["image", "video"],
  },
  INSTAGRAM: {
    maxCharacters: 2200,
    requiresMedia: true,
    maxMediaItems: 10,
    allowedMediaTypes: ["image", "video"],
    maxHashtags: 30,
  },
};

export interface PublishResult {
  success: boolean;
  providerPostId?: string;
  providerUrl?: string;
  error?: string;
}

export interface SocialAccountSeed {
  provider: SocialProvider;
  providerAccountId: string;
  name: string;
  handle: string;
  avatarUrl: string;
}
