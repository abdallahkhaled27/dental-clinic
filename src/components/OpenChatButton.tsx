"use client";

import { OPEN_CHAT_EVENT } from "@/lib/chat-events";

export default function OpenChatButton({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
      className={className}
    >
      {label}
    </button>
  );
}
