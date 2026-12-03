import React, { useEffect, useRef, useState } from "react";
import { X, Send, RotateCcw, Loader2, ArrowUpRight } from "lucide-react";
import { streamCoachMessage } from "../lib/api";
import { ChatMessage, StudentProfile } from "../types/career";

interface CoachDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  progressSummary: string;
  history: ChatMessage[];
  setHistory: (
    updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])
  ) => void;
  initialPrompt?: string | null;
  clearInitialPrompt?: () => void;
}

const STARTER_PROMPTS = [
  "Which subjects or electives should I prioritize right now?",
  "What is the single best project I can build this month?",
  "How do I stand out for my first internship with no prior experience?",
  "Compare two realistic entry paths for my target career.",
];

export const CoachDrawer: React.FC<CoachDrawerProps> = ({
  isOpen,
  onClose,
  profile,
  progressSummary,
  history,
  setHistory,
  initialPrompt,
  clearInitialPrompt,
}) => {
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, isStreaming]);

  useEffect(() => {
    if (isOpen && initialPrompt) {
      void sendMessage(initialPrompt);
      clearInitialPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const assistantId = `msg-m-${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: "model",
      text: "",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const priorHistory = [...history];
    setHistory([...priorHistory, userMsg, placeholderMsg]);
    setInput("");
    setIsStreaming(true);

    try {
      await streamCoachMessage(
        {
          profile,
          targetCareer: profile.targetCareer,
          progressSummary,
          history: priorHistory,
          message: trimmed,
        },
        (partialText) => {
          setHistory((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: partialText } : m
            )
          );
        }
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not reach Career Coach.";
      setErrorMsg(message);
      setHistory((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      setIsStreaming(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
      <div
        className="w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="AI Career Coach"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              AI Career Coach
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {profile.stage} · {profile.targetCareer}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                disabled={isStreaming}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                title="Clear conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Close coach panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {history.length === 0 ? (
            <div className="space-y-5 pt-2">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                <p className="text-sm font-medium text-slate-900">
                  Hi {profile.name.split(" ")[0]}, I am tuned to your current profile.
                </p>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Ask anything about stream choices, college degrees, portfolio projects, skill order, or internship prep for {profile.targetCareer}.
                </p>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500 mb-2">
                  Suggested questions for {profile.stage}
                </div>
                <div className="space-y-2">
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="w-full text-left flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm text-slate-700 bg-white border border-slate-200 hover:border-blue-400 hover:text-slate-900 rounded-lg transition-colors"
                    >
                      <span>{q}</span>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            history.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-50 border border-slate-200 text-slate-800"
                  }`}
                >
                  {msg.text || (
                    <span className="inline-flex items-center gap-2 text-slate-500">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Thinking through your path...
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400 mt-1 px-1 tabular-nums">
                  {msg.role === "user" ? "You" : "Career Coach"} · {msg.timestamp}
                </span>
              </div>
            ))
          )}
          {errorMsg && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {errorMsg}
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 bg-white"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about streams, projects, or internships..."
              disabled={isStreaming}
              className="flex-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={isStreaming || !input.trim()}
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              aria-label="Send message"
            >
              {isStreaming ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
