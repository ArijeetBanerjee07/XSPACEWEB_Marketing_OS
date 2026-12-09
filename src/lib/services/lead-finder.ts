import dns from "dns/promises";
import net from "net";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/utils";
import { parseAndNormalizePhoneNumber } from "@/lib/sms/phone";
import type { CountryCode } from "libphonenumber-js";

export type LeadMapProvider = "auto" | "google" | "osm";

export interface DiscoveredMapLead {
  id: string;
  name: string;
  category: string;
  address: string;
  city: string | null;
  countryCode: string | null;
  lat: number;
  lon: number;
  phone: string | null;
  phoneNormalized: string | null;
  email: string | null;
  website: string | null;
  googleMapsUri?: string | null;
  source: "GOOGLE_PLACES" | "OPENSTREETMAP" | "PHOTON" | "SERPER_MAPS";
  osmType?: string;
  osmId?: string | number;
  alreadyInContacts: boolean;
  existingContactId: string | null;
  suppressed: boolean;
  verificationStatus: string | null;
}

export interface ScannedEmailItem {
  email: string;
  normalizedEmail: string;
  sourcePage: string;
  alreadyInContacts: boolean;
  existingContactId: string | null;
  suppressed: boolean;
  existingVerificationStatus: string | null;
}

export interface WebsiteScanResult {
  domain: string;
  url: string;
  mxValid: boolean;
  mxPrimary: string | null;
  companyName: string | null;
  description: string | null;
  emails: ScannedEmailItem[];
  phones: Array<{ raw: string; e164: string | null; country: string | null }>;
  socials: {
    facebook: string | null;
    instagram: string | null;
    linkedin: string | null;
  };
  pagesScanned: string[];
}

const NOISE_EMAIL_DOMAIN_FRAGMENTS = [
  "example.com",
  "example.org",
  "example.net",
  "sentry.io",
  "wixpress.com",
  "schema.org",
  "w3.org",
  "googleapis.com",
  "cloudflare.com",
];

const NOISE_EMAIL_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".css", ".js"];

const USER_AGENT = "GotYourSocialsLeadFinder/1.0 (+https://gotyoursocials.com)";

function isPrivateOrUnsafeHost(host: string): boolean {
  if (!host || host.length > 253) return true;
  const lower = host.toLowerCase().trim();
  if (
    lower === "localhost" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower.endsWith(".lan") ||
    lower === "0.0.0.0"
  ) {
    return true;
  }
  const ipVer = net.isIP(lower);
  if (ipVer === 4) {
    const parts = lower.split(".").map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    return true; // disallow raw IP literals
  }
  if (ipVer === 6) return true;
  return !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(lower);
}

export function normalizeWebsiteUrl(rawInput: string): { domain: string; url: string } | null {
  const trimmed = (rawInput || "").trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    const domain = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (isPrivateOrUnsafeHost(domain)) return null;
    return { domain, url: `${parsed.protocol}//${parsed.hostname}` };
  } catch {
    return null;
  }
}

