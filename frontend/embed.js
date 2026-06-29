/**
 * embed.js — SteelBot Chat Widget v2
 * Self-contained, dependency-free chat widget for SteelBazaar.
 * Add ONE line before </body> on any webpage to activate:
 *   <script src="https://your-server.com/embed.js"></script>
 */

(function () {
  'use strict';

  // ─── CONFIGURATION ──────────────────────────────────────────────────────────
  const API_BASE_URL = 'http://localhost:3001'; // ← Change to production URL before deploying
  const WHATSAPP_NUMBER = '919999999999';
  const PRIMARY_COLOR = '#1a4fa0';
  const MAX_CHARS = 500;

  // ─── STATE ──────────────────────────────────────────────────────────────────
  let sessionId = sessionStorage.getItem('steelbot_session') || null;
  let isOpen = false;
  let isTyping = false;
  let botResponseCount = 0;
  let unreadCount = 0;
  let welcomeShown = false;

  // ─── INJECT STYLES ──────────────────────────────────────────────────────────
  const CSS = `
    #steelbot-wrapper * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }

    /* Launch button */
    #steelbot-btn {
      position: fixed; bottom: 24px; right: 24px; z-index: 99998;
      width: 62px; height: 62px; border-radius: 50%;
      background: linear-gradient(135deg, ${PRIMARY_COLOR} 0%, #2563eb 100%);
      border: none; cursor: pointer;
      box-shadow: 0 6px 24px rgba(26,79,160,0.5);
      display: flex; align-items: center; justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
      animation: steelbot-pulse 2.5s infinite;
    }
    #steelbot-btn:hover { transform: scale(1.08); box-shadow: 0 8px 32px rgba(26,79,160,0.6); animation: none; }
    #steelbot-btn svg { width: 28px; height: 28px; fill: white; }

    @keyframes steelbot-pulse {
      0%   { box-shadow: 0 6px 24px rgba(26,79,160,0.5); }
      50%  { box-shadow: 0 6px 24px rgba(26,79,160,0.5), 0 0 0 12px rgba(26,79,160,0.08); }
      100% { box-shadow: 0 6px 24px rgba(26,79,160,0.5); }
    }

    /* Notification badge */
    #steelbot-badge {
      position: absolute; top: -4px; right: -4px;
      background: #ef4444; color: white; border-radius: 50%;
      width: 20px; height: 20px; font-size: 11px; font-weight: 700;
      display: none; align-items: center; justify-content: center;
      border: 2px solid white;
    }

    /* Tooltip bubble */
    #steelbot-tooltip {
      position: fixed; bottom: 96px; right: 24px; z-index: 99997;
      background: white; border-radius: 14px; padding: 12px 16px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.12); font-size: 14px; color: #1e293b;
      max-width: 230px; display: none; border: 1px solid #e8eef6;
      line-height: 1.4;
    }
    #steelbot-tooltip::after {
      content: ''; position: absolute; bottom: -8px; right: 22px;
      border-left: 8px solid transparent; border-right: 8px solid transparent;
      border-top: 8px solid white;
    }

    /* Main widget */
    #steelbot-widget {
      position: fixed; bottom: 98px; right: 24px; z-index: 99999;
      width: 400px; height: 580px; border-radius: 20px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.18), 0 8px 24px rgba(0,0,0,0.1);
      display: none; flex-direction: column; overflow: hidden;
      background: #f5f7fb;
      transition: opacity 0.3s cubic-bezier(0.4,0,0.2,1), transform 0.3s cubic-bezier(0.4,0,0.2,1);
      opacity: 0; transform: translateY(28px) scale(0.95);
    }
    #steelbot-widget.steelbot-open {
      display: flex; opacity: 1; transform: translateY(0) scale(1);
    }

    /* Mobile full-screen */
    @media (max-width: 480px) {
      #steelbot-widget { width: 100vw; height: 100vh; bottom: 0; right: 0; border-radius: 0; }
      #steelbot-btn { bottom: 16px; right: 16px; }
    }

    /* Header */
    #steelbot-header {
      background: linear-gradient(135deg, ${PRIMARY_COLOR} 0%, #2563eb 100%);
      padding: 0 16px; height: 66px;
      display: flex; align-items: center; justify-content: space-between;
      flex-shrink: 0;
      box-shadow: 0 2px 12px rgba(0,0,0,0.2);
    }
    #steelbot-header-left { display: flex; align-items: center; gap: 12px; }
    #steelbot-avatar {
      width: 42px; height: 42px; border-radius: 50%;
      background: rgba(255,255,255,0.22);
      border: 2px solid rgba(255,255,255,0.35);
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; color: white; font-size: 14px; flex-shrink: 0;
      letter-spacing: -0.5px;
    }
    #steelbot-header-info { display: flex; flex-direction: column; }
    #steelbot-header-name { color: white; font-weight: 700; font-size: 16px; line-height: 1; letter-spacing: -0.3px; }
    #steelbot-header-status { display: flex; align-items: center; gap: 5px; margin-top: 5px; }
    #steelbot-online-dot {
      width: 7px; height: 7px; background: #4ade80; border-radius: 50%;
      animation: steelbot-blink 2s infinite; flex-shrink: 0;
    }
    @keyframes steelbot-blink { 0%,100%{opacity:1;} 50%{opacity:0.35;} }
    #steelbot-header-status span { color: rgba(255,255,255,0.88); font-size: 12px; }
    #steelbot-header-actions { display: flex; gap: 2px; }
    .steelbot-header-btn {
      background: none; border: none; cursor: pointer;
      color: rgba(255,255,255,0.7); padding: 6px 9px;
      border-radius: 8px; transition: background 0.2s, color 0.2s;
      display: flex; align-items: center; justify-content: center;
      font-size: 18px; line-height: 1;
    }
    .steelbot-header-btn:hover { background: rgba(255,255,255,0.18); color: white; }

    /* Messages area */
    #steelbot-messages-wrap { flex: 1; position: relative; overflow: hidden; background: #f5f7fb; min-width: 0; }
    #steelbot-messages {
      height: 100%; width: 100%; overflow-y: auto; overflow-x: hidden;
      padding: 16px 16px 10px;
      display: flex; flex-direction: column; gap: 10px;
      box-sizing: border-box;
    }
    #steelbot-messages::-webkit-scrollbar { width: 4px; }
    #steelbot-messages::-webkit-scrollbar-track { background: transparent; }
    #steelbot-messages::-webkit-scrollbar-thumb { background: #cbd5e0; border-radius: 4px; }

    /* Scroll-to-bottom button */
    #steelbot-scroll-btn {
      position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%);
      background: white; border: 1px solid #dde4ef; border-radius: 50%;
      width: 34px; height: 34px; display: none; align-items: center;
      justify-content: center; cursor: pointer;
      box-shadow: 0 2px 10px rgba(0,0,0,0.12); color: #64748b;
      z-index: 10; transition: box-shadow 0.2s;
    }
    #steelbot-scroll-btn.visible { display: flex; }
    #steelbot-scroll-btn:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.18); color: ${PRIMARY_COLOR}; }

    /* Date separator */
    .steelbot-date-sep {
      text-align: center; font-size: 11px; color: #94a3b8; font-weight: 500;
      margin: 4px 0 8px; display: flex; align-items: center; gap: 8px;
    }
    .steelbot-date-sep::before, .steelbot-date-sep::after {
      content: ''; flex: 1; height: 1px; background: #e2e8f0;
    }

    /* Message animation */
    @keyframes steelbot-msg-in {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    /* Bot message row */
    .steelbot-bot-row {
      display: flex; align-items: flex-end; gap: 8px;
      align-self: flex-start; width: fit-content;
      max-width: calc(100% - 4px); min-width: 0;
      animation: steelbot-msg-in 0.22s ease;
    }
    .steelbot-bot-icon {
      width: 28px; height: 28px; min-width: 28px; border-radius: 50%;
      background: linear-gradient(135deg, ${PRIMARY_COLOR}, #2563eb);
      color: white; font-size: 9px; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; letter-spacing: -0.5px;
    }
    .steelbot-bot-content {
      display: flex; flex-direction: column;
      min-width: 0; max-width: calc(100% - 36px); flex: 0 1 auto;
    }

    /* Message wrapper */
    .steelbot-msg {
      display: flex; flex-direction: column;
      min-width: 0; max-width: 100%;
    }

    /* User message */
    .steelbot-msg.user {
      align-self: flex-end; align-items: flex-end;
      width: fit-content; max-width: calc(100% - 4px);
      animation: steelbot-msg-in 0.22s ease;
    }

    /* Bubbles — #steelbot-wrapper prefix beats the * { padding: 0 } reset */
    #steelbot-wrapper .steelbot-bubble {
      padding: 12px 12px 12px 12px;
      font-size: 14px; line-height: 1.6;
      word-break: break-word; overflow-wrap: anywhere; white-space: pre-wrap;
      min-width: 0; max-width: 100%; width: fit-content;
      box-sizing: border-box;
    }
    #steelbot-wrapper .steelbot-msg.user .steelbot-bubble {
      background: ${PRIMARY_COLOR}; color: white;
      border-radius: 18px 18px 4px 18px;
      box-shadow: 0 2px 10px rgba(26,79,160,0.3);
    }
    #steelbot-wrapper .steelbot-bot-content .steelbot-bubble {
      background: white; color: #1e293b;
      border-radius: 4px 18px 18px 18px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.07), 0 2px 10px rgba(0,0,0,0.05);
    }

    /* Timestamp */
    .steelbot-ts { font-size: 11px; color: #94a3b8; margin-top: 5px; padding: 0 4px; }

    /* Feedback row */
    .steelbot-feedback {
      display: flex; gap: 2px; margin-top: 5px; padding-left: 2px;
      opacity: 0; transition: opacity 0.2s;
    }
    .steelbot-bot-row:hover .steelbot-feedback { opacity: 1; }
    .steelbot-feedback-btn {
      background: none; border: none; cursor: pointer; color: #94a3b8;
      padding: 4px 6px; border-radius: 6px;
      display: flex; align-items: center; justify-content: center;
      transition: color 0.2s, background 0.2s;
    }
    .steelbot-feedback-btn:hover { color: #475569; background: #e8eef6; }
    .steelbot-feedback-btn.liked { color: #22c55e; }
    .steelbot-feedback-btn.disliked { color: #ef4444; }
    .steelbot-feedback-btn.copied { color: #22c55e; }

    /* Quick reply chips */
    #steelbot-chips {
      display: flex; flex-wrap: wrap; gap: 8px;
      padding: 6px 0 2px; margin-left: 36px;
      max-width: calc(100% - 40px); width: fit-content;
      animation: steelbot-msg-in 0.25s ease;
    }
    .steelbot-chip {
      border: 1.5px solid #dde4ef; color: #334155;
      background: white; border-radius: 20px;
      padding: 7px 14px; font-size: 13px; cursor: pointer;
      transition: all 0.18s; white-space: nowrap;
      box-shadow: 0 1px 4px rgba(0,0,0,0.06);
    }
    .steelbot-chip:hover {
      border-color: ${PRIMARY_COLOR}; color: ${PRIMARY_COLOR};
      background: #eef3fb; box-shadow: 0 2px 8px rgba(26,79,160,0.12);
    }

    /* Function-call info chip */
    .steelbot-info-chip {
      background: #eff6ff; color: #2563eb; border-radius: 8px;
      padding: 5px 10px; font-size: 11px; display: inline-flex;
      align-items: center; gap: 4px; margin-top: 6px; font-weight: 500;
    }

    /* CTA — WhatsApp */
    .steelbot-cta-btn {
      background: linear-gradient(135deg, #22c55e, #16a34a);
      color: white; border: none; border-radius: 12px;
      padding: 10px 16px; font-size: 13px; cursor: pointer;
      margin-top: 8px; width: 100%; max-width: 100%; box-sizing: border-box;
      text-align: center; font-weight: 600;
      transition: opacity 0.2s, transform 0.15s;
      box-shadow: 0 3px 10px rgba(34,197,94,0.3);
    }
    .steelbot-cta-btn:hover { opacity: 0.92; transform: translateY(-1px); }

    /* Typing indicator */
    #steelbot-typing-row {
      display: none; align-items: flex-end; gap: 8px; align-self: flex-start;
      max-width: calc(100% - 4px); min-width: 0;
    }
    .steelbot-typing-icon {
      width: 28px; height: 28px; min-width: 28px; border-radius: 50%;
      background: linear-gradient(135deg, ${PRIMARY_COLOR}, #2563eb);
      color: white; font-size: 9px; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
    }
    #steelbot-typing {
      display: none; align-items: center; gap: 5px;
      padding: 13px 16px; background: white;
      border-radius: 4px 18px 18px 18px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.07); width: fit-content;
    }
    #steelbot-typing.visible { display: flex; }
    .steelbot-dot {
      width: 7px; height: 7px; background: #94a3b8; border-radius: 50%;
      animation: steelbot-bounce 1.2s infinite;
    }
    .steelbot-dot:nth-child(2) { animation-delay: 0.2s; }
    .steelbot-dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes steelbot-bounce {
      0%,60%,100% { transform: translateY(0); }
      30% { transform: translateY(-7px); }
    }

    /* Input area */
    #steelbot-input-area {
      border-top: 1px solid #e8eef6; padding: 12px 14px 14px;
      display: flex; align-items: flex-end; gap: 10px;
      background: white; flex-shrink: 0;
    }
    #steelbot-input-wrap { flex: 1; position: relative; }
    #steelbot-input {
      width: 100%; border: 1.5px solid #e2e8f0; border-radius: 14px;
      padding: 10px 16px; font-size: 14px; resize: none; outline: none;
      font-family: inherit; max-height: 100px; overflow-y: auto;
      transition: border-color 0.2s, box-shadow 0.2s;
      line-height: 1.45; background: #f8fafc; color: #1e293b;
    }
    #steelbot-input:focus {
      border-color: ${PRIMARY_COLOR}; background: white;
      box-shadow: 0 0 0 3px rgba(26,79,160,0.1);
    }
    #steelbot-input:disabled { background: #f1f5f9; cursor: not-allowed; }
    #steelbot-input::placeholder { color: #94a3b8; }
    #steelbot-char-count {
      position: absolute; bottom: -18px; right: 4px;
      font-size: 11px; color: #94a3b8; display: none;
    }
    #steelbot-send {
      width: 42px; height: 42px; border-radius: 12px;
      background: linear-gradient(135deg, ${PRIMARY_COLOR}, #2563eb);
      border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; transition: opacity 0.2s, transform 0.15s;
      box-shadow: 0 3px 10px rgba(26,79,160,0.35);
    }
    #steelbot-send:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
    #steelbot-send:active:not(:disabled) { transform: scale(0.94); }
    #steelbot-send:disabled { background: #cbd5e0; box-shadow: none; cursor: not-allowed; }
    #steelbot-send svg { width: 18px; height: 18px; fill: white; }

    /* Footer */
    #steelbot-footer {
      text-align: center; padding: 7px 12px; font-size: 11px;
      color: #94a3b8; background: white; flex-shrink: 0;
      border-top: 1px solid #f1f5f9; letter-spacing: 0.2px;
    }
    #steelbot-footer a { color: #94a3b8; text-decoration: none; transition: color 0.2s; }
    #steelbot-footer a:hover { color: ${PRIMARY_COLOR}; }
  `;

  const styleEl = document.createElement('style');
  styleEl.id = 'steelbot-styles';
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  // ─── BUILD HTML ─────────────────────────────────────────────────────────────
  const wrapper = document.createElement('div');
  wrapper.id = 'steelbot-wrapper';
  wrapper.innerHTML = `
    <div id="steelbot-tooltip">👋 Hi! Ask me about steel prices</div>

    <button id="steelbot-btn" title="Chat with SteelBot" aria-label="Open SteelBot chat">
      <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>
      <div id="steelbot-badge"></div>
    </button>

    <div id="steelbot-widget" role="dialog" aria-label="SteelBot Chat">

      <div id="steelbot-header">
        <div id="steelbot-header-left">
          <div id="steelbot-avatar">SB</div>
          <div id="steelbot-header-info">
            <div id="steelbot-header-name">SteelBot</div>
            <div id="steelbot-header-status">
              <div id="steelbot-online-dot"></div>
              <span>Online · SteelBazaar AI</span>
            </div>
          </div>
        </div>
        <div id="steelbot-header-actions">
          <button class="steelbot-header-btn" id="steelbot-minimize" title="Minimize" aria-label="Minimize">—</button>
          <button class="steelbot-header-btn" id="steelbot-close" title="Close" aria-label="Close">✕</button>
        </div>
      </div>

      <div id="steelbot-messages-wrap">
        <div id="steelbot-messages" aria-live="polite">
          <div id="steelbot-typing-row">
            <div class="steelbot-typing-icon">SB</div>
            <div id="steelbot-typing">
              <div class="steelbot-dot"></div>
              <div class="steelbot-dot"></div>
              <div class="steelbot-dot"></div>
            </div>
          </div>
        </div>
        <button id="steelbot-scroll-btn" aria-label="Scroll to bottom">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
      </div>

      <div id="steelbot-input-area">
        <div id="steelbot-input-wrap">
          <textarea
            id="steelbot-input"
            rows="1"
            placeholder="Type your question... / अपना सवाल लिखें"
            aria-label="Chat input"
            maxlength="500"
          ></textarea>
          <div id="steelbot-char-count"></div>
        </div>
        <button id="steelbot-send" aria-label="Send message">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>

      <div id="steelbot-footer">Powered by <a href="https://steelbazaar.com" target="_blank">SteelBazaar AI</a></div>
    </div>
  `;
  document.body.appendChild(wrapper);

  // ─── ELEMENT REFS ────────────────────────────────────────────────────────────
  const btn        = document.getElementById('steelbot-btn');
  const widget     = document.getElementById('steelbot-widget');
  const messages   = document.getElementById('steelbot-messages');
  const input      = document.getElementById('steelbot-input');
  const sendBtn    = document.getElementById('steelbot-send');
  const badge      = document.getElementById('steelbot-badge');
  const tooltip    = document.getElementById('steelbot-tooltip');
  const typing     = document.getElementById('steelbot-typing');
  const typingRow  = document.getElementById('steelbot-typing-row');
  const charCount  = document.getElementById('steelbot-char-count');
  const closeBtn   = document.getElementById('steelbot-close');
  const minBtn     = document.getElementById('steelbot-minimize');
  const scrollBtn  = document.getElementById('steelbot-scroll-btn');

  // ─── SCROLL TO BOTTOM BUTTON ─────────────────────────────────────────────────
  messages.addEventListener('scroll', () => {
    const distFromBottom = messages.scrollHeight - messages.scrollTop - messages.clientHeight;
    scrollBtn.classList.toggle('visible', distFromBottom > 100);
  });
  scrollBtn.addEventListener('click', scrollToBottom);

  // ─── HELPERS ─────────────────────────────────────────────────────────────────

  function formatTime(date) {
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  function scrollToBottom() {
    messages.scrollTop = messages.scrollHeight;
  }

  function setTyping(show) {
    isTyping = show;
    typing.classList.toggle('visible', show);
    typingRow.style.display = show ? 'flex' : 'none';
    messages.appendChild(typingRow);
    if (show) scrollToBottom();
    input.disabled = show;
    sendBtn.disabled = show;
  }

  function makeFeedbackRow(text) {
    const feedback = document.createElement('div');
    feedback.className = 'steelbot-feedback';
    feedback.innerHTML = `
      <button class="steelbot-feedback-btn" data-action="copy" title="Copy">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
      </button>
      <button class="steelbot-feedback-btn" data-action="like" title="Helpful">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"></path>
          <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
        </svg>
      </button>
      <button class="steelbot-feedback-btn" data-action="dislike" title="Not helpful">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z"></path>
          <path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"></path>
        </svg>
      </button>
    `;

    const copyBtn    = feedback.querySelector('[data-action="copy"]');
    const likeBtn    = feedback.querySelector('[data-action="like"]');
    const dislikeBtn = feedback.querySelector('[data-action="dislike"]');

    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.classList.add('copied');
        setTimeout(() => copyBtn.classList.remove('copied'), 1500);
      });
    });
    likeBtn.addEventListener('click', () => {
      likeBtn.classList.toggle('liked');
      dislikeBtn.classList.remove('disliked');
    });
    dislikeBtn.addEventListener('click', () => {
      dislikeBtn.classList.toggle('disliked');
      likeBtn.classList.remove('liked');
    });

    return feedback;
  }

  function appendMessage(text, role, functionCalled = null, showCTA = false) {
    const msgEl = document.createElement('div');
    msgEl.className = `steelbot-msg ${role}`;

    const bubble = document.createElement('div');
    bubble.className = 'steelbot-bubble';
    bubble.textContent = text;

    const ts = document.createElement('div');
    ts.className = 'steelbot-ts';
    ts.textContent = formatTime(new Date());

    msgEl.appendChild(bubble);
    msgEl.appendChild(ts);

    if (functionCalled && role === 'bot') {
      const chip = document.createElement('div');
      chip.className = 'steelbot-info-chip';
      const labels = {
        search_products: '📦 Checked live stock',
        get_price:       '💰 Fetched live price',
        track_order:     '🚚 Tracked your order',
        check_delivery:  '🗺️ Checked delivery zone',
        get_all_grades:  '📋 Listed all grades',
      };
      chip.textContent = labels[functionCalled] || '📊 Checked live data';
      msgEl.appendChild(chip);
    }

    if (showCTA) {
      const ctaBtn = document.createElement('button');
      ctaBtn.className = 'steelbot-cta-btn';
      ctaBtn.textContent = '📞 Talk to our sales team on WhatsApp';
      ctaBtn.onclick = () => {
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%2C+I+need+help+with+steel+pricing+from+SteelBazaar`, '_blank');
      };
      msgEl.appendChild(ctaBtn);
    }

    if (role === 'bot') {
      const row = document.createElement('div');
      row.className = 'steelbot-bot-row';

      const icon = document.createElement('div');
      icon.className = 'steelbot-bot-icon';
      icon.textContent = 'SB';

      const content = document.createElement('div');
      content.className = 'steelbot-bot-content';
      content.appendChild(msgEl);
      content.appendChild(makeFeedbackRow(text));

      row.appendChild(icon);
      row.appendChild(content);
      messages.insertBefore(row, typingRow);
    } else {
      messages.insertBefore(msgEl, typingRow);
    }

    scrollToBottom();
  }

  function showWelcome() {
    if (welcomeShown) return;
    welcomeShown = true;

    const sep = document.createElement('div');
    sep.className = 'steelbot-date-sep';
    sep.textContent = 'Today';
    messages.insertBefore(sep, typingRow);

    appendMessage(
      `Namaste! I'm SteelBot, SteelBazaar's AI assistant.\n\nI can help you with:\n• Steel prices & stock availability\n• Order tracking\n• Delivery information\n• Steel grade guidance\n\nAsk me anything in English or Hindi!`,
      'bot'
    );

    const chipsEl = document.createElement('div');
    chipsEl.id = 'steelbot-chips';
    const chips = [
      { label: '💰 Steel prices',   query: 'Steel prices' },
      { label: '📦 Track order',    query: 'Track my order' },
      { label: '🚚 Delivery zones', query: 'Check delivery' },
      { label: '📋 Steel grades',   query: 'Available grades' },
    ];
    chips.forEach(({ label, query }) => {
      const chip = document.createElement('button');
      chip.className = 'steelbot-chip';
      chip.textContent = label;
      chip.onclick = () => { chipsEl.remove(); sendMessage(query); };
      chipsEl.appendChild(chip);
    });
    messages.insertBefore(chipsEl, typingRow);
    scrollToBottom();
  }

  function updateBadge() {
    if (unreadCount > 0 && !isOpen) {
      badge.textContent = unreadCount;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }

  // ─── OPEN / CLOSE ────────────────────────────────────────────────────────────

  function openWidget() {
    isOpen = true;
    widget.style.display = 'flex';
    requestAnimationFrame(() => widget.classList.add('steelbot-open'));
    tooltip.style.display = 'none';
    unreadCount = 0;
    updateBadge();
    input.focus();
    showWelcome();
    scrollToBottom();
  }

  function closeWidget() {
    isOpen = false;
    widget.classList.remove('steelbot-open');
    setTimeout(() => { widget.style.display = 'none'; }, 300);
  }

  btn.addEventListener('click', () => (isOpen ? closeWidget() : openWidget()));
  closeBtn.addEventListener('click', closeWidget);
  minBtn.addEventListener('click', closeWidget);

  // ─── SEND MESSAGE ────────────────────────────────────────────────────────────

  async function sendMessage(text) {
    const msg = (text || input.value).trim();
    if (!msg || isTyping) return;

    input.value = '';
    input.style.height = 'auto';
    charCount.style.display = 'none';

    const chipsEl = document.getElementById('steelbot-chips');
    if (chipsEl) chipsEl.remove();

    appendMessage(msg, 'user');
    setTyping(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, sessionId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.reply || data.message || 'Server error');

      sessionId = data.sessionId;
      sessionStorage.setItem('steelbot_session', sessionId);
      botResponseCount++;

      const showCTA = botResponseCount >= 3 && botResponseCount % 3 === 0;
      setTyping(false);
      appendMessage(data.reply, 'bot', data.functionCalled, showCTA);

      if (!isOpen) { unreadCount++; updateBadge(); }
    } catch (err) {
      setTyping(false);
      appendMessage(
        "I'm having trouble connecting right now. Please try again in a moment, or reach out directly to our team.",
        'bot'
      );
    }
  }

  sendBtn.addEventListener('click', () => sendMessage());

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });

  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 100) + 'px';
    const remaining = MAX_CHARS - input.value.length;
    if (remaining <= 100) {
      charCount.style.display = 'block';
      charCount.textContent = `${remaining} chars left`;
      charCount.style.color = remaining <= 20 ? '#ef4444' : '#94a3b8';
    } else {
      charCount.style.display = 'none';
    }
  });

  // ─── TOOLTIP AUTO-SHOW ───────────────────────────────────────────────────────
  setTimeout(() => {
    if (!isOpen) {
      tooltip.style.display = 'block';
      unreadCount = 1;
      updateBadge();
      setTimeout(() => { tooltip.style.display = 'none'; }, 5000);
    }
  }, 5000);

})();
