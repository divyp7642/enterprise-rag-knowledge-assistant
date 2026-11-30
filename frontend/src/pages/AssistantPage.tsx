import { useState, useEffect, useRef } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";

import {
  BrainCircuit,
  Send,
  UserRound,
  LoaderCircle,
  AlertCircle,
  FileText,
  Sparkles,
} from "lucide-react";

import { askQuestion } from "../api/rag";
import type { ChatMessage } from "../types/rag";

import "./AssistantPage.css";


export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesContainerRef = useRef<HTMLDivElement>(null);


  // Automatically scroll to the latest message
  useEffect(() => {
    const container = messagesContainerRef.current;

    if (container) {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      container.scrollTo({
        top: container.scrollHeight,
        behavior: reducedMotion ? "instant" : "smooth",
      });
    }
  }, [messages, isLoading, error]);


  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isLoading) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedQuestion,
      timestamp: new Date().toISOString(),
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setError("");
    setIsLoading(true);

    try {
      const response = await askQuestion({
        question: trimmedQuestion,
        top_k: 5,
      });

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.answer ?? "No answer was generated.",
        timestamp: new Date().toISOString(),
        sources: response.sources,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);

    } catch (err) {
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;

        setError(
          typeof detail === "string"
            ? detail
            : "Unable to generate an answer. Please try again."
        );
      } else {
        setError("An unexpected error occurred.");
      }

      setQuestion(trimmedQuestion);

    } finally {
      setIsLoading(false);
    }
  }


  return (
    <>
      <section className="dashboard-welcome">

        <h1>AI Knowledge Assistant</h1>

        <p>
          Ask questions and discover answers from your
          organization's knowledge documents.
        </p>

      </section>


      <section className="assistant-container">

        <header className="assistant-header">

          <div className="assistant-header-icon">
            <BrainCircuit size={26} />
          </div>

          <div>
            <h2>Enterprise AI Assistant</h2>
            <p>Organization-specific knowledge retrieval</p>
          </div>

        </header>


        <div
          ref={messagesContainerRef}
          className="assistant-messages"
          role="log"
          aria-label="Conversation"
        >

          {messages.length === 0 && (
            <div className="assistant-empty">

              <Sparkles size={48} />

              <h2>How can I help you today?</h2>

              <p>
                Ask a question about your uploaded documents.
              </p>

              <div className="assistant-suggestions">

                {[
                  "What is the main purpose of the documents?",
                  "Summarize the key findings.",
                  "What are the main recommendations?",
                ].map((suggestion) => (

                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setQuestion(suggestion)}
                  >
                    {suggestion}
                  </button>

                ))}

              </div>

            </div>
          )}


          {messages.map((message) => (

            <article
              key={message.id}
              className={`chat-message ${message.role}`}
            >

              <div className="chat-avatar">

                {message.role === "user" ? (
                  <UserRound size={22} />
                ) : (
                  <BrainCircuit size={22} />
                )}

              </div>

              <div className="chat-message-body">

                <div className="chat-message-header">

                  <strong>
                    {message.role === "user"
                      ? "You"
                      : "AI Assistant"}
                  </strong>

                  <span>
                    {new Date(message.timestamp).toLocaleTimeString(
                      [],
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </span>

                </div>


                <div className="chat-message-content">

                  {message.role === "assistant" ? (
                    <ReactMarkdown>
                      {message.content}
                    </ReactMarkdown>
                  ) : (
                    <p>{message.content}</p>
                  )}

                </div>


                {message.sources &&
                  message.sources.length > 0 && (

                    <div className="chat-sources">

                      <h4>
                        <FileText size={16} />
                        Retrieved Sources
                      </h4>

                      <div className="chat-source-list">

                        {message.sources.map((source) => (

                          <div
                            key={`${source.document_id}-${source.chunk_id}`}
                            className="chat-source-card"
                          >

                            <strong>
                              Document #{source.document_id}
                            </strong>

                            <span>
                              Chunk #{source.chunk_id}
                            </span>

                            <span>
                              Similarity:{" "}
                              {(source.similarity * 100).toFixed(1)}%
                            </span>

                          </div>

                        ))}

                      </div>

                    </div>
                  )}

              </div>

            </article>

          ))}


          {isLoading && (
            <div className="assistant-loading" role="status">

              <LoaderCircle size={22} className="spinner" />

              <span>Searching documents and generating answer...</span>

            </div>
          )}

        </div>


        {error && (
          <div className="assistant-error" role="alert">

            <AlertCircle size={20} />

            <span>{error}</span>

          </div>
        )}


        <form
          className="assistant-input-form"
          onSubmit={handleSubmit}
        >

          <div className="assistant-input-wrapper">

            <textarea
              value={question}
              onChange={(event) =>
                setQuestion(event.target.value)
              }
              placeholder="Ask a question about your documents..."
              aria-label="Ask a question"
              rows={2}
              disabled={isLoading}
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
            />

            <button
              type="submit"
              className="assistant-send-button"
              disabled={!question.trim() || isLoading}
              aria-label="Send question"
            >

              {isLoading ? (
                <LoaderCircle size={22} className="spinner" />
              ) : (
                <Send size={22} />
              )}

            </button>

          </div>

          <p className="assistant-disclaimer">
            AI-generated answers may contain mistakes.
            Verify important information against your documents.
          </p>

        </form>

      </section>
    </>
  );
}