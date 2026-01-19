export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

// ----------------------
// Types
// ----------------------
export type MeResponse = {
  username: string;
  friendsCount: number;
  blockedCount: number;
  streakDays: number;
  mostFriends: number;
};

export type FriendItem = {
  username: string;
  since?: string;
};

export type BlockItem = {
  username: string;
  blockedAt?: string;
};

export type PreferencesResponse = {
  availableTopics: string[];
  selectedTopics: string[];
};

export type OkResponse = {
  ok: boolean;
  message?: string;
};

export type FriendMessage = {
  id: string;
  fromUser: string;
  toUser: string;
  text: string;
  sentAt: string;
};

// ----------------------
// Helpers
// ----------------------
function getUsername() {
  return (
    (typeof window !== "undefined"
      ? localStorage.getItem("kabutar_username")
      : "") || ""
  );
}

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const username = getUsername();

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Username": username,
      ...(options?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return {} as T;
  }

  return res.json();
}

// ----------------------
// API
// ----------------------
export const kabutarApi = {
  // profile/stats
  me: () => api<MeResponse>("/api/me"),

  // friends + blocks
  friends: () => api<FriendItem[]>("/api/friends"),
  blocks: () => api<BlockItem[]>("/api/blocks"),

  // preferences
  preferences: () => api<PreferencesResponse>("/api/preferences/topics"),

  savePreferences: (selectedTopics: string[]) =>
    api<OkResponse>("/api/preferences/topics", {
      method: "PUT",
      body: JSON.stringify({ selectedTopics }),
    }),

  addCustomTopic: (topic: string) =>
    api<OkResponse>("/api/preferences/topics/custom", {
      method: "POST",
      body: JSON.stringify({ topic }),
    }),

  // permanent friend chat history (DB)
  friendMessages: (friendUsername: string, limit = 50) =>
    api<FriendMessage[]>(
      `/api/friends/${encodeURIComponent(friendUsername)}/messages?limit=${limit}`
    ),

  // logout
  logout: () =>
    api<OkResponse>("/api/logout", {
      method: "POST",
    }),
};
