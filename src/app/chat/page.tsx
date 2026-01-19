import AuthGuard from "@/components/auth/AuthGuard";
import TelegramChatShell from "@/components/chat/TelegramChatShell";

export default function ChatPage() {
  return (
    <AuthGuard>
      <TelegramChatShell />
    </AuthGuard>
  );
}
