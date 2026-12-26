
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Plus,
  Send,
  MessageSquare,
  Loader2,
  Trash2,
  FileText,
  Sparkles,
  User,
} from "lucide-react";
import styles from "./chat.module.css";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type Conversation = {
  conversation_id: string;
  title: string;
};

type ChatMessage = {
  id: string;
  content: string;
  role: string;
  created_at?: string;
};

type DocumentItem = {
  document_id: string;
  filename: string;
};

function asObject(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null) {
    return value as Record<string, unknown>;
  }
  return {};
}

function getList(data: unknown, keys: string[]): unknown[] {
  if (Array.isArray(data)) return data;

  const object = asObject(data);

  for (const key of keys) {
    if (Array.isArray(object[key])) {
      return object[key] as unknown[];
    }
  }

  return [];
}

function getConversationList(data: unknown): Conversation[] {
  return getList(data, ["conversations", "items", "results"])
    .map((item, index) => {
      const value = asObject(item);

      return {
        conversation_id: String(
          value.conversation_id ?? value.id ?? value._id ?? ""
        ),
        title: String(value.title ?? `Conversation ${index + 1}`),
      };
    })
    .filter((item) => item.conversation_id);
}

function getMessageList(data: unknown): ChatMessage[] {
  return getList(data, ["messages", "items", "results"])
    .map((item, index) => {
      const value = asObject(item);

      return {
        id: String(value.id ?? value.message_id ?? index),
        content: String(
          value.content ??
          value.message ??
          value.response ??
          value.answer ??
          ""
        ),
        role: String(
          value.role ?? value.sender ?? value.type ?? "user"
        ).toLowerCase(),
        created_at: value.created_at
          ? String(value.created_at)
          : undefined,
      };
    })
    .filter((item) => item.content.trim().length > 0);
}


