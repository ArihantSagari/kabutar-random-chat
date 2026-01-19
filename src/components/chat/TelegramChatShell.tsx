"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

import { API_BASE_URL } from "@/lib/config";
import { kabutarApi } from "@/lib/kabutarApi";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";

import {
  Menu,
  Search,
  Settings,
  LogOut,
  Plus,
  ArrowLeft,
  Send,
  Smile,
  RefreshCcw,
  UserPlus,
  ChevronDown,
  Check,
  CheckCheck,
  X,
  ShieldBan,
  Users,
  Flame,
  Trophy,
  Tag,
  PlusCircle,
} from "lucide-react";

/* ----------------------------- TYPES ----------------------------- */

type MatchFoundResponse = {
  roomId: string;
  peerUsername: string;
};

type TypingEvent = {
  roomId: string;
  username: string;
  typing: boolean;
};

type SystemEvent = {
  roomId: string;
  type: string;
  message: string;
  at: string;
};

type ChatMessageResponse = {
  roomId: string;
  sender: string;
  text: string;
  sentAt: string;
  messageId: string;
  clientMessageId?: string;
};

type MessageStatusEvent = {
  roomId: string;
  messageId: string;
  status: "DELIVERED" | "SEEN";
  byUser: string;
  at: string;
};

type FriendMessage = {
  id: string;
  fromUser: string;
  toUser: string;
  text: string;
  sentAt: string;
};

type FriendChat = {
  id: string; // friend username
  username: string;
  lastMessage?: string;
  lastAt?: string;
};

type TabKey = "all" | "unseen" | "community";
type MsgStatus = "sent" | "delivered" | "seen";

type FriendCardStatus = "incoming" | "sent" | "accepted" | "rejected";

type UiTextMessage = {
  kind: "text";
  id: string;
  roomId?: string;
  sender: string;
  text: string;
  sentAt: string;

  // random chat only
  clientMessageId?: string;
  messageId?: string;
  status?: MsgStatus;
};

type UiFriendCardMessage = {
  kind: "friend_card";
  id: string;
  roomId: string;
  fromUser: string;
  sentAt: string;
  cardStatus: FriendCardStatus;
};

type UiMessage = UiTextMessage | UiFriendCardMessage;

type ChatMode = "none" | "random" | "friend";

/* ----------------------------- UI HELPERS ----------------------------- */

function Avatar({ label }: { label: string }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-muted/30 text-sm font-semibold">
      {label}
    </div>
  );
}

function firstChar(name: string) {
  const s = (name || "").trim();
  if (!s) return "?";
  return s.charAt(0).toUpperCase();
}

