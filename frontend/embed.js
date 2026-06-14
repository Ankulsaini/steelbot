/**
 * embed.js — SteelBot Chat Widget
 * Self-contained, dependency-free chat widget for SteelBazaar.
 * Add ONE line before </body> on any webpage to activate:
 *   <script src="https://your-server.com/embed.js"></script>
 */

(function () {
  'use strict';

  // ─── CONFIGURATION ──────────────────────────────────────────────────────────
  const API_BASE_URL = 'http://localhost:3001'; // ← Change to your server URL before deploying
  const WHATSAPP_NUMBER = '919999999999';          // ← Change to your WhatsApp number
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
      width: 60px; height: 60px; border-radius: 50%;
      background: ${PRIMARY_COLOR}; border: none; cursor: pointer;
      box-shadow: 0 4px 20px rgba(26,79,160,0.4);
      display: flex; align-items: center; justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
      animation: steelbot-pulse 2.5s infinite;
    }
    #steelbot-btn:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(26,79,160,0.5); animation: none; }
    #steelbot-btn svg { width: 28px; height: 28px; fill: white; }

    @keyframes steelbot-pulse {
      0%   { box-shadow: 0 4px 20px rgba(26,79,160,0.4); }
      50%  { box-shadow: 0 4px 20px rgba(26,79,160,0.4), 0 0 0 10px rgba(26,79,160,0.1); }
      100% { box-shadow: 0 4px 20px rgba(26,79,160,0.4); }
    }

    /* Notification badge */
    #steelbot-badge {
      position: absolute; top: -4px; right: -4px;
      background: #e53e3e; color: white; border-radius: 50%;
      width: 20px; height: 20px; font-size: 11px; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      border: 2px solid white; display: none;
    }

    /* Tooltip bubble */
    #steelbot-tooltip {
      position: fixed; bottom: 94px; right: 24px; z-index: 99997;
      background: white; border-radius: 12px; padding: 12px 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15); font-size: 14px; color: #333;
      max-width: 220px; display: none;
    }
    #steelbot-tooltip::after {
      content: ''; position: absolute; bottom: -8px; right: 20px;
      border-left: 8px solid transparent; border-right: 8px solid transparent;
      border-top: 8px solid white;
    }

    /* Main widget */
    #steelbot-widget {
      position: fixed; bottom: 96px; right: 24px; z-index: 99999;
      width: 380px; height: 560px; border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.18);
      display: none; flex-direction: column; overflow: hidden;
      background: white; transition: opacity 0.25s, transform 0.25s;
      opacity: 0; transform: translateY(20px) scale(0.97);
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
      background: ${PRIMARY_COLOR}; padding: 0 16px;
      height: 60px; display: flex; align-items: center;
      justify-content: space-between; flex-shrink: 0;
    }
    #steelbot-header-left { display: flex; align-items: center; gap: 10px; }
    #steelbot-avatar {
      width: 38px; height: 38px; border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; color: white; font-size: 14px; flex-shrink: 0;
    }
    #steelbot-header-info { display: flex; flex-direction: column; }
    #steelbot-header-name { color: white; font-weight: 600; font-size: 15px; line-height: 1; }
    #steelbot-header-status { display: flex; align-items: center; gap: 4px; margin-top: 3px; }
    #steelbot-online-dot {
      width: 7px; height: 7px; background: #48bb78; border-radius: 50%;
      animation: steelbot-blink 2s infinite;
    }
    @keyframes steelbot-blink { 0%,100%{opacity:1;} 50%{opacity:0.4;} }
    #steelbot-header-status span { color: rgba(255,255,255,0.85); font-size: 12px; }
    #steelbot-header-actions { display: flex; gap: 4px; }
    .steelbot-header-btn {
      background: none; border: none; cursor: pointer;
      color: rgba(255,255,255,0.8); font-size: 18px; padding: 4px 8px;
      border-radius: 6px; transition: background 0.2s;
      display: flex; align-items: center; justify-content: center;
    }
    .steelbot-header-btn:hover { background: rgba(255,255,255,0.15); color: white; }

    /* Messages area */
    #steelbot-messages {
      flex: 1; overflow-y: auto; padding: 16px 12px;
      display: flex; flex-direction: column; gap: 12px;
      background: #f8fafc;
    }
    #steelbot-messages::-webkit-scrollbar { width: 4px; }
    #steelbot-messages::-webkit-scrollbar-track { background: transparent; }
    #steelbot-messages::-webkit-scrollbar-thumb { background: #cbd5e0; border-radius: 4px; }

    /* Message bubbles */
    .steelbot-msg { display: flex; flex-direction: column; max-width: 85%; }
    .steelbot-msg.user { align-self: flex-end; align-items: flex-end; }
    .steelbot-msg.bot  { align-self: flex-start; align-items: flex-start; }
    .steelbot-bubble {
      padding: 10px 14px; font-size: 14px; line-height: 1.5;
      word-break: break-word; white-space: pre-wrap;
    }
    .steelbot-msg.user .steelbot-bubble {
      background: ${PRIMARY_COLOR}; color: white;
      border-radius: 18px 18px 4px 18px;
    }
    .steelbot-msg.bot .steelbot-bubble {
      background: white; color: #2d3748;
      border-radius: 18px 18px 18px 4px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.08);
    }
    .steelbot-ts {
      font-size: 11px; color: #a0aec0; margin-top: 4px;
      padding: 0 4px;
    }

    /* Quick reply chips */
    #steelbot-chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px 0; }
    .steelbot-chip {
      border: 1.5px solid ${PRIMARY_COLOR}; color: ${PRIMARY_COLOR};
      background: white; border-radius: 20px;
      padding: 6px 12px; font-size: 13px; cursor: pointer;
      transition: all 0.2s; white-space: nowrap;
    }
    .steelbot-chip:hover { background: ${PRIMARY_COLOR}; color: white; }

    /* Function-call info chip */
    .steelbot-info-chip {
      background: #ebf4ff; color: #2b6cb0; border-radius: 8px;
      padding: 5px 10px; font-size: 12px; display: inline-flex;
      align-items: center; gap: 4px; margin-top: 4px;
    }

    /* CTA — Talk to team */
    .steelbot-cta-btn {
      background: #48bb78; color: white; border: none; border-radius: 10px;
      padding: 8px 14px; font-size: 13px; cursor: pointer;
      margin-top: 6px; width: 100%; text-align: center; font-weight: 600;
      transition: background 0.2s;
    }
    .steelbot-cta-btn:hover { background: #38a169; }

    /* Typing indicator */
    #steelbot-typing {
      display: none; align-items: center; gap: 4px;
      padding: 12px 14px; background: white; border-radius: 18px 18px 18px 4px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.08); width: fit-content;
    }
    #steelbot-typing.visible { display: flex; }
    .steelbot-dot {
      width: 7px; height: 7px; background: #a0aec0; border-radius: 50%;
      animation: steelbot-bounce 1.2s infinite;
    }
    .steelbot-dot:nth-child(2) { animation-delay: 0.2s; }
    .steelbot-dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes steelbot-bounce {
      0%,60%,100% { transform: translateY(0); }
      30% { transform: translateY(-6px); }
    }

    /* Input area */
    #steelbot-input-area {
      border-top: 1px solid #e2e8f0; padding: 10px 12px;
      display: flex; align-items: flex-end; gap: 8px; background: white; flex-shrink: 0;
    }
    #steelbot-input-wrap { flex: 1; position: relative; }
    #steelbot-input {
      width: 100%; border: 1.5px solid #e2e8f0; border-radius: 12px;
      padding: 10px 14px; font-size: 14px; resize: none; outline: none;
      font-family: inherit; max-height: 100px; overflow-y: auto;
      transition: border-color 0.2s; line-height: 1.4; background: #f8fafc;
      color: #2d3748;
    }
    #steelbot-input:focus { border-color: ${PRIMARY_COLOR}; background: white; }
    #steelbot-input:disabled { background: #f1f5f9; cursor: not-allowed; }
    #steelbot-char-count {
      position: absolute; bottom: -18px; right: 4px;
      font-size: 11px; color: #a0aec0; display: none;
    }
    #steelbot-send {
      width: 40px; height: 40px; border-radius: 10px;
      background: ${PRIMARY_COLOR}; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; transition: background 0.2s, transform 0.1s;
    }
    #steelbot-send:hover:not(:disabled) { background: #163d7d; }
    #steelbot-send:active:not(:disabled) { transform: scale(0.95); }
    #steelbot-send:disabled { background: #a0aec0; cursor: not-allowed; }
    #steelbot-send svg { width: 18px; height: 18px; fill: white; }

    /* Footer */
    #steelbot-footer {
      text-align: center; padding: 6px; font-size: 11px;
      color: #a0aec0; background: white; flex-shrink: 0; border-top: 1px solid #f0f4f8;
    }
    #steelbot-footer a { color: #a0aec0; text-decoration: none; }
  `;

  const styleEl = document.createElement('style');
  styleEl.id = 'steelbot-styles';
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  // ─── BUILD HTML ─────────────────────────────────────────────────────────────
  const wrapper = document.createElement('div');
  wrapper.id = 'steelbot-wrapper';
  wrapper.innerHTML = `
    <!-- Tooltip -->
    <div id="steelbot-tooltip">Hi! Ask me about steel prices 👋</div>

    <!-- Launch button -->
    <button id="steelbot-btn" title="Chat with SteelBot" aria-label="Open SteelBot chat">
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
      </svg>
      <div id="steelbot-badge"></div>
    </button>

    <!-- Chat widget -->
    <div id="steelbot-widget" role="dialog" aria-label="SteelBot Chat">

      <!-- Header -->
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

      <!-- Messages -->
      <div id="steelbot-messages" aria-live="polite">
        <!-- Messages injected here -->
        <div id="steelbot-typing">
          <div class="steelbot-dot"></div>
          <div class="steelbot-dot"></div>
          <div class="steelbot-dot"></div>
        </div>
      </div>

      <!-- Input -->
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

      <!-- Footer -->
      <div id="steelbot-footer">Powered by <a href="https://steelbazaar.com" target="_blank">SteelBazaar AI</a></div>
    </div>
  `;
  document.body.appendChild(wrapper);

  // ─── ELEMENT REFS ────────────────────────────────────────────────────────────
  const btn       = document.getElementById('steelbot-btn');
  const widget    = document.getElementById('steelbot-widget');
  const messages  = document.getElementById('steelbot-messages');
  const input     = document.getElementById('steelbot-input');
  const sendBtn   = document.getElementById('steelbot-send');
  const badge     = document.getElementById('steelbot-badge');
  const tooltip   = document.getElementById('steelbot-tooltip');
  const typing    = document.getElementById('steelbot-typing');
  const charCount = document.getElementById('steelbot-char-count');
  const closeBtn  = document.getElementById('steelbot-close');
  const minBtn    = document.getElementById('steelbot-minimize');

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
    // Keep typing indicator at bottom of message list
    messages.appendChild(typing);
    if (show) scrollToBottom();
    input.disabled = show;
    sendBtn.disabled = show;
  }

  /**
   * Append a message bubble to the chat.
   * @param {string} text
   * @param {'user'|'bot'} role
   * @param {string|null} functionCalled
   * @param {boolean} showCTA - show WhatsApp CTA button
   */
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

    // Insert before typing indicator so it stays at bottom
    messages.insertBefore(msgEl, typing);
    scrollToBottom();
  }

  function showWelcome() {
    if (welcomeShown) return;
    welcomeShown = true;

    const welcomeText =
      `Namaste! I'm SteelBot, SteelBazaar's AI assistant.\n\nI can help you with:\n• Steel prices & stock availability\n• Order tracking\n• Delivery information\n• Steel grade guidance\n\nAsk me anything in English or Hindi!`;
    appendMessage(welcomeText, 'bot');

    // Quick reply chips
    const chipsEl = document.createElement('div');
    chipsEl.id = 'steelbot-chips';
    const chips = [
      'Check steel prices',
      'Track my order',
      'Check delivery',
      'Available grades',
    ];
    chips.forEach((label) => {
      const chip = document.createElement('button');
      chip.className = 'steelbot-chip';
      chip.textContent = label;
      chip.onclick = () => {
        chipsEl.remove();
        sendMessage(label);
      };
      chipsEl.appendChild(chip);
    });
    messages.insertBefore(chipsEl, typing);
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
    // Trigger transition after display is set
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
    setTimeout(() => { widget.style.display = 'none'; }, 260);
  }

  btn.addEventListener('click', () => (isOpen ? closeWidget() : openWidget()));
  closeBtn.addEventListener('click', closeWidget);
  minBtn.addEventListener('click', closeWidget);

  // ─── SEND MESSAGE ────────────────────────────────────────────────────────────

  async function sendMessage(text) {
    const msg = (text || input.value).trim();
    if (!msg || isTyping) return;

    input.value = '';
    charCount.style.display = 'none';
    charCount.textContent = '';

    // Remove quick-reply chips after first user message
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

      if (!res.ok) {
        throw new Error(data.reply || data.message || 'Server error');
      }

      sessionId = data.sessionId;
      sessionStorage.setItem('steelbot_session', sessionId);
      botResponseCount++;

      const showCTA = botResponseCount >= 3 && botResponseCount % 3 === 0;
      setTyping(false);
      appendMessage(data.reply, 'bot', data.functionCalled, showCTA);

      if (!isOpen) {
        unreadCount++;
        updateBadge();
      }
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
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Auto-resize textarea and character counter
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 100) + 'px';

    const remaining = MAX_CHARS - input.value.length;
    if (remaining <= 100) {
      charCount.style.display = 'block';
      charCount.textContent = `${remaining} chars left`;
      charCount.style.color = remaining <= 20 ? '#e53e3e' : '#a0aec0';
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
      setTimeout(() => {
        tooltip.style.display = 'none';
      }, 5000);
    }
  }, 5000);

})();