function getDocumentList(data: unknown): DocumentItem[] {
  return getList(data, ["documents", "items", "results"])
    .map((item) => {
      const value = asObject(item);

      return {
        document_id: String(
          value.document_id ?? value.id ?? value._id ?? ""
        ),
        filename: String(
          value.filename ?? value.file_name ?? value.name ?? "Untitled"
        ),
      };
    })
    .filter((item) => item.document_id);
}

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = asObject(await response.json());
    return String(
      data.detail ?? data.message ?? "Something went wrong."
    );
  } catch {
    return `Request failed (${response.status}).`;
  }
}

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);

  const [activeConversation, setActiveConversation] = useState("");
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"normal" | "document">("normal");
  const [selectedDocument, setSelectedDocument] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return sessionStorage.getItem("access_token");
  };

  const authHeaders = (): HeadersInit => {
    const token = getToken();
    return {
      Authorization: `Bearer ${token}`,
    };
  };

  const handleUnauthorized = () => {
    sessionStorage.removeItem("access_token");
    window.location.href = "/login";
  };

  const loadConversations = useCallback(async () => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/chat/conversations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data: unknown = await response.json();
      setConversations(getConversationList(data));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load conversations."
      );
    }
  }, []);

  const loadDocuments = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/documents/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data: unknown = await response.json();
      setDocuments(getDocumentList(data));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your documents."
      );
    }
  }, []);

  const loadMessages = useCallback(async (conversationId: string) => {
    const token = getToken();
    if (!token) return;

    setLoadingMessages(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/chat/conversations/${encodeURIComponent(
          conversationId
        )}/messages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data: unknown = await response.json();
      setMessages(getMessageList(data));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load chat messages."
      );
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    const initialize = async () => {
      const token = getToken();

      if (!token) {
        window.location.href = "/login";
        return;
      }

      setLoading(true);
      await Promise.all([loadConversations(), loadDocuments()]);
      setLoading(false);
    };

    initialize();
  }, [loadConversations, loadDocuments]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const createConversation = async () => {
    const token = getToken();

    if (!token) {
      handleUnauthorized();
      return;
    }

    setCreating(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/chat/conversations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: "New Conversation",
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data: unknown = await response.json();
      const result = asObject(data);
      const conversation = asObject(result.conversation ?? result);

      const conversationId = String(
        conversation.conversation_id ??
        conversation.id ??
        conversation._id ??
        ""
      );

      if (!conversationId) {
        throw new Error(
          "The server created a conversation but did not return its ID."
        );
      }

      const newConversation: Conversation = {
        conversation_id: conversationId,
        title: String(conversation.title ?? "New Conversation"),
      };

      setConversations((previous) => [
        newConversation,
        ...previous.filter(
          (item) => item.conversation_id !== conversationId
        ),
      ]);

      setActiveConversation(conversationId);
      setMessages([]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create a conversation."
      );
    } finally {
      setCreating(false);
    }
  };

  const openConversation = async (conversationId: string) => {
    setActiveConversation(conversationId);
    setMessages([]);
    await loadMessages(conversationId);
  };

  const sendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = input.trim();
    if (!content || sending) return;

    if (mode === "document" && !selectedDocument) {
      setError("Please select a document for Document Mode.");
      return;
    }

    const token = getToken();

    if (!token) {
      handleUnauthorized();
      return;
    }

    setError("");

    let conversationId = activeConversation;

    // Create a conversation automatically when the user sends the first message.
    if (!conversationId) {
      setSending(true);

      try {
        const response = await fetch(
          `${API_BASE_URL}/chat/conversations`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ title: content.slice(0, 45) }),
          }
        );

        if (response.status === 401 || response.status === 403) {
          handleUnauthorized();
          return;
        }

        if (!response.ok) {
          throw new Error(await getErrorMessage(response));
        }

        const data: unknown = await response.json();
        const result = asObject(data);
        const conversation = asObject(result.conversation ?? result);

        conversationId = String(
          conversation.conversation_id ??
          conversation.id ??
          conversation._id ??
          ""
        );

        if (!conversationId) {
          throw new Error("The server did not return a conversation ID.");
        }

        setActiveConversation(conversationId);

        setConversations((previous) => [
          {
            conversation_id: conversationId,
            title: String(conversation.title ?? content.slice(0, 45)),
          },
          ...previous,
        ]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not create a conversation."
        );
        setSending(false);
        return;
      }
    }

    const userMessage: ChatMessage = {
      id: `local-${Date.now()}`,
      content,
      role: "user",
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setSending(true);

    try {
      const body: {
        content: string;
        mode: "normal" | "document";
        document_id?: string;
      } = {
        content,
        mode,
      };

      if (mode === "document") {
        body.document_id = selectedDocument;
      }

      const response = await fetch(
        `${API_BASE_URL}/chat/conversations/${encodeURIComponent(
          conversationId
        )}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      // Reload persisted messages so the assistant response is displayed
      // using the format returned by your backend.
      await loadMessages(conversationId);
      await loadConversations();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send your message."
      );

      setMessages((previous) =>
        previous.filter((message) => message.id !== userMessage.id)
      );
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const activeTitle =
    conversations.find(
      (item) => item.conversation_id === activeConversation
    )?.title ?? "New Conversation";

  return (
    <main className={styles.chatPage}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <Link href="/dashboard" className={styles.backLink}>
            <ArrowLeft size={17} />
            Dashboard
          </Link>

          <div className={styles.brand}>
            <div className={styles.brandIcon}>
              <Bot size={23} />
            </div>
            <div>
              <h2>Knowledge Bot</h2>
              <span>AI Workspace</span>
            </div>
          </div>

          <button
            className={styles.newChatButton}
            onClick={() => {
              setActiveConversation("");
              setMessages([]);
              setError("");
            }}
            type="button"
          >
            <Plus size={18} />
            New Chat
          </button>
        </div>

        <div className={styles.history}>
          <p className={styles.historyLabel}>YOUR CONVERSATIONS</p>

          {loading ? (
            <div className={styles.sidebarLoading}>
              <Loader2 className={styles.spin} size={18} />
              Loading...
            </div>
          ) : conversations.length === 0 ? (
            <p className={styles.noHistory}>
              No conversations yet. Start a new chat!
            </p>
          ) : (
            conversations.map((conversation) => (
              <button
                key={conversation.conversation_id}
                className={`${styles.historyItem} ${
                  activeConversation === conversation.conversation_id
                    ? styles.activeHistory
                    : ""
                }`}
                onClick={() =>
                  openConversation(conversation.conversation_id)
                }
                type="button"
              >
                <MessageSquare size={17} />
                <span>{conversation.title}</span>
              </button>
            ))
          )}
        </div>

        <div className={styles.sidebarBottom}>
          <Link href="/dashboard/documents" className={styles.documentsLink}>
            <FileText size={18} />
            Manage Documents
          </Link>
        </div>
      </aside>

      <section className={styles.chatMain}>
        <header className={styles.topBar}>
          <div>
            <h1>{activeTitle}</h1>
            <p>
              <span className={styles.onlineDot} />
              Your AI assistant is ready
            </p>
          </div>

          <div className={styles.modeBadge}>
            <Sparkles size={15} />
            AI Assistant
          </div>
        </header>

        <div className={styles.modeControls}>
          <div className={styles.modeButtons}>
            <button
              type="button"
              className={mode === "normal" ? styles.selectedMode : ""}
              onClick={() => {
                setMode("normal");
                setError("");
              }}
            >
              <Bot size={16} />
              Normal Chat
            </button>

            <button
              type="button"
              className={mode === "document" ? styles.selectedMode : ""}
              onClick={() => {
                setMode("document");
                setError("");
              }}
            >
              <FileText size={16} />
              Document Chat
            </button>
          </div>

          {mode === "document" && (
            <select
              className={styles.documentSelect}
              value={selectedDocument}
              onChange={(event) =>
                setSelectedDocument(event.target.value)
              }
            >
              <option value="">Select a document</option>
              {documents.map((document) => (
                <option
                  key={document.document_id}
                  value={document.document_id}
                >
                  {document.filename}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className={styles.messagesArea}>
          {!activeConversation && messages.length === 0 ? (
            <div className={styles.welcome}>
              <div className={styles.welcomeIcon}>
                <Bot size={34} />
              </div>
              <h2>How can I help you today?</h2>
              <p>
                Ask questions, explore ideas, or chat with your uploaded
                documents.
              </p>

              <div className={styles.suggestions}>
                <button
                  type="button"
                  onClick={() =>
                    setInput("Explain an important concept in simple terms.")
                  }
                >
                  Explain a concept
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setInput("Summarize the main points of my document.")
                  }
                >
                  Summarize a document
                </button>
              </div>
            </div>
          ) : loadingMessages ? (
            <div className={styles.loadingMessages}>
              <Loader2 className={styles.spin} size={25} />
              Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div className={styles.emptyMessages}>
              <Bot size={30} />
              <p>Start the conversation by sending a message.</p>
            </div>
          ) : (
            <div className={styles.messageList}>
              {messages.map((message) => {
                const isUser =
                  message.role === "user" ||
                  message.role === "human";

                return (
                  <div
                    key={message.id}
                    className={`${styles.messageRow} ${
                      isUser ? styles.userRow : styles.assistantRow
                    }`}
                  >
                    <div className={styles.avatar}>
                      {isUser ? <User size={18} /> : <Bot size={19} />}
                    </div>

                    <div className={styles.messageBubble}>
                      <span className={styles.messageAuthor}>
                        {isUser ? "You" : "Knowledge Bot"}
                      </span>
                      <p>{message.content}</p>
                    </div>
                  </div>
                );
              })}

              {sending && (
                <div className={`${styles.messageRow} ${styles.assistantRow}`}>
                  <div className={styles.avatar}>
                    <Bot size={19} />
                  </div>
                  <div className={styles.typing}>
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <div className={styles.composerArea}>
          <form className={styles.composer} onSubmit={sendMessage}>
            <textarea
              placeholder={
                mode === "document"
                  ? "Ask a question about your selected document..."
                  : "Message your AI assistant..."
              }
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              rows={1}
            />

            <button
              type="submit"
              disabled={
                !input.trim() ||
                sending ||
                (mode === "document" && !selectedDocument)
              }
              title="Send message"
            >
              {sending ? (
                <Loader2 className={styles.spin} size={19} />
              ) : (
                <Send size={19} />
              )}
            </button>
          </form>

          <p className={styles.composerHint}>
            Press Enter to send · Shift + Enter for a new line
          </p>
        </div>
      </section>
    </main>
  );
}