function formatTime(iso?: string) {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function SegmentedTabs({
  value,
  onChange,
}: {
  value: TabKey;
  onChange: (v: TabKey) => void;
}) {
  const base = "h-9 flex-1 rounded-2xl text-sm font-medium transition";
  const active = "bg-background shadow-sm border";
  const idle = "text-muted-foreground hover:text-foreground";

  return (
    <div className="flex w-full items-center gap-2 rounded-2xl border bg-muted/40 p-1">
      <button
        type="button"
        className={`${base} ${value === "all" ? active : idle}`}
        onClick={() => onChange("all")}
      >
        All
      </button>
      <button
        type="button"
        className={`${base} ${value === "unseen" ? active : idle}`}
        onClick={() => onChange("unseen")}
      >
        Unseen
      </button>
      <button
        type="button"
        className={`${base} ${value === "community" ? active : idle}`}
        onClick={() => onChange("community")}
      >
        Community
      </button>
    </div>
  );
}

/** Emoji list (no external lib) */
const EMOJIS = [
  "😀",
  "😁",
  "😂",
  "🤣",
  "😃",
  "😄",
  "😅",
  "😆",
  "😉",
  "😊",
  "😍",
  "😘",
  "🙂",
  "🤗",
  "🤩",
  "🤔",
  "😐",
  "🙄",
  "😏",
  "😣",
  "😥",
  "😮",
  "😴",
  "😛",
  "😜",
  "🤤",
  "😒",
  "😓",
  "😔",
  "🙃",
  "😢",
  "😭",
  "😡",
  "🤬",
  "😷",
  "🤒",
  "🤕",
  "🤢",
  "🤮",
  "🥳",
  "🥺",
  "🤝",
  "👍",
  "👎",
  "🙏",
  "🔥",
  "💯",
  "❤️",
  "💛",
  "💚",
  "💙",
  "💜",
  "🖤",
  "🤍",
  "💔",
  "🎉",
  "✨",
  "⭐",
  "🌈",
  "⚡",
  "🍕",
  "🍔",
  "☕",
  "🎂",
  "🎁",
  "🎮",
  "🎧",
  "📌",
  "📍",
  "📞",
  "📷",
  "💻",
  "⌚",
  "🧠",
  "👀",
  "👋",
  "🫶",
  "😎",
  "🤓",
  "🧑‍💻",
  "🚀",
];

function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const [search, setSearch] = useState("");
  const list = useMemo(() => {
    const q = search.trim();
    if (!q) return EMOJIS;
    return EMOJIS.filter((e) => e.includes(q));
  }, [search]);

  return (
    <div className="w-full rounded-2xl border bg-background shadow-sm">
      <div className="p-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search emoji"
          className="h-10 rounded-2xl"
        />
      </div>

      <div className="max-h-56 overflow-y-auto p-2">
        <div className="grid grid-cols-9 gap-2 sm:grid-cols-10 md:grid-cols-12">
          {list.map((em) => (
            <button
              key={em}
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-xl border hover:bg-muted"
              onClick={() => onPick(em)}
            >
              <span className="text-lg">{em}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Topics */
const DEFAULT_TOPICS = [
  "Movies",
  "Music",
  "Cricket",
  "Football",
  "Gaming",
  "Anime",
  "Tech",
  "Startups",
  "Coding",
  "Java",
  "Spring Boot",
  "Next.js",
  "AI",
  "Space",
  "Fitness",
  "Gym",
  "Diet",
  "Travel",
  "Food",
  "Photography",
  "Books",
  "Poetry",
  "Relationships",
  "College",
  "Jobs",
  "Interview Prep",
  "Memes",
  "Finance",
  "Stock Market",
  "Crypto",
  "Business",
  "Design",
  "UI/UX",
  "Art",
  "Drawing",
  "Cars",
  "Bikes",
  "Science",
  "History",
  "Politics",
  "Psychology",
  "Meditation",
  "Spirituality",
  "Pets",
  "Nature",
  "Fashion",
  "Shopping",
  "Languages",
  "K-pop",
];

/* ----------------------------- MAIN ----------------------------- */

export default function TelegramChatShell() {
  const router = useRouter();

  const username = useMemo(() => {
    return (localStorage.getItem("kabutar_username") || "user")
      .trim()
      .toLowerCase();
  }, []);

  const [drawerOpen, setDrawerOpen] = useState(false);

  // Preferences
  const [topics, setTopics] = useState<string[]>(DEFAULT_TOPICS);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [customTopic, setCustomTopic] = useState("");

  // Stats
  const [friendsCount, setFriendsCount] = useState(0);
  const [blockedCount, setBlockedCount] = useState(0);

  // Sidebar
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<TabKey>("all");

  // Chat states
  const [chatMode, setChatMode] = useState<ChatMode>("none");

  // Random chat
  const [isConnecting, setIsConnecting] = useState(false);
  const [match, setMatch] = useState<MatchFoundResponse | null>(null);

  // Friend chat
  const [activeFriendUsername, setActiveFriendUsername] = useState<string | null>(
    null
  );

  // Friend request UI (random chat only)
  const [friendRequestSent, setFriendRequestSent] = useState(false);
  const [incomingFriendRequestFrom, setIncomingFriendRequestFrom] = useState<
    string | null
  >(null);

  // Lists
  const [friends, setFriends] = useState<FriendChat[]>([]);
  const [activeFriendId, setActiveFriendId] = useState<string | null>(null);

  // Messages
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [composer, setComposer] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);

  // Typing (random chat)
  const [peerTyping, setPeerTyping] = useState(false);
  const typingTimeoutRef = useRef<any>(null);

  // WS refs
  const stompRef = useRef<Client | null>(null);
  const roomSubRef = useRef<any>(null);
  const statusSubRef = useRef<any>(null);

  // Scroll refs
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const [showScrollDown, setShowScrollDown] = useState(false);

  // Delivery/Seen
  const seenMessageIdsRef = useRef<Set<string>>(new Set());
  const deliveredMessageIdsRef = useRef<Set<string>>(new Set());

  // Add Friend unlock logic (random chat only)
  const [iSentAtLeastOne, setISentAtLeastOne] = useState(false);
  const [peerSentAtLeastOne, setPeerSentAtLeastOne] = useState(false);

  const headerTitle = useMemo(() => {
    if (chatMode === "friend" && activeFriendUsername) return activeFriendUsername;
    if (chatMode === "random" && match) return "Stranger";
    return "Kabutar";
  }, [chatMode, match, activeFriendUsername]);

  const headerSubtitle = useMemo(() => {
    if (chatMode === "friend") return "Chat anytime";
    if (chatMode === "random") return peerTyping ? "Typing…" : "Online";
    return "Start a chat to connect";
  }, [chatMode, peerTyping]);

  const canAddFriend = useMemo(() => {
    if (chatMode !== "random") return false;
    if (!match) return false;
    if (friendRequestSent) return false;
    return iSentAtLeastOne && peerSentAtLeastOne;
  }, [chatMode, match, friendRequestSent, iSentAtLeastOne, peerSentAtLeastOne]);

  /* ----------------------------- DATA LOADERS ----------------------------- */

  async function refreshSidebarData() {
    try {
      const me = await kabutarApi.me();
      setFriendsCount(me.friendsCount || 0);
      setBlockedCount(me.blockedCount || 0);
    } catch {}

    try {
      const list = await kabutarApi.friends();
      const mapped: FriendChat[] = (list || []).map((f) => ({
        id: f.username,
        username: f.username,
        lastMessage: "",
        lastAt: f.since || "",
      }));

      // Keep existing previews if already present
      setFriends((prev) => {
        const mapPrev = new Map(prev.map((x) => [x.id, x]));
        return mapped.map((m) => {
          const old = mapPrev.get(m.id);
          return {
            ...m,
            lastMessage: old?.lastMessage || m.lastMessage,
            lastAt: old?.lastAt || m.lastAt,
          };
        });
      });

      setFriendsCount(mapped.length);
    } catch {}

    try {
      const pref = await kabutarApi.preferences();
      setTopics(
        pref.availableTopics?.length ? pref.availableTopics : DEFAULT_TOPICS
      );
      setSelectedTopics(pref.selectedTopics || []);
    } catch {
      setTopics(DEFAULT_TOPICS);
    }
  }

  useEffect(() => {
    refreshSidebarData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ----------------------------- UTILS ----------------------------- */

  function clearAllCookiesClientSide() {
    document.cookie.split(";").forEach((c) => {
      const eqPos = c.indexOf("=");
      const name = eqPos > -1 ? c.substring(0, eqPos).trim() : c.trim();
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    });
  }

  async function logout() {
    try {
      await kabutarApi.logout();
    } catch {}

    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {}

    try {
      clearAllCookiesClientSide();
    } catch {}

    router.replace("/login");
  }

  function resetChatState() {
    setMessages([]);
    setComposer("");
    setEmojiOpen(false);

    setPeerTyping(false);
    setFriendRequestSent(false);
    setIncomingFriendRequestFrom(null);

    seenMessageIdsRef.current.clear();
    deliveredMessageIdsRef.current.clear();

    setISentAtLeastOne(false);
    setPeerSentAtLeastOne(false);
  }

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, peerTyping]);

  useEffect(() => {
    const el = messagesScrollRef.current;
    if (!el) return;

    const onScroll = () => {
      const distanceFromBottom = el.scrollHeight - (el.scrollTop + el.clientHeight);
      setShowScrollDown(distanceFromBottom > 250);

      if (distanceFromBottom < 80) {
        emitSeenForLatestPeerMessage();
      }
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => el.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match?.roomId, messages.length]);

  /* ----------------------------- RANDOM CHAT ACTIONS ----------------------------- */

  function startRandomChat() {
    const client = stompRef.current;
    if (!client || !client.connected) return;

    setIsConnecting(true);
    setMatch(null);
    setActiveFriendId(null);
    setActiveFriendUsername(null);

    setChatMode("random");
    resetChatState();

    client.publish({
      destination: "/app/chat.start",
      body: JSON.stringify({ username, topics: selectedTopics }),
    });
  }

  function nextRandomChat() {
    const client = stompRef.current;

    if (client && client.connected && match?.roomId) {
      client.publish({
        destination: "/app/chat.disconnect",
        body: JSON.stringify({ roomId: match.roomId }),
      });
    }

    try {
      if (roomSubRef.current) roomSubRef.current.unsubscribe();
      if (statusSubRef.current) statusSubRef.current.unsubscribe();
    } catch {}

    roomSubRef.current = null;
    statusSubRef.current = null;

    setMatch(null);
    resetChatState();

    setTimeout(() => {
      startRandomChat();
    }, 80);
  }

  function sendRandomMessage() {
    const client = stompRef.current;
    if (!client || !client.connected) return;
    if (!match) return;

    const text = composer.trim();
    if (!text) return;

    const clientMessageId = crypto.randomUUID();
    const now = new Date().toISOString();

    setMessages((prev) => [
      ...prev,
      {
        kind: "text",
        id: clientMessageId,
        roomId: match.roomId,
        sender: username,
        text,
        sentAt: now,
        clientMessageId,
        status: "sent",
      },
    ]);

    setISentAtLeastOne(true);

    client.publish({
      destination: "/app/chat.send",
      body: JSON.stringify({
        roomId: match.roomId,
        text,
        clientMessageId,
      }),
    });

    setComposer("");
    setEmojiOpen(false);

    client.publish({
      destination: "/app/chat.stopTyping",
      body: JSON.stringify({ roomId: match.roomId }),
    });
  }

  function emitTyping() {
    const client = stompRef.current;
    if (!client || !client.connected) return;
    if (!match) return;

    client.publish({
      destination: "/app/chat.typing",
      body: JSON.stringify({ roomId: match.roomId }),
    });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      client.publish({
        destination: "/app/chat.stopTyping",
        body: JSON.stringify({ roomId: match.roomId }),
      });
    }, 900);
  }

  function emitDelivered(messageId: string) {
    const client = stompRef.current;
    if (!client || !client.connected) return;
    if (!match?.roomId) return;

    if (deliveredMessageIdsRef.current.has(messageId)) return;
    deliveredMessageIdsRef.current.add(messageId);

    client.publish({
      destination: "/app/chat.deliveryAck",
      body: JSON.stringify({ roomId: match.roomId, messageId }),
    });
  }

  function emitSeen(messageId: string) {
    const client = stompRef.current;
    if (!client || !client.connected) return;
    if (!match?.roomId) return;

    if (seenMessageIdsRef.current.has(messageId)) return;
    seenMessageIdsRef.current.add(messageId);

    client.publish({
      destination: "/app/chat.seenAck",
      body: JSON.stringify({ roomId: match.roomId, messageId }),
    });
  }

  function emitSeenForLatestPeerMessage() {
    if (chatMode !== "random") return;
    if (!match?.roomId) return;

    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.kind !== "text") continue;
      if (m.sender !== username && m.sender !== "__system__" && m.messageId) {
        emitSeen(m.messageId);
        break;
      }
    }
  }

  /* ----------------------------- FRIEND REQUEST (RANDOM CHAT) ----------------------------- */

  function sendFriendRequest() {
    const client = stompRef.current;
    if (!client || !client.connected) return;
    if (!match) return;
    if (!canAddFriend) return;

    client.publish({
      destination: "/app/chat.friend.request",
      body: JSON.stringify({ roomId: match.roomId }),
    });

    setFriendRequestSent(true);

    // show a local card in sender UI (sent)
    setMessages((prev) => [
      ...prev,
      {
        kind: "friend_card",
        id: `fr-sent-${Date.now()}`,
        roomId: match.roomId,
        fromUser: username,
        sentAt: new Date().toISOString(),
        cardStatus: "sent",
      },
    ]);
  }

  function acceptFriendRequest() {
    const client = stompRef.current;
    if (!client || !client.connected) return;
    if (!match) return;
    if (!incomingFriendRequestFrom) return;

    client.publish({
      destination: "/app/chat.friend.accept",
      body: JSON.stringify({ roomId: match.roomId }),
    });

    // update card in UI
    setMessages((prev) =>
      prev.map((m) => {
        if (m.kind !== "friend_card") return m;
        if (m.roomId !== match.roomId) return m;
        if (m.cardStatus !== "incoming") return m;
        return { ...m, cardStatus: "accepted" };
      })
    );

    setIncomingFriendRequestFrom(null);
    setFriendRequestSent(false);

    setTimeout(() => refreshSidebarData(), 400);
  }

  function rejectFriendRequest() {
    const client = stompRef.current;
    if (!client || !client.connected) return;
    if (!match) return;
    if (!incomingFriendRequestFrom) return;

    client.publish({
      destination: "/app/chat.friend.reject",
      body: JSON.stringify({ roomId: match.roomId }),
    });

    setMessages((prev) =>
      prev.map((m) => {
        if (m.kind !== "friend_card") return m;
        if (m.roomId !== match.roomId) return m;
        if (m.cardStatus !== "incoming") return m;
        return { ...m, cardStatus: "rejected" };
      })
    );

    setIncomingFriendRequestFrom(null);
  }

  /* ----------------------------- FRIEND CHAT (PERMANENT) ----------------------------- */

  async function openFriendChat(friendUsername: string) {
    const friend = friendUsername.trim().toLowerCase();
    if (!friend) return;

    setDrawerOpen(false);

    setChatMode("friend");
    setActiveFriendUsername(friend);
    setActiveFriendId(friend);
    resetChatState();

    // Load history from DB (REST)
    try {
      // You must have kabutarApi.friendMessages implemented
      const history = await (kabutarApi as any).friendMessages(friend, 50);
      const mapped: UiMessage[] = (history || [])
        .slice()
        .reverse()
        .map((m: FriendMessage) => ({
          kind: "text",
          id: m.id,
          sender: m.fromUser,
          text: m.text,
          sentAt: m.sentAt,
        }));

      setMessages(mapped);
      setTimeout(() => scrollToBottom(), 120);
    } catch {
      setMessages([]);
    }
  }

  function sendFriendMessage() {
    const client = stompRef.current;
    if (!client || !client.connected) return;
    if (!activeFriendUsername) return;

    const text = composer.trim();
    if (!text) return;

    // optimistic UI
    const tempId = `tmp-${crypto.randomUUID()}`;
    const now = new Date().toISOString();

    setMessages((prev) => [
      ...prev,
      {
        kind: "text",
        id: tempId,
        sender: username,
        text,
        sentAt: now,
        status: "sent",
      },
    ]);

    // update sidebar preview instantly
    setFriends((prev) =>
      prev
        .map((f) =>
          f.username === activeFriendUsername
            ? { ...f, lastMessage: text, lastAt: now }
            : f
        )
        .sort((a, b) => {
          const ta = new Date(a.lastAt || 0).getTime();
          const tb = new Date(b.lastAt || 0).getTime();
          return tb - ta;
        })
    );

    client.publish({
      destination: "/app/friend.send",
      body: JSON.stringify({
        toUser: activeFriendUsername,
        text,
      }),
    });

    setComposer("");
    setEmojiOpen(false);
  }

  /* ----------------------------- CONNECT WS ONCE ----------------------------- */

  useEffect(() => {
    const sock = new SockJS(
      `${API_BASE_URL}/ws?username=${encodeURIComponent(username)}`
    );

    const client = new Client({
      webSocketFactory: () => sock as any,
      reconnectDelay: 3000,
      debug: () => {},
    });

    client.onConnect = () => {
      // RANDOM MATCH FOUND
      client.subscribe("/user/queue/match", (message) => {
        const data = JSON.parse(message.body) as MatchFoundResponse;

        setMatch(data);
        setIsConnecting(false);
        setChatMode("random");
        resetChatState();

        try {
          if (roomSubRef.current) roomSubRef.current.unsubscribe();
          if (statusSubRef.current) statusSubRef.current.unsubscribe();
        } catch {}

        // RANDOM ROOM SUBSCRIBE
        roomSubRef.current = client.subscribe(`/topic/room/${data.roomId}`, (msg) => {
          const payload = JSON.parse(msg.body);

          // typing
          if (payload?.typing !== undefined && payload?.username) {
            const t = payload as TypingEvent;
            if (t.username !== username) setPeerTyping(Boolean(t.typing));
            return;
          }

          // system
          if (payload?.type && payload?.message) {
            const s = payload as SystemEvent;

            if (s.type === "DISCONNECTED") {
              setPeerTyping(false);
            }

            setMessages((prev) => [
              ...prev,
              {
                kind: "text",
                id: `sys-${s.at}-${Math.random().toString(16).slice(2)}`,
                sender: "__system__",
                text: s.message,
                sentAt: s.at,
              },
            ]);

            return;
          }

          // chat message
          if (payload?.messageId && payload?.sender && payload?.text) {
            const m = payload as ChatMessageResponse;
            const isMine = m.sender === username;

            if (!isMine) setPeerSentAtLeastOne(true);

            setMessages((prev) => {
              // replace optimistic
              if (m.clientMessageId) {
                const idx = prev.findIndex(
                  (x) => x.kind === "text" && x.clientMessageId === m.clientMessageId
                );
                if (idx !== -1) {
                  const next = [...prev];
                  const old = next[idx] as UiTextMessage;
                  next[idx] = {
                    ...old,
                    messageId: m.messageId,
                    sentAt: m.sentAt,
                    status: "sent",
                  };
                  return next;
                }
              }

              const existsById = prev.some(
                (x) => x.kind === "text" && x.messageId === m.messageId
              );
              if (existsById) return prev;

              return [
                ...prev,
                {
                  kind: "text",
                  id: m.messageId,
                  roomId: m.roomId,
                  sender: m.sender,
                  text: m.text,
                  sentAt: m.sentAt,
                  messageId: m.messageId,
                  clientMessageId: m.clientMessageId,
                  status: isMine ? "sent" : undefined,
                },
              ];
            });

            if (!isMine) {
              emitDelivered(m.messageId);
              setTimeout(() => emitSeenForLatestPeerMessage(), 150);
            }
          }
        });

        // RANDOM STATUS SUBSCRIBE
        statusSubRef.current = client.subscribe(
          `/topic/room/${data.roomId}/status`,
          (msg) => {
            const st = JSON.parse(msg.body) as MessageStatusEvent;

            if (st.byUser === username) return;

            setMessages((prev) =>
              prev.map((m) => {
                if (m.kind !== "text") return m;
                if (!m.messageId) return m;
                if (m.messageId !== st.messageId) return m;
                if (m.sender !== username) return m;

                if (st.status === "DELIVERED") return { ...m, status: "delivered" };
                if (st.status === "SEEN") return { ...m, status: "seen" };
                return m;
              })
            );
          }
        );
      });

      // FRIEND REQUEST EVENT (receiver)
      client.subscribe("/user/queue/friend", (message) => {
        const evt = JSON.parse(message.body) as {
          roomId: string;
          fromUser: string;
          status: string;
          at: string;
        };

        if (!evt?.roomId) return;

        // receiver card
        if (evt.status === "REQUESTED") {
          setIncomingFriendRequestFrom(evt.fromUser);

          setMessages((prev) => [
            ...prev,
            {
              kind: "friend_card",
              id: `fr-in-${Date.now()}`,
              roomId: evt.roomId,
              fromUser: evt.fromUser,
              sentAt: evt.at || new Date().toISOString(),
              cardStatus: "incoming",
            },
          ]);
          return;
        }

        // sender sent ack
        if (evt.status === "REQUESTED_SENT") {
          setFriendRequestSent(true);
          return;
        }

        // accepted
        if (evt.status === "ACCEPTED") {
          setFriendRequestSent(false);
          setIncomingFriendRequestFrom(null);
          setTimeout(() => refreshSidebarData(), 400);

          setMessages((prev) =>
            prev.map((m) => {
              if (m.kind !== "friend_card") return m;
              if (m.roomId !== evt.roomId) return m;
              if (m.cardStatus === "accepted") return m;
              if (m.cardStatus === "rejected") return m;
              return { ...m, cardStatus: "accepted" };
            })
          );
          return;
        }

        // rejected
        if (evt.status === "REJECTED") {
          setFriendRequestSent(false);
          setIncomingFriendRequestFrom(null);

          setMessages((prev) =>
            prev.map((m) => {
              if (m.kind !== "friend_card") return m;
              if (m.roomId !== evt.roomId) return m;
              return { ...m, cardStatus: "rejected" };
            })
          );
        }
      });

      // FRIEND MESSAGE realtime (permanent chat)
      client.subscribe("/user/queue/friend-message", (message) => {
        const m = JSON.parse(message.body) as FriendMessage;
        if (!m?.id || !m?.text) return;

        const peer =
          m.fromUser === username ? m.toUser : m.fromUser;

        // Update sidebar preview
        setFriends((prev) => {
          const updated = prev.map((f) =>
            f.username === peer
              ? { ...f, lastMessage: m.text, lastAt: m.sentAt }
              : f
          );
          return updated.sort((a, b) => {
            const ta = new Date(a.lastAt || 0).getTime();
            const tb = new Date(b.lastAt || 0).getTime();
            return tb - ta;
          });
        });

        // If currently opened chat with that friend → append message
        setMessages((prev) => {
          // show only if we are in that friend chat OR we are sender (still safe)
          if (chatMode === "friend" && activeFriendUsername) {
            if (activeFriendUsername !== peer) {
              return prev; // not active friend chat
            }
          }

          // prevent duplicates
          const exists = prev.some((x) => x.kind === "text" && x.id === m.id);
          if (exists) return prev;

          return [
            ...prev,
            {
              kind: "text",
              id: m.id,
              sender: m.fromUser,
              text: m.text,
              sentAt: m.sentAt,
            },
          ];
        });
      });
    };

    client.activate();
    stompRef.current = client;

    return () => {
      try {
        if (roomSubRef.current) roomSubRef.current.unsubscribe();
        if (statusSubRef.current) statusSubRef.current.unsubscribe();
      } catch {}
      client.deactivate();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  /* ----------------------------- PREFERENCES ----------------------------- */

  function toggleTopic(t: string) {
    setSelectedTopics((prev) => {
      if (prev.includes(t)) return prev.filter((x) => x !== t);
      return [...prev, t].slice(0, 10);
    });
  }

  async function addCustomTopic() {
    const t = customTopic.trim();
    if (!t) return;

    try {
      await kabutarApi.addCustomTopic(t);
      setCustomTopic("");
      await refreshSidebarData();
      return;
    } catch {
      setTopics((prev) => (prev.includes(t) ? prev : [t, ...prev]));
      setSelectedTopics((prev) =>
        prev.includes(t) ? prev : [t, ...prev].slice(0, 10)
      );
      setCustomTopic("");
    }
  }

  async function savePreferences() {
    try {
      await kabutarApi.savePreferences(selectedTopics);
    } catch {}
  }

  useEffect(() => {
    savePreferences();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTopics]);

  /* ----------------------------- FILTER FRIENDS ----------------------------- */

  const filteredFriends = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter((f) => f.username.toLowerCase().includes(q));
  }, [friends, query]);

  /* ----------------------------- CHAT SEND HANDLER ----------------------------- */

  function sendMessageUnified() {
    if (chatMode === "random") return sendRandomMessage();
    if (chatMode === "friend") return sendFriendMessage();
  }

  /* ----------------------------- UI ----------------------------- */

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-background">
      <Card className="h-full w-full rounded-none border-0 p-0 shadow-none">
        <div className="grid h-full grid-cols-1 md:grid-cols-[400px_1fr]">
          {/* SIDEBAR */}
          <aside
            className={[
              "flex h-full min-h-0 flex-col border-r bg-background",
              // hide sidebar in mobile when chat open
              chatMode !== "none" ? "hidden md:flex" : "flex",
              // drawer covers sidebar even on desktop
              drawerOpen ? "md:hidden" : "",
            ].join(" ")}
          >
            {/* Sidebar header */}
            <div className="shrink-0">
              <div className="flex h-16 items-center justify-between px-3 sm:px-4">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-2xl"
                    onClick={() => setDrawerOpen(true)}
                    aria-label="Open menu"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>

                  <div className="flex items-center gap-3">
                    <Avatar label={firstChar(username)} />
                    <div className="leading-tight">
                      <p className="text-sm font-semibold">{username}</p>
                      <p className="text-xs text-muted-foreground">
                        {friendsCount} friends
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="rounded-2xl">
                    <Settings className="h-5 w-5" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-2xl"
                    onClick={logout}
                    aria-label="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="px-3 sm:px-4 pt-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search"
                    className="h-11 rounded-2xl pl-9"
                  />
                </div>

                <div className="mt-3">
                  <SegmentedTabs value={tab} onChange={setTab} />
                </div>

                <Button
                  className="mt-4 h-11 w-full rounded-2xl"
                  onClick={startRandomChat}
                  disabled={isConnecting}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {isConnecting ? "Matching..." : "Start Random Chat"}
                </Button>
              </div>

              <Separator className="mt-4" />
            </div>

            {/* Friends list */}
            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
              {filteredFriends.length === 0 ? (
                <div className="mx-1 rounded-3xl border bg-muted/20 p-6 text-center">
                  <p className="text-sm font-semibold">No friends yet</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Add friends from random chat.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredFriends.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => openFriendChat(f.username)}
                      className={[
                        "w-full rounded-2xl border px-3 py-3 text-left transition",
                        activeFriendId === f.id
                          ? "bg-muted/40"
                          : "bg-background hover:bg-muted/20",
                      ].join(" ")}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar label={firstChar(f.username)} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold">
                              {f.username}
                            </p>
                            <p className="shrink-0 text-[11px] text-muted-foreground">
                              {formatTime(f.lastAt)}
                            </p>
                          </div>

                          <p className="truncate text-xs text-muted-foreground">
                            {f.lastMessage?.trim()
                              ? f.lastMessage
                              : "Tap to chat"}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* CHAT PANEL */}
          <section
            className={[
              "flex h-full min-h-0 flex-col bg-background",
              chatMode === "none" ? "hidden md:flex" : "flex",
            ].join(" ")}
          >
            {/* Empty state */}
            {chatMode === "none" ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="text-lg font-semibold">Kabutar</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Start random chat or open a friend.
                </p>
              </div>
            ) : (
              <>
                {/* HEADER */}
                <div className="shrink-0 border-b bg-background">
                  <div className="flex h-16 items-center justify-between px-3 sm:px-4">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-2xl md:hidden"
                        onClick={() => {
                          setChatMode("none");
                          setMatch(null);
                          setActiveFriendUsername(null);
                          setActiveFriendId(null);
                          resetChatState();
                        }}
                        aria-label="Back"
                      >
                        <ArrowLeft className="h-5 w-5" />
                      </Button>

                      <Avatar
                        label={
                          chatMode === "friend" && activeFriendUsername
                            ? firstChar(activeFriendUsername)
                            : chatMode === "random" && match
                            ? "?"
                            : "K"
                        }
                      />

                      <div className="min-w-0 leading-tight">
                        <p className="truncate text-sm font-semibold">
                          {headerTitle}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {headerSubtitle}
                        </p>

                        {chatMode === "random" && !friendRequestSent && (
                          <p className="text-[11px] text-muted-foreground">
                            {canAddFriend
                              ? "You can add friend now"
                              : "Send & receive 1 message to unlock Add Friend"}
                          </p>
                        )}

                        {chatMode === "random" && friendRequestSent && (
                          <p className="text-[11px] text-muted-foreground">
                            Request sent
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right actions */}
                    <div className="hidden sm:flex items-center gap-2">
                      {chatMode === "random" && (
                        <>
                          <Button
                            variant="outline"
                            className="h-10 rounded-2xl"
                            onClick={sendFriendRequest}
                            disabled={!canAddFriend}
                          >
                            <UserPlus className="mr-2 h-4 w-4" />
                            {friendRequestSent ? "Requested" : "Add Friend"}
                          </Button>

                          <Button
                            className="h-10 rounded-2xl px-4"
                            onClick={nextRandomChat}
                          >
                            <RefreshCcw className="mr-2 h-4 w-4" />
                            Next
                          </Button>
                        </>
                      )}
                    </div>

                    {/* Mobile actions */}
                    <div className="flex sm:hidden items-center gap-2">
                      {chatMode === "random" && (
                        <Button
                          variant="outline"
                          size="icon"
                          className="rounded-2xl"
                          onClick={nextRandomChat}
                          aria-label="Next"
                        >
                          <RefreshCcw className="h-5 w-5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* MESSAGES */}
                <div
                  ref={messagesScrollRef}
                  className="relative min-h-0 flex-1 overflow-y-auto bg-muted/20"
                >
                  <div className="space-y-3 p-3">
                    {messages.length === 0 ? (
                      <div className="rounded-3xl border bg-background p-6 text-center text-sm text-muted-foreground">
                        {chatMode === "friend"
                          ? "Say hi to your friend."
                          : "Connected. Say hi first."}
                      </div>
                    ) : (
                      messages.map((m) => {
                        // FRIEND REQUEST CARD
                        if (m.kind === "friend_card") {
                          const isIncoming = m.cardStatus === "incoming";
                          const isSent = m.cardStatus === "sent";
                          const isAccepted = m.cardStatus === "accepted";
                          const isRejected = m.cardStatus === "rejected";

                          return (
                            <div key={m.id} className="flex justify-center">
                              <div className="w-full max-w-[420px] rounded-3xl border bg-background p-3 shadow-sm">
                                <div className="flex items-center gap-3">
                                  <Avatar label={firstChar(m.fromUser)} />
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">
                                      {m.fromUser}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {isIncoming
                                        ? "sent you a friend request"
                                        : isSent
                                        ? "Friend request sent"
                                        : isAccepted
                                        ? "You are now friends"
                                        : "Request rejected"}
                                    </p>
                                  </div>

                                  <div className="text-[11px] text-muted-foreground">
                                    {formatTime(m.sentAt)}
                                  </div>
                                </div>

                                {isIncoming && (
                                  <div className="mt-3 flex gap-2">
                                    <Button
                                      variant="outline"
                                      className="h-10 flex-1 rounded-2xl"
                                      onClick={rejectFriendRequest}
                                    >
                                      Reject
                                    </Button>
                                    <Button
                                      className="h-10 flex-1 rounded-2xl"
                                      onClick={acceptFriendRequest}
                                    >
                                      Accept
                                    </Button>
                                  </div>
                                )}

                                {(isAccepted || isRejected || isSent) && (
                                  <div className="mt-3">
                                    <div
                                      className={[
                                        "rounded-2xl px-3 py-2 text-xs",
                                        isAccepted
                                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                          : isRejected
                                          ? "bg-red-50 text-red-700 border border-red-200"
                                          : "bg-muted text-muted-foreground border",
                                      ].join(" ")}
                                    >
                                      {isAccepted
                                        ? "Friend added successfully. Now you can chat anytime from sidebar."
                                        : isRejected
                                        ? "Request rejected."
                                        : "Waiting for response…"}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        }

                        // TEXT MESSAGE
                        const mine = m.sender === username;
                        const isSystem = m.sender === "__system__";

                        if (isSystem) {
                          return (
                            <div key={m.id} className="flex justify-center">
                              <div className="rounded-2xl border bg-background px-4 py-2 text-xs text-muted-foreground">
                                {m.text}
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={m.id}
                            className={mine ? "flex justify-end" : "flex justify-start"}
                          >
                            <div
                              className={[
                                "max-w-[82%] rounded-2xl px-4 py-2 text-sm leading-relaxed shadow-sm",
                                mine
                                  ? "bg-foreground text-background"
                                  : "bg-background border",
                              ].join(" ")}
                            >
                              <p className="whitespace-pre-wrap break-words">
                                {m.text}
                              </p>

                              <div
                                className={[
                                  "mt-1 flex items-center justify-end gap-1 text-[10px]",
                                  mine
                                    ? "text-background/70"
                                    : "text-muted-foreground",
                                ].join(" ")}
                              >
                                <span>{formatTime(m.sentAt)}</span>

                                {mine && chatMode === "random" && (
                                  <>
                                    {m.status === "sent" && (
                                      <Check className="ml-1 h-3.5 w-3.5 text-background/70" />
                                    )}

                                    {(m.status === "delivered" || m.status === "seen") && (
                                      <CheckCheck
                                        className={[
                                          "ml-1 h-3.5 w-3.5",
                                          m.status === "seen"
                                            ? "text-emerald-500"
                                            : "text-background/70",
                                        ].join(" ")}
                                      />
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {chatMode === "random" && peerTyping && (
                      <div className="flex justify-start">
                        <div className="rounded-2xl border bg-background px-4 py-2 text-xs text-muted-foreground">
                          Typing…
                        </div>
                      </div>
                    )}

                    <div ref={bottomRef} />
                  </div>

                  {showScrollDown && (
                    <div className="pointer-events-none absolute bottom-4 right-4">
                      <div className="pointer-events-auto">
                        <Button
                          variant="secondary"
                          size="icon"
                          className="h-11 w-11 rounded-full shadow-md"
                          onClick={() =>
                            bottomRef.current?.scrollIntoView({ behavior: "smooth" })
                          }
                          aria-label="Scroll to bottom"
                        >
                          <ChevronDown className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* COMPOSER */}
                <div className="shrink-0 border-t bg-background">
                  <div className="flex w-full items-end gap-2 p-3">
                    {/* MOBILE Add Friend button in input area */}
                    {chatMode === "random" && (
                      <div className="sm:hidden">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-11 w-11 rounded-2xl"
                          onClick={sendFriendRequest}
                          disabled={!canAddFriend}
                          aria-label="Add Friend"
                        >
                          <UserPlus className="h-5 w-5" />
                        </Button>
                      </div>
                    )}

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11 rounded-2xl"
                      onClick={() => setEmojiOpen((s) => !s)}
                      aria-label="Emoji"
                    >
                      <Smile className="h-5 w-5" />
                    </Button>

                    <div className="min-w-0 flex-1">
                      <Input
                        value={composer}
                        onChange={(e) => {
                          setComposer(e.target.value);
                          if (chatMode === "random") emitTyping();
                        }}
                        placeholder="Message..."
                        className="h-11 w-full rounded-2xl"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") sendMessageUnified();
                        }}
                      />

                      {emojiOpen && (
                        <div className="mt-2">
                          <EmojiPicker
                            onPick={(em) => setComposer((p) => p + em)}
                          />
                        </div>
                      )}
                    </div>

                    <Button
                      className="h-11 rounded-2xl px-5"
                      disabled={!composer.trim()}
                      onClick={sendMessageUnified}
                    >
                      <Send className="mr-2 h-4 w-4" />
                      Send
                    </Button>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </Card>

      {/* MENU DRAWER - covers sidebar fully */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[99999]">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />

          <div className="absolute left-0 top-0 h-full w-full max-w-[360px] bg-background shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <div className="flex items-center gap-3">
                <Avatar label={firstChar(username)} />
                <div>
                  <p className="text-sm font-semibold">{username}</p>
                  <p className="text-xs text-muted-foreground">Kabutar Menu</p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="rounded-2xl"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="h-[calc(100%-64px)] space-y-5 overflow-y-auto p-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border p-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Users className="h-4 w-4" />
                    Friends
                  </div>
                  <p className="mt-1 text-2xl font-bold">{friendsCount}</p>
                </div>

                <div className="rounded-2xl border p-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <ShieldBan className="h-4 w-4" />
                    Blocked
                  </div>
                  <p className="mt-1 text-2xl font-bold">{blockedCount}</p>
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Trophy className="h-4 w-4" />
                  Trend / Achievements
                </div>

                <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Flame className="h-4 w-4" /> Streak
                    </span>
                    <span className="font-semibold text-foreground">0 days</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Users className="h-4 w-4" /> Most Friends
                    </span>
                    <span className="font-semibold text-foreground">
                      {friendsCount}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border p-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Tag className="h-4 w-4" />
                  Preferences (Interests)
                </div>

                <p className="mt-2 text-xs text-muted-foreground">
                  Select topics to match similar people (max 10).
                </p>

                <div className="mt-3 flex gap-2">
                  <Input
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="Add your topic"
                    className="h-10 rounded-2xl"
                  />
                  <Button
                    className="h-10 rounded-2xl"
                    onClick={addCustomTopic}
                    disabled={!customTopic.trim()}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {topics.slice(0, 50).map((t) => {
                    const active = selectedTopics.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleTopic(t)}
                        className={[
                          "rounded-full border px-3 py-1 text-xs transition",
                          active
                            ? "bg-foreground text-background"
                            : "bg-background hover:bg-muted/30",
                        ].join(" ")}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 text-xs text-muted-foreground">
                  Selected:{" "}
                  <span className="font-semibold text-foreground">
                    {selectedTopics.length}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  variant="destructive"
                  className="h-11 w-full rounded-2xl"
                  onClick={logout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