function formatOsmCategory(category?: string, type?: string): string {
  const raw = type || category || "business";
  return raw
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function cleanFirstPhone(rawPhone?: string | null): string | null {
  if (!rawPhone) return null;
  // Nominatim tags occasionally contain multiple phones separated by commas or semicolons
  const first = rawPhone.split(/[;,]/)[0]?.trim();
  return first || null;
}

function cleanEmailCandidate(raw: string): string | null {
  const cleaned = raw.trim().replace(/^mailto:/i, "").split("?")[0]?.trim().toLowerCase();
  if (!cleaned || cleaned.length > 120 || !cleaned.includes("@")) return null;
  if (NOISE_EMAIL_EXTENSIONS.some((ext) => cleaned.endsWith(ext))) return null;
  const domain = cleaned.split("@")[1] || "";
  if (!domain.includes(".") || NOISE_EMAIL_DOMAIN_FRAGMENTS.some((f) => domain.includes(f))) {
    return null;
  }
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(cleaned)) {
    return null;
  }
  return cleaned;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchHtmlWithTimeout(url: string, timeoutMs = 4000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
      },
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("text/html")) return null;
    const text = await res.text();
    return text.slice(0, 90000);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export class LeadFinderService {
  private getGooglePlacesApiKey(): string | null {
    const key = (process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || "").trim();
    return key.length > 10 ? key : null;
  }

  public getProviderStatus() {
    const googleConfigured = Boolean(this.getGooglePlacesApiKey());
    return {
      googlePlacesConfigured: googleConfigured,
      defaultEngine: googleConfigured ? "GOOGLE_PLACES" : "OPENSTREETMAP_FREE",
    };
  }

  private async annotateWorkspaceMatches(
    workspaceId: string,
    items: Array<
      Omit<
        DiscoveredMapLead,
        "alreadyInContacts" | "existingContactId" | "suppressed" | "verificationStatus"
      >
    >
  ): Promise<DiscoveredMapLead[]> {
    const emailsToCheck = items
      .map((c) => (c.email ? normalizeEmail(c.email) : null))
      .filter((e): e is string => Boolean(e));
    const phonesToCheck = items
      .map((c) => c.phoneNormalized)
      .filter((p): p is string => Boolean(p));

    const [existingContacts, suppressedEntries] = await Promise.all([
      emailsToCheck.length > 0 || phonesToCheck.length > 0
        ? prisma.contact.findMany({
            where: {
              workspaceId,
              isArchived: false,
              OR: [
                ...(emailsToCheck.length > 0 ? [{ normalizedEmail: { in: emailsToCheck } }] : []),
                ...(phonesToCheck.length > 0 ? [{ phoneNormalized: { in: phonesToCheck } }] : []),
              ],
            },
            select: {
              id: true,
              normalizedEmail: true,
              phoneNormalized: true,
              verificationStatus: true,
            },
          })
        : Promise.resolve([]),
      emailsToCheck.length > 0
        ? prisma.suppressionEntry.findMany({
            where: {
              workspaceId,
              normalizedEmail: { in: emailsToCheck },
            },
            select: { normalizedEmail: true },
          })
        : Promise.resolve([]),
    ]);

    const contactByEmail = new Map(existingContacts.map((c) => [c.normalizedEmail, c]));
    const contactByPhone = new Map(
      existingContacts.filter((c) => c.phoneNormalized).map((c) => [c.phoneNormalized!, c])
    );
    const suppressedSet = new Set(suppressedEntries.map((s) => s.normalizedEmail));

    return items.map((item) => {
      const normEmail = item.email ? normalizeEmail(item.email) : null;
      const existing =
        (normEmail ? contactByEmail.get(normEmail) : undefined) ||
        (item.phoneNormalized ? contactByPhone.get(item.phoneNormalized) : undefined);

      return {
        ...item,
        alreadyInContacts: Boolean(existing),
        existingContactId: existing?.id || null,
        suppressed: Boolean(normEmail && suppressedSet.has(normEmail)),
        verificationStatus: existing?.verificationStatus || null,
      };
    });
  }

  private async searchGooglePlacesNew(options: {
    workspaceId: string;
    query: string;
    location?: string;
    limit: number;
    apiKey: string;
  }) {
    const textQuery = options.location
      ? `${options.query} in ${options.location}`
      : options.query;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    let data: {
      places?: Array<{
        id?: string;
        displayName?: { text?: string };
        formattedAddress?: string;
        location?: { latitude?: number; longitude?: number };
        internationalPhoneNumber?: string;
        nationalPhoneNumber?: string;
        websiteUri?: string;
        primaryTypeDisplayName?: { text?: string };
        googleMapsUri?: string;
      }>;
      error?: { message?: string };
    } | null = null;

    try {
      const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": options.apiKey,
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.formattedAddress,places.location,places.internationalPhoneNumber,places.nationalPhoneNumber,places.websiteUri,places.primaryTypeDisplayName,places.googleMapsUri",
        },
        body: JSON.stringify({
          textQuery,
          pageSize: Math.min(20, Math.max(5, options.limit)),
        }),
        signal: controller.signal,
      });

      data = await res.json();
      if (!res.ok) {
        throw new Error(
          data?.error?.message || `Google Places API (New) returned status ${res.status}`
        );
      }
    } finally {
      clearTimeout(timer);
    }

    const rawItems: Array<
      Omit<
        DiscoveredMapLead,
        "alreadyInContacts" | "existingContactId" | "suppressed" | "verificationStatus"
      >
    > = [];

    for (const p of data?.places || []) {
      const lat = Number(p.location?.latitude);
      const lon = Number(p.location?.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const name = (p.displayName?.text || "").trim();
      if (!name) continue;

      const rawPhone = p.internationalPhoneNumber || p.nationalPhoneNumber || null;
      const phoneNorm = rawPhone ? parseAndNormalizePhoneNumber(rawPhone) : null;
      const website = p.websiteUri
        ? normalizeWebsiteUrl(p.websiteUri)?.url || p.websiteUri.trim()
        : null;

      rawItems.push({
        id: `gplaces-${p.id || Math.round(lat * 10000)}`,
        name,
        category: p.primaryTypeDisplayName?.text || "Business",
        address: p.formattedAddress || options.location || name,
        city: options.location || null,
        countryCode: phoneNorm?.country || null,
        lat,
        lon,
        phone: rawPhone,
        phoneNormalized: phoneNorm?.isValid ? phoneNorm.e164 : null,
        email: null,
        website,
        googleMapsUri: p.googleMapsUri || null,
        source: "GOOGLE_PLACES",
      });
    }

    const results = await this.annotateWorkspaceMatches(options.workspaceId, rawItems);

    let center = { lat: 19.076, lon: 72.8777, label: options.location || options.query };
    let bbox: [number, number, number, number] = [
      center.lon - 0.1,
      center.lat - 0.1,
      center.lon + 0.1,
      center.lat + 0.1,
    ];

    if (results.length > 0) {
      const lats = results.map((r) => r.lat);
      const lons = results.map((r) => r.lon);
      bbox = [
        Math.min(...lons) - 0.04,
        Math.min(...lats) - 0.04,
        Math.max(...lons) + 0.04,
        Math.max(...lats) + 0.04,
      ];
      center = {
        lat: results[0].lat,
        lon: results[0].lon,
        label: options.location || results[0].address,
      };
    }

    return {
      engine: "GOOGLE_PLACES" as const,
      costLabel: "Google Places API (New)",
      center,
      bbox,
      results,
    };
  }

  /**
   * Hybrid Map & Business Discovery:
   * Uses Google Places API (New) when GOOGLE_PLACES_API_KEY is configured, or falls back cleanly to $0 OpenStreetMap.
   */
  public async searchMapBusinesses(options: {
    workspaceId: string;
    query: string;
    location?: string;
    limit?: number;
    provider?: LeadMapProvider;
  }) {
    const query = (options.query || "").trim();
    const location = (options.location || "").trim();
    const limit = Math.min(30, Math.max(5, options.limit || 20));
    const provider = options.provider || "auto";

    if (!query) {
      throw new Error("Please enter a business type or keyword (e.g. hotel, clinic, agency, exporter).");
    }

    const googleKey = this.getGooglePlacesApiKey();
    if (provider === "google") {
      if (!googleKey) {
        throw new Error(
          "GOOGLE_PLACES_API_KEY is not set in .env.local yet. Create an API key in Google Cloud Console -> Credentials and add GOOGLE_PLACES_API_KEY=your_key, or switch to $0 OpenStreetMap."
        );
      }
      return this.searchGooglePlacesNew({
        workspaceId: options.workspaceId,
        query,
        location,
        limit,
        apiKey: googleKey,
      });
    }

    if (provider === "auto" && googleKey) {
      try {
        const googleRes = await this.searchGooglePlacesNew({
          workspaceId: options.workspaceId,
          query,
          location,
          limit,
          apiKey: googleKey,
        });
        if (googleRes.results.length > 0) {
          return googleRes;
        }
      } catch {
        // Fallback smoothly to $0 OpenStreetMap if Google quota/key fails
      }
    }

    // 1. Resolve location center and boundingbox via OpenStreetMap Nominatim ($0)
    let center = { lat: 19.076, lon: 72.8777, label: location || "Global" };
    let bbox: [number, number, number, number] | null = null; // [west, south, east, north]
    let countryHint: CountryCode | undefined;

    if (location) {
      const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        location
      )}&format=jsonv2&addressdetails=1&limit=1`;
      const geoData = await fetchJsonWithTimeout<
        Array<{
          lat: string;
          lon: string;
          display_name?: string;
          boundingbox?: [string, string, string, string];
          address?: { country_code?: string };
        }>
      >(geoUrl, 7000);

      const first = geoData?.[0];
      if (first) {
        const south = Number(first.boundingbox?.[0]);
        const north = Number(first.boundingbox?.[1]);
        const west = Number(first.boundingbox?.[2]);
        const east = Number(first.boundingbox?.[3]);
        center = {
          lat: Number(first.lat) || center.lat,
          lon: Number(first.lon) || center.lon,
          label: first.display_name || location,
        };
        if ([west, south, east, north].every(Number.isFinite)) {
          bbox = [west, south, east, north];
        }
        const cc = first.address?.country_code?.toUpperCase();
        if (cc && cc.length === 2) {
          countryHint = cc as CountryCode;
        }
      }
    }

    // 2. Query Nominatim (bounded to viewbox when location resolved) + Photon in parallel ($0)
    const nominatimSearchUrl = bbox
      ? `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query
        )}&format=jsonv2&addressdetails=1&extratags=1&bounded=1&viewbox=${bbox[0]},${bbox[3]},${bbox[2]},${bbox[1]}&limit=${limit}`
      : `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query
        )}&format=jsonv2&addressdetails=1&extratags=1&limit=${limit}`;

    const photonQuery = location ? `${query} ${location}` : query;
    const photonUrl = bbox
      ? `https://photon.komoot.io/api/?q=${encodeURIComponent(
          query
        )}&lat=${center.lat}&lon=${center.lon}&bbox=${bbox[0]},${bbox[1]},${bbox[2]},${bbox[3]}&limit=${limit}`
      : `https://photon.komoot.io/api/?q=${encodeURIComponent(photonQuery)}&limit=${limit}`;

    const [nominatimItems, photonResp] = await Promise.all([
      fetchJsonWithTimeout<
        Array<{
          place_id: number;
          osm_type?: string;
          osm_id?: number;
          lat: string;
          lon: string;
          name?: string;
          display_name?: string;
          category?: string;
          type?: string;
          address?: Record<string, string>;
          extratags?: Record<string, string> | null;
        }>
      >(nominatimSearchUrl, 8500),
      fetchJsonWithTimeout<{
        features?: Array<{
          properties?: Record<string, any>;
          geometry?: { coordinates?: [number, number] };
        }>;
      }>(photonUrl, 8500),
    ]);

    const rawCandidates: Array<Omit<DiscoveredMapLead, "alreadyInContacts" | "existingContactId" | "suppressed" | "verificationStatus">> = [];
    const seenKeys = new Set<string>();

    for (const item of nominatimItems || []) {
      const lat = Number(item.lat);
      const lon = Number(item.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const name = (item.name || item.display_name?.split(",")[0] || "").trim();
      if (!name || name.toLowerCase() === location.toLowerCase()) continue;

      const tags = item.extratags || {};
      const rawWebsite = tags.website || tags["contact:website"] || tags.url || null;
      const normalizedSite = rawWebsite ? normalizeWebsiteUrl(rawWebsite)?.url || rawWebsite.trim() : null;
      const rawPhone = cleanFirstPhone(tags.phone || tags["contact:phone"] || tags.mobile || tags["contact:mobile"]);
      const itemCc = (item.address?.country_code?.toUpperCase() as CountryCode | undefined) || countryHint;
      const phoneNorm = rawPhone ? parseAndNormalizePhoneNumber(rawPhone, itemCc) : null;
      const rawEmail = tags.email || tags["contact:email"] || null;
      const email = rawEmail ? cleanEmailCandidate(rawEmail) : null;

      const dedupKey = `${name.toLowerCase()}|${lat.toFixed(3)}|${lon.toFixed(3)}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);

      rawCandidates.push({
        id: `osm-${item.osm_type || "n"}-${item.osm_id || item.place_id}`,
        name,
        category: formatOsmCategory(item.category, item.type),
        address: item.display_name || [item.address?.road, item.address?.city, item.address?.country].filter(Boolean).join(", "),
        city: item.address?.city || item.address?.town || item.address?.suburb || location || null,
        countryCode: item.address?.country_code?.toUpperCase() || countryHint || null,
        lat,
        lon,
        phone: rawPhone,
        phoneNormalized: phoneNorm?.isValid ? phoneNorm.e164 : null,
        email,
        website: normalizedSite,
        source: "OPENSTREETMAP",
        osmType: item.osm_type,
        osmId: item.osm_id,
      });
    }

    for (const feat of photonResp?.features || []) {
      const coords = feat.geometry?.coordinates;
      const props = feat.properties || {};
      if (!coords || coords.length < 2) continue;
      const lon = Number(coords[0]);
      const lat = Number(coords[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const name = String(props.name || "").trim();
      if (!name || name.toLowerCase() === location.toLowerCase()) continue;

      const dedupKey = `${name.toLowerCase()}|${lat.toFixed(3)}|${lon.toFixed(3)}`;
      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);

      const addressParts = [
        props.housenumber,
        props.street,
        props.locality || props.district,
        props.city || props.county,
        props.state,
        props.country,
      ].filter(Boolean);

      rawCandidates.push({
        id: `photon-${props.osm_type || "n"}-${props.osm_id || Math.round(lat * 10000)}`,
        name,
        category: formatOsmCategory(props.osm_key, props.osm_value),
        address: addressParts.join(", ") || name,
        city: props.city || props.locality || location || null,
        countryCode: props.countrycode ? String(props.countrycode).toUpperCase() : countryHint || null,
        lat,
        lon,
        phone: null,
        phoneNormalized: null,
        email: null,
        website: null,
        source: "PHOTON",
        osmType: props.osm_type,
        osmId: props.osm_id,
      });
    }

    // Prioritize items with website/phone/email first so actionable business records appear on top
    rawCandidates.sort((a, b) => {
      const score = (x: typeof a) => (x.email ? 4 : 0) + (x.website ? 3 : 0) + (x.phone ? 2 : 0);
      return score(b) - score(a);
    });

    const sliced = rawCandidates.slice(0, limit);

    // 3. Cross-check workspace Contacts & Suppression entries to flag duplicates cleanly
    const results = await this.annotateWorkspaceMatches(options.workspaceId, sliced);

    // If user didn't pass a location bbox or location didn't resolve, build bbox from results for map embed
    if (!bbox && results.length > 0) {
      const lats = results.map((r) => r.lat);
      const lons = results.map((r) => r.lon);
      bbox = [
        Math.min(...lons) - 0.05,
        Math.min(...lats) - 0.05,
        Math.max(...lons) + 0.05,
        Math.max(...lats) + 0.05,
      ];
      center = {
        lat: results[0].lat,
        lon: results[0].lon,
        label: results[0].city || query,
      };
    } else if (!bbox) {
      bbox = [center.lon - 0.1, center.lat - 0.1, center.lon + 0.1, center.lat + 0.1];
    }

    return {
      engine: "OPENSTREETMAP_FREE" as const,
      costLabel: "$0 Free (OpenStreetMap + Photon)",
      center,
      bbox,
      results,
    };
  }

  /**
   * Free $0 Website Contact Scanner:
   * Fetches homepage + discovered /contact /about links, extracts public emails, phones, socials, and DNS MX records.
   */
  public async scanWebsiteForContacts(options: {
    workspaceId: string;
    domainOrUrl: string;
  }): Promise<WebsiteScanResult> {
    const normalized = normalizeWebsiteUrl(options.domainOrUrl);
    if (!normalized) {
      throw new Error("Please enter a valid public website domain or URL (e.g. acmecorp.com).");
    }

    const { domain, url } = normalized;

    // 1. Check DNS MX records
    let mxValid = false;
    let mxPrimary: string | null = null;
    try {
      const mxRecords = await Promise.race([
        dns.resolveMx(domain),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error("MX timeout")), 2500)),
      ]);
      if (Array.isArray(mxRecords) && mxRecords.length > 0) {
        mxValid = true;
        const sorted = [...mxRecords].sort((a, b) => a.priority - b.priority);
        mxPrimary = sorted[0]?.exchange || null;
      }
    } catch {
      // Ignore MX resolution errors cleanly
    }

    // 2. Fetch Homepage
    const homeHtml = await fetchHtmlWithTimeout(url, 4500);
    const pagesScanned: string[] = [];
    const htmlPages: Array<{ pageUrl: string; html: string }> = [];

    if (homeHtml) {
      pagesScanned.push(url);
      htmlPages.push({ pageUrl: url, html: homeHtml });
    }

    // Extract title & meta description from homepage
    let companyName: string | null = null;
    let description: string | null = null;
    if (homeHtml) {
      const titleMatch = homeHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      if (titleMatch?.[1]) {
        const cleanTitle = titleMatch[1].replace(/\s+/g, " ").trim().split(/[|\-–—:]/)[0]?.trim();
        if (cleanTitle && cleanTitle.length >= 2 && cleanTitle.length <= 70) {
          companyName = cleanTitle;
        }
      }
      const descMatch =
        homeHtml.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
        homeHtml.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
      if (descMatch?.[1]) {
        description = descMatch[1].replace(/\s+/g, " ").trim().slice(0, 220);
      }
    }

    // 3. Discover & scan up to 2 likely contact/about subpages in parallel
    const candidateSubpaths = new Set<string>();
    if (homeHtml) {
      const hrefRegex = /href=["']([^"'#]+)["']/gi;
      let m: RegExpExecArray | null;
      while ((m = hrefRegex.exec(homeHtml)) !== null) {
        const href = m[1].trim();
        if (/(contact|about|reach|support|team)/i.test(href) && !href.startsWith("mailto:") && !href.startsWith("tel:")) {
          try {
            const resolved = new URL(href, url);
            if (resolved.hostname.replace(/^www\./i, "").toLowerCase() === domain && resolved.pathname !== "/") {
              candidateSubpaths.add(resolved.toString());
            }
          } catch {
            // Skip invalid URLs
          }
        }
        if (candidateSubpaths.size >= 3) break;
      }
    }
    if (candidateSubpaths.size === 0) {
      candidateSubpaths.add(`${url}/contact`);
      candidateSubpaths.add(`${url}/contact-us`);
    }

    const subpages = Array.from(candidateSubpaths).slice(0, 2);
    const subResults = await Promise.all(
      subpages.map(async (subUrl) => ({
        pageUrl: subUrl,
        html: await fetchHtmlWithTimeout(subUrl, 3800),
      }))
    );

    for (const sub of subResults) {
      if (sub.html) {
        pagesScanned.push(sub.pageUrl);
        htmlPages.push({ pageUrl: sub.pageUrl, html: sub.html });
      }
    }

    // 4. Extract emails, phones, and social URLs across fetched HTML
    const emailSourceMap = new Map<string, string>(); // normalizedEmail -> pageUrl
    const phoneSet = new Map<string, { raw: string; e164: string | null; country: string | null }>();
    const socials = {
      facebook: null as string | null,
      instagram: null as string | null,
      linkedin: null as string | null,
    };

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const mailtoRegex = /href=["']mailto:([^"'>\s]+)["']/gi;
    const telRegex = /href=["']tel:([^"'>]+)["']/gi;

    for (const page of htmlPages) {
      const { html, pageUrl } = page;

      let mm: RegExpExecArray | null;
      while ((mm = mailtoRegex.exec(html)) !== null) {
        const candidate = cleanEmailCandidate(mm[1]);
        if (candidate && !emailSourceMap.has(candidate)) {
          emailSourceMap.set(candidate, pageUrl);
        }
      }

      const textMatches = html.match(emailRegex) || [];
      for (const rawEmail of textMatches) {
        const candidate = cleanEmailCandidate(rawEmail);
        if (candidate && !emailSourceMap.has(candidate)) {
          emailSourceMap.set(candidate, pageUrl);
        }
      }

      let tm: RegExpExecArray | null;
      while ((tm = telRegex.exec(html)) !== null) {
        const rawPhone = decodeURIComponent(tm[1]).trim();
        if (rawPhone.length >= 7 && rawPhone.length <= 24) {
          const norm = parseAndNormalizePhoneNumber(rawPhone);
          const key = norm.e164 || rawPhone;
          if (!phoneSet.has(key)) {
            phoneSet.set(key, {
              raw: rawPhone,
              e164: norm.isValid ? norm.e164 : null,
              country: norm.isValid ? norm.country : null,
            });
          }
        }
      }

      if (!socials.facebook) {
        const fb = html.match(/https?:\/\/(?:www\.)?facebook\.com\/[a-zA-Z0-9._-]+/i);
        if (fb && !fb[0].includes("/sharer")) socials.facebook = fb[0];
      }
      if (!socials.instagram) {
        const ig = html.match(/https?:\/\/(?:www\.)?instagram\.com\/[a-zA-Z0-9._-]+/i);
        if (ig) socials.instagram = ig[0];
      }
      if (!socials.linkedin) {
        const li = html.match(/https?:\/\/(?:www\.)?linkedin\.com\/(?:company|in)\/[a-zA-Z0-9._-]+/i);
        if (li) socials.linkedin = li[0];
      }
    }

    const foundEmails = Array.from(emailSourceMap.entries()).slice(0, 20);
    const normalizedEmails = foundEmails.map(([e]) => e);

    // 5. Cross-check existing contacts, suppression list, and prior verification results
    const [existingContacts, suppressedEntries, recentVerifications] = await Promise.all([
      normalizedEmails.length > 0
        ? prisma.contact.findMany({
            where: {
              workspaceId: options.workspaceId,
              isArchived: false,
              normalizedEmail: { in: normalizedEmails },
            },
            select: { id: true, normalizedEmail: true, verificationStatus: true },
          })
        : Promise.resolve([]),
      normalizedEmails.length > 0
        ? prisma.suppressionEntry.findMany({
            where: {
              workspaceId: options.workspaceId,
              normalizedEmail: { in: normalizedEmails },
            },
            select: { normalizedEmail: true },
          })
        : Promise.resolve([]),
      normalizedEmails.length > 0
        ? prisma.verificationResult.findMany({
            where: {
              workspaceId: options.workspaceId,
              normalizedEmail: { in: normalizedEmails },
            },
            orderBy: { createdAt: "desc" },
            select: { normalizedEmail: true, status: true },
          })
        : Promise.resolve([]),
    ]);

    const contactMap = new Map(existingContacts.map((c) => [c.normalizedEmail, c]));
    const suppressedSet = new Set(suppressedEntries.map((s) => s.normalizedEmail));
    const verifiedMap = new Map<string, string>();
    for (const r of recentVerifications) {
      if (!verifiedMap.has(r.normalizedEmail)) verifiedMap.set(r.normalizedEmail, r.status);
    }

    const emails: ScannedEmailItem[] = foundEmails.map(([email, sourcePage]) => {
      const existing = contactMap.get(email);
      return {
        email,
        normalizedEmail: email,
        sourcePage,
        alreadyInContacts: Boolean(existing),
        existingContactId: existing?.id || null,
        suppressed: suppressedSet.has(email),
        existingVerificationStatus: existing?.verificationStatus || verifiedMap.get(email) || null,
      };
    });

    return {
      domain,
      url,
      mxValid,
      mxPrimary,
      companyName: companyName || domain,
      description,
      emails,
      phones: Array.from(phoneSet.values()).slice(0, 6),
      socials,
      pagesScanned,
    };
  }
}

export const leadFinderService = new LeadFinderService();
