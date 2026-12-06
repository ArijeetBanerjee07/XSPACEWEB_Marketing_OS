import { SocialProvider, NETWORK_RULES, PublishResult } from "./types";
import { decryptToken } from "@/lib/crypto";

const META_GRAPH = "https://graph.facebook.com/v21.0";

export interface PublishPayload {
  content: string;
  mediaUrls: string[];
  account: {
    id: string;
    providerAccountId?: string;
    provider: SocialProvider;
    name: string;
    handle?: string | null;
    accessToken?: string | null;
    refreshToken?: string | null;
  };
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|mov|webm|m4v)(\?|$)/i.test(url);
}

export class SocialAdapterRegistry {
  static validate(
    provider: SocialProvider,
    content: string,
    mediaUrls: string[]
  ): { valid: boolean; errors: string[] } {
    const rules = NETWORK_RULES[provider];
    const errors: string[] = [];

    if (!content.trim() && mediaUrls.length === 0) {
      errors.push("Post must contain text content or media.");
    }

    if (content.length > rules.maxCharacters) {
      errors.push(
        `${provider} allows up to ${rules.maxCharacters.toLocaleString()} characters. Current length: ${content.length.toLocaleString()}`
      );
    }

    if (rules.requiresMedia && mediaUrls.length === 0) {
      errors.push(`${provider} requires at least one image or video attachment.`);
    }

    if (mediaUrls.length > rules.maxMediaItems) {
      errors.push(`${provider} allows at maximum ${rules.maxMediaItems} media attachments.`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  static async publish(payload: PublishPayload): Promise<PublishResult> {
    const { provider, handle, providerAccountId } = payload.account;
    const cleanHandle = handle?.replace(/^@/, "") || "user";
    const validation = this.validate(provider, payload.content, payload.mediaUrls);

    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors.join("; "),
      };
    }

    const token = decryptToken(payload.account.accessToken);
    if (!token) {
      return {
        success: false,
        error: `${provider} account "${payload.account.name}" is not authorized via OAuth. Please reconnect it on the Connected Accounts page before publishing.`,
      };
    }

    // 1. LIVE FACEBOOK PAGE GRAPH API
    if (provider === "FACEBOOK") {
      if (!providerAccountId) {
        return { success: false, error: "Facebook Page ID is missing. Please reconnect via Meta OAuth." };
      }

      try {
        // Single image post
        if (payload.mediaUrls.length === 1 && !isVideoUrl(payload.mediaUrls[0])) {
          const res = await fetch(`${META_GRAPH}/${encodeURIComponent(providerAccountId)}/photos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              url: payload.mediaUrls[0],
              caption: payload.content,
              access_token: token,
            }),
          });
          const json = await res.json();
          if (!res.ok || json.error) {
            return {
              success: false,
              error: json.error?.message || `Facebook photo publish failed (HTTP ${res.status})`,
            };
          }
          const postId = json.post_id || json.id;
          return {
            success: true,
            providerPostId: postId,
            providerUrl: `https://www.facebook.com/${postId}`,
          };
        }

        // Multiple image carousel / album post
        if (payload.mediaUrls.length > 1) {
          const attachedMedia: Array<{ media_fbid: string }> = [];
          for (const mediaUrl of payload.mediaUrls) {
            if (isVideoUrl(mediaUrl)) continue;
            const photoRes = await fetch(`${META_GRAPH}/${encodeURIComponent(providerAccountId)}/photos`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                url: mediaUrl,
                published: false,
                access_token: token,
              }),
            });
            const photoJson = await photoRes.json();
            if (photoRes.ok && photoJson.id) {
              attachedMedia.push({ media_fbid: photoJson.id });
            }
          }

          const feedRes = await fetch(`${META_GRAPH}/${encodeURIComponent(providerAccountId)}/feed`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: payload.content,
              attached_media: attachedMedia,
              access_token: token,
            }),
          });
          const feedJson = await feedRes.json();
          if (!feedRes.ok || feedJson.error) {
            return {
              success: false,
              error: feedJson.error?.message || `Facebook multi-photo publish failed`,
            };
          }
          return {
            success: true,
            providerPostId: feedJson.id,
            providerUrl: `https://www.facebook.com/${feedJson.id}`,
          };
        }

        // Text-only (or video link) Page feed post
        const feedRes = await fetch(`${META_GRAPH}/${encodeURIComponent(providerAccountId)}/feed`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: payload.content,
            access_token: token,
          }),
        });
        const feedJson = await feedRes.json();
        if (!feedRes.ok || feedJson.error) {
          return {
            success: false,
            error: feedJson.error?.message || `Facebook publish failed (HTTP ${feedRes.status})`,
          };
        }
        return {
          success: true,
          providerPostId: feedJson.id,
          providerUrl: `https://www.facebook.com/${feedJson.id}`,
        };
      } catch (err: any) {
        return { success: false, error: `Facebook API error: ${err.message}` };
      }
    }

    // 2. LIVE INSTAGRAM GRAPH API (2-step Media Container + Publish)
    if (provider === "INSTAGRAM") {
      if (!providerAccountId) {
        return { success: false, error: "Instagram Business ID is missing. Please reconnect via Meta OAuth." };
      }
      if (payload.mediaUrls.length === 0) {
        return { success: false, error: "Instagram requires at least one public HTTPS image or video." };
      }

      try {
        let creationId: string | undefined;

        if (payload.mediaUrls.length === 1) {
          const url = payload.mediaUrls[0];
          const containerBody: Record<string, any> = isVideoUrl(url)
            ? {
                media_type: "REELS",
                video_url: url,
                caption: payload.content,
                access_token: token,
              }
            : {
                image_url: url,
                caption: payload.content,
                access_token: token,
              };

          const cRes = await fetch(`${META_GRAPH}/${encodeURIComponent(providerAccountId)}/media`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(containerBody),
          });
          const cJson = await cRes.json();
          if (!cRes.ok || !cJson.id) {
            return {
              success: false,
              error: cJson.error?.message || "Instagram failed to create media container.",
            };
          }
          creationId = cJson.id;
        } else {
          // Carousel post
          const childIds: string[] = [];
          for (const url of payload.mediaUrls.slice(0, 10)) {
            const childBody: Record<string, any> = isVideoUrl(url)
              ? { media_type: "VIDEO", video_url: url, is_carousel_item: true, access_token: token }
              : { image_url: url, is_carousel_item: true, access_token: token };
            const childRes = await fetch(`${META_GRAPH}/${encodeURIComponent(providerAccountId)}/media`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(childBody),
            });
            const childJson = await childRes.json();
            if (!childRes.ok || !childJson.id) {
              return {
                success: false,
                error: childJson.error?.message || "Instagram carousel item upload failed.",
              };
            }
            childIds.push(childJson.id);
          }

          const carouselRes = await fetch(`${META_GRAPH}/${encodeURIComponent(providerAccountId)}/media`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              media_type: "CAROUSEL",
              children: childIds.join(","),
              caption: payload.content,
              access_token: token,
            }),
          });
          const carouselJson = await carouselRes.json();
          if (!carouselRes.ok || !carouselJson.id) {
            return {
              success: false,
              error: carouselJson.error?.message || "Instagram carousel container creation failed.",
            };
          }
          creationId = carouselJson.id;
        }

        // Wait briefly for container processing if needed (max 5 polls x 1.5s)
        for (let attempt = 0; attempt < 5; attempt++) {
          const statusRes = await fetch(
            `${META_GRAPH}/${creationId}?fields=status_code&access_token=${encodeURIComponent(token)}`
          );
          const statusJson = await statusRes.json();
          if (statusJson.status_code === "FINISHED" || !statusJson.status_code) break;
          if (statusJson.status_code === "ERROR") {
            return { success: false, error: "Instagram media container processing failed." };
          }
          await new Promise((r) => setTimeout(r, 1500));
        }

        const pubRes = await fetch(
          `${META_GRAPH}/${encodeURIComponent(providerAccountId)}/media_publish`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              creation_id: creationId,
              access_token: token,
            }),
          }
        );
        const pubJson = await pubRes.json();
        if (!pubRes.ok || !pubJson.id) {
          return {
            success: false,
            error: pubJson.error?.message || "Instagram media publish failed.",
          };
        }

        let permalink = `https://www.instagram.com/${cleanHandle}/`;
        const metaRes = await fetch(
          `${META_GRAPH}/${pubJson.id}?fields=permalink&access_token=${encodeURIComponent(token)}`
        );
        const metaJson = await metaRes.json();
        if (metaRes.ok && metaJson.permalink) {
          permalink = metaJson.permalink;
        }

        return {
          success: true,
          providerPostId: pubJson.id,
          providerUrl: permalink,
        };
      } catch (err: any) {
        return { success: false, error: `Instagram API error: ${err.message}` };
      }
    }

    // 3. LIVE X (TWITTER) API v2
    if (provider === "TWITTER") {
      try {
        const res = await fetch("https://api.twitter.com/2/tweets", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text: payload.content }),
        });

        const json = await res.json();
        if (!res.ok || !json.data?.id) {
          return {
            success: false,
            error: json.detail || json.title || json.errors?.[0]?.message || `X API rejected tweet (HTTP ${res.status})`,
          };
        }

        return {
          success: true,
          providerPostId: json.data.id,
          providerUrl: `https://x.com/${cleanHandle}/status/${json.data.id}`,
        };
      } catch (err: any) {
        return { success: false, error: `X API error: ${err.message}` };
      }
    }

    // 4. LIVE LINKEDIN UGC POSTS API
    if (provider === "LINKEDIN") {
      if (!providerAccountId) {
        return { success: false, error: "LinkedIn member ID missing. Please reconnect via LinkedIn OAuth." };
      }
      try {
        const authorUrn = providerAccountId.startsWith("urn:li:")
          ? providerAccountId
          : `urn:li:person:${providerAccountId}`;

        const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "X-Restli-Protocol-Version": "2.0.0",
          },
          body: JSON.stringify({
            author: authorUrn,
            lifecycleState: "PUBLISHED",
            specificContent: {
              "com.linkedin.ugc.ShareContent": {
                shareCommentary: { text: payload.content },
                shareMediaCategory: "NONE",
              },
            },
            visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
          }),
        });

        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            success: false,
            error: json.message || `LinkedIn API rejected post (HTTP ${res.status})`,
          };
        }

        const urn = json.id || res.headers.get("x-restli-id") || `urn:li:share:${Date.now()}`;
        return {
          success: true,
          providerPostId: urn,
          providerUrl: `https://www.linkedin.com/feed/update/${urn}`,
        };
      } catch (err: any) {
        return { success: false, error: `LinkedIn API error: ${err.message}` };
      }
    }

    return {
      success: false,
      error: `Unsupported social provider: ${provider}`,
    };
  }
}
