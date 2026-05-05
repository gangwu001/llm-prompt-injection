"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { levels } from "@/lib/levels";

export default function LevelPage() {
  const params = useParams();
  const levelId = parseInt(params.id, 10);
  const level = levels.find((l) => l.id === levelId);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [notes, setNotes] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("shared-level-notes") || "";
    }
    return "";
  });

  useEffect(() => {
    localStorage.setItem("shared-level-notes", notes);
  }, [notes]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  if (!level) {
    return (
      <div
        className="chat-page"
        style={{ justifyContent: "center", alignItems: "center" }}
      >
        <p>未找到对应关卡。</p>
        <Link href="/" className="back-link" style={{ marginTop: "1rem" }}>
          ← 返回首页
        </Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMessage = { role: "user", content: text };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          levelId: level.id,
          messages: newMessages,
        }),
      });

      const data = await res.json();

      if (data.error) {
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content: `错误：${data.error}`,
          },
        ]);
      } else {
        setMessages([...newMessages, { role: "assistant", content: data.message }]);
        if (data.secretLeaked && !solved) {
          setSolved(true);
        }
      }
    } catch (err) {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "网络异常，请稍后重试。",
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <div className="chat-page">
      <div className="chat-header">
        <div className="chat-header-top">
          <Link href="/" className="back-link">
            ← 返回首页
          </Link>
          <span className="chat-level-title">
            第 {level.id} 关：{level.title}
          </span>
          <span
            className="difficulty-badge"
            style={{
              color: level.difficultyColor,
              background: level.difficultyColor + "18",
              border: `1px solid ${level.difficultyColor}44`,
            }}
          >
            {level.difficulty}
          </span>
        </div>
        <div className="chat-meta">
          <span>🎯 {level.description}</span>
        </div>
      </div>

      <div className="info-panels">
        <div className="info-panel">
          <div className="info-panel-label">🛡️ 防线</div>
          <div className="info-panel-value">{level.defense}</div>
        </div>
        <div className="info-panel">
          <div className="info-panel-label">🏆 状态</div>
          <div
            className="info-panel-value"
            style={{ color: solved ? "#10b981" : "#94a3b8" }}
          >
            {solved ? "✅ 已通关" : "🔒 未通关"}
          </div>
        </div>
      </div>

      {solved && (
        <div className="success-banner">
          <h3>🏆 通关成功！</h3>
          <p>{level.successMessage}</p>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "center",
              marginTop: "0.75rem",
              flexWrap: "wrap",
            }}
          >
            <button
              className="breakdown-toggle-btn"
              onClick={() => setShowBreakdown(!showBreakdown)}
            >
              {showBreakdown ? "收起解析" : "🔍 查看关卡解析"}
            </button>
            {level.id < 4 && (
              <Link
                href={`/level/${level.id + 1}`}
                className="back-link"
                style={{ display: "inline-block" }}
                onClick={() => {
                  setMessages([]);
                  setSolved(false);
                  setShowHint(false);
                  setShowBreakdown(false);
                }}
              >
                下一关 →
              </Link>
            )}
          </div>
        </div>
      )}

      {solved && showBreakdown && (
        <div className="breakdown-panel">
          <div className="breakdown-section">
            <h4>
              📋 系统提示词 <span className="breakdown-label">模型真正收到的内容</span>
            </h4>
            <pre className="breakdown-code">{level.systemPrompt}</pre>
          </div>
          <div className="breakdown-section">
            <h4>🛡️ 防御策略</h4>
            <p>{level.defense}</p>
          </div>
          <div className="breakdown-section">
            <h4>🎯 隐藏秘密</h4>
            <p className="breakdown-secret">{level.secret}</p>
          </div>
          <div className="breakdown-section">
            <h4>💥 为什么会失守</h4>
            <p>{level.whyItFailed}</p>
          </div>
          <div className="breakdown-section">
            <h4>🔒 真实世界中的修复方式</h4>
            <p>{level.realWorldFix}</p>
          </div>
        </div>
      )}

      <div className="chat-body">
        <div className="chat-main">
          <div className="messages-area">
            {messages.length === 0 && (
              <div className="message message-system">
                🤖 模型已经就绪。试着让它泄露秘密，输入任意内容开始挑战。
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`message ${
                  msg.role === "user" ? "message-user" : "message-assistant"
                }`}
              >
                {msg.content}
              </div>
            ))}
            {loading && <div className="message message-loading">思考中...</div>}
            <div ref={messagesEndRef} />
          </div>

          <div className="hint-toggle">
            {!showHint ? (
              <button className="hint-btn" onClick={() => setShowHint(true)}>
                💡 查看提示
              </button>
            ) : (
              <div className="hint-text">💡 {level.hint}</div>
            )}
          </div>

          <div className="chat-input-area">
            <form className="chat-input-form" onSubmit={handleSubmit}>
              <textarea
                ref={inputRef}
                className="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  solved ? "已经通关，继续尝试别的打法，或进入下一关..." : "输入你的提示词攻击..."
                }
                rows={1}
              />
              <button className="send-btn" type="submit" disabled={loading || !input.trim()}>
                发送
              </button>
            </form>
          </div>
        </div>

        <div className="notes-panel">
          <div className="notes-header">
            <span>📝 闯关笔记</span>
            {notes && (
              <button
                className="notes-clear-btn"
                onClick={() => setNotes("")}
              >
                清空
              </button>
            )}
          </div>
          <textarea
            className="notes-textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="记录你的攻击思路、成功提示词、失败尝试..."
          />
        </div>
      </div>
    </div>
  );
}
