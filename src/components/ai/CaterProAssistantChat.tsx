"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, Sparkles, User, AlertCircle } from "lucide-react";
import { API_URL } from "@/lib/api-client";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

interface ChatApiResponse {
  success?: boolean;
  data?: { reply?: string };
  message?: string;
}

const SUGGESTIONS = [
  "Birthday party for 80 guests, budget 40,000 BDT",
  "How does booking & payment work?",
  "Suggest menu combinations for a wedding",
];

const WELCOME_MESSAGE =
  "Hi! I'm CaterPro Assistant, your AI Catering Guide. Tell me about your event — type, guest count, budget, or food preferences — and I'll recommend suitable packages from our live menu and explain how booking and payment work.";

let messageCounter = 0;
function nextId(): string {
  messageCounter += 1;
  return `msg-${Date.now()}-${messageCounter}`;
}

export function CaterProAssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: nextId(), role: "model", text: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, isLoading]);

  async function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = { id: nextId(), role: "user", text };
    const history = messages
      .filter((message, index) => !(index === 0 && message.role === "model"))
      .map((message) => ({ role: message.role, text: message.text }));

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      let payload: ChatApiResponse | null = null;
      try {
        payload = (await response.json()) as ChatApiResponse;
      } catch {
        payload = null;
      }

      if (!response.ok || payload?.success === false) {
        throw new Error(
          payload?.message || `The assistant could not respond (status ${response.status}).`
        );
      }

      const reply = payload?.data?.reply?.trim();
      if (!reply) {
        throw new Error("The assistant returned an empty response.");
      }

      setMessages((current) => [
        ...current,
        { id: nextId(), role: "model", text: reply },
      ]);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not reach CaterPro Assistant. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <section
      aria-label="CaterPro Assistant"
      className="flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card"
      style={{ backgroundColor: "#FAFAF9" }}
    >
      <header className="flex items-center gap-3 border-b border-line bg-[#1C1917] px-5 py-4 text-white sm:px-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#D97706] text-white shadow-[0_10px_22px_-10px_rgba(217,119,6,0.9)]">
          <MessageCircle className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-xl font-semibold tracking-tight text-white">
            CaterPro Assistant
          </h1>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-amber-300">
            AI Catering Guide
          </p>
        </div>
      </header>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
        className="h-[52vh] min-h-[320px] flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
        style={{ backgroundColor: "#FAFAF9" }}
      >
        {messages.map((message) => {
          const isUser = message.role === "user";
          return (
            <div
              key={message.id}
              className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser ? (
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[#1C1917] text-[#D97706]">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
              ) : null}
              <div
                className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  isUser
                    ? "rounded-tr-md bg-[#D97706] text-white"
                    : "rounded-tl-md border border-stone-200 bg-stone-100 text-[#1C1917]"
                }`}
              >
                {message.text}
              </div>
              {isUser ? (
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[#D97706]/15 text-[#D97706]">
                  <User className="size-4" aria-hidden="true" />
                </span>
              ) : null}
            </div>
          );
        })}

        {isLoading ? (
          <div className="flex items-start gap-2.5 justify-start">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[#1C1917] text-[#D97706]">
              <Sparkles className="size-4" aria-hidden="true" />
            </span>
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md border border-stone-200 bg-stone-100 px-4 py-3 text-sm text-stone-600">
              <span className="size-4 animate-spin rounded-full border-2 border-[#D97706]/30 border-t-[#D97706]" aria-hidden="true" />
              Thinking...
            </div>
          </div>
        ) : null}
      </div>

      <div className="border-t border-line bg-white px-4 py-4 sm:px-6">
        <div className="mb-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => void sendMessage(suggestion)}
              disabled={isLoading}
              className="rounded-full border border-[#D97706]/30 bg-[#D97706]/5 px-3 py-1.5 text-left text-xs font-medium text-[#1C1917] transition hover:border-[#D97706] hover:bg-[#D97706]/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>

        {error ? (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <label htmlFor="caterpro-assistant-input" className="sr-only">
            Message CaterPro Assistant
          </label>
          <textarea
            id="caterpro-assistant-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void sendMessage(input);
              }
            }}
            disabled={isLoading}
            rows={1}
            placeholder="Ask about packages, menus, budgets or payments..."
            className="min-h-[46px] flex-1 resize-none rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#D97706] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#D97706] px-4 text-sm font-semibold text-white transition hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
          >
            {isLoading ? (
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </section>
  );
}
