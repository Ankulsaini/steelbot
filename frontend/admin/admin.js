/**
 * admin.js — SteelBot Admin Dashboard
 * Handles auth, data fetching from /api/admin/*, chart rendering, and
 * conversation browsing. Auto-refreshes every 30 seconds.
 */

(function () {
  'use strict';

  const API_BASE = ''; // Same origin — admin served from /admin by server.js
  let adminToken = sessionStorage.getItem('steelbot_admin_token') || '';
  let fnChart = null;
  let refreshInterval = null;
  let refreshCountdown = 30;
  let allConversations = [];

  // ─── DOM REFS ───────────────────────────────────────────────────────────────
  const authOverlay  = document.getElementById('auth-overlay');
  const dashboard    = document.getElementById('dashboard');
  const tokenInput   = document.getElementById('token-input');
  const tokenSubmit  = document.getElementById('token-submit');
  const authError    = document.getElementById('auth-error');
  const lastUpdated  = document.getElementById('last-updated');
  const convoList    = document.getElementById('conversations-list');
  const convoDetail  = document.getElementById('convo-detail');
  const convoMeta    = document.getElementById('convo-detail-meta');
  const convoMsgs    = document.getElementById('convo-detail-messages');
  const convoSearch  = document.getElementById('convo-search');
  const closeDetail  = document.getElementById('close-detail');
  const refreshBtn   = document.getElementById('manual-refresh');
  const logoutBtn    = document.getElementById('logout-btn');
  const countdown    = document.getElementById('refresh-countdown');

  // ─── AUTH ────────────────────────────────────────────────────────────────────

  async function tryAuth(token) {
    try {
      const res = await fetch(`${API_BASE}/api/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  tokenSubmit.addEventListener('click', async () => {
    const token = tokenInput.value.trim();
    if (!token) return;
    tokenSubmit.textContent = 'Checking...';
    tokenSubmit.disabled = true;

    const ok = await tryAuth(token);
    if (ok) {
      adminToken = token;
      sessionStorage.setItem('steelbot_admin_token', token);
      authOverlay.classList.add('hidden');
      dashboard.classList.remove('hidden');
      startDashboard();
    } else {
      authError.classList.remove('hidden');
      tokenSubmit.textContent = 'Access Dashboard';
      tokenSubmit.disabled = false;
    }
  });

  tokenInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') tokenSubmit.click();
  });

  logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('steelbot_admin_token');
    location.reload();
  });

  // Auto-login if token saved in session
  if (adminToken) {
    tryAuth(adminToken).then((ok) => {
      if (ok) {
        authOverlay.classList.add('hidden');
        dashboard.classList.remove('hidden');
        startDashboard();
      }
    });
  }

  // ─── NAVIGATION ──────────────────────────────────────────────────────────────

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.dataset.section;
      document.querySelectorAll('.nav-link').forEach((l) => l.classList.remove('active'));
      document.querySelectorAll('.section').forEach((s) => s.classList.remove('active'));
      link.classList.add('active');
      document.getElementById(`section-${section}`).classList.add('active');
      if (section === 'conversations') renderConvoList(allConversations);
    });
  });

  // ─── DATA FETCHING ───────────────────────────────────────────────────────────

  async function apiFetch(path) {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  }

  async function loadStats() {
    const { data } = await apiFetch('/api/admin/stats');
    document.getElementById('stat-convos-today').textContent = data.total_conversations_today ?? 0;
    document.getElementById('stat-messages').textContent = data.total_messages ?? 0;
    document.getElementById('stat-all-time').textContent = data.total_conversations_all_time ?? 0;
    const fnTotal = Object.values(data.function_call_breakdown || {}).reduce((a, b) => a + b, 0);
    document.getElementById('stat-functions').textContent = fnTotal;

    renderFnChart(data.function_call_breakdown || {});
    renderTopQuestions(data.top_questions || []);
  }

  async function loadConversations() {
    const { data } = await apiFetch('/api/admin/conversations');
    allConversations = data || [];
    renderConvoList(allConversations);
  }

  async function loadAll() {
    try {
      await Promise.all([loadStats(), loadConversations()]);
      lastUpdated.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
    } catch (err) {
      lastUpdated.textContent = `Update failed: ${err.message}`;
    }
  }

  // ─── CHARTS ──────────────────────────────────────────────────────────────────

  const FN_LABELS = {
    search_products: 'Stock Search',
    get_price:       'Price Lookup',
    track_order:     'Order Track',
    check_delivery:  'Delivery Check',
    get_all_grades:  'Grades List',
  };

  function renderFnChart(breakdown) {
    const labels = Object.keys(breakdown).map((k) => FN_LABELS[k] || k);
    const values = Object.values(breakdown);
    const colors = ['#1a4fa0', '#48bb78', '#ed8936', '#9f7aea', '#e53e3e'];

    if (fnChart) fnChart.destroy();

    const ctx = document.getElementById('fn-chart').getContext('2d');
    fnChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels.length ? labels : ['No data yet'],
        datasets: [{
          data: values.length ? values : [1],
          backgroundColor: colors,
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { font: { size: 12 }, padding: 14 } },
        },
      },
    });
  }

  function renderTopQuestions(questions) {
    const el = document.getElementById('top-questions-list');
    if (!questions.length) {
      el.innerHTML = '<div style="color:#a0aec0;font-size:13px;padding:20px 0;">No questions yet.</div>';
      return;
    }
    el.innerHTML = questions
      .map(
        (q) => `<div class="top-q-item">
          <div class="top-q-text" title="${escHtml(q.question)}">${escHtml(q.question)}</div>
          <div class="top-q-count">${q.count}</div>
        </div>`
      )
      .join('');
  }

  // ─── CONVERSATIONS LIST ───────────────────────────────────────────────────────

  function renderConvoList(convos) {
    if (!convos.length) {
      convoList.innerHTML = '<div class="loading-msg">No conversations yet.</div>';
      return;
    }
    convoList.innerHTML = convos
      .map(
        (c) => `<div class="convo-item" data-session="${escHtml(c.sessionId)}">
          <div class="convo-session">Session: ${escHtml(c.sessionId.substring(0, 8))}…</div>
          <div class="convo-preview">${escHtml(c.lastMessage || 'No messages')}</div>
          <div class="convo-meta">
            <span>${c.messageCount} messages</span>
            <span>${new Date(c.lastActivityAt).toLocaleString()}</span>
          </div>
        </div>`
      )
      .join('');

    convoList.querySelectorAll('.convo-item').forEach((item) => {
      item.addEventListener('click', () => loadConvoDetail(item.dataset.session));
    });
  }

  async function loadConvoDetail(sessionId) {
    convoList.querySelectorAll('.convo-item').forEach((el) => el.classList.remove('selected'));
    convoList.querySelector(`[data-session="${sessionId}"]`)?.classList.add('selected');

    try {
      const { data } = await apiFetch(`/api/admin/conversations/${sessionId}`);
      convoMeta.textContent = `Session ${sessionId.substring(0, 8)}… · ${data.messageCount} messages · Started ${new Date(data.startedAt).toLocaleString()}`;
      convoMsgs.innerHTML = data.messages
        .map((m) => {
          const isUser = m.role === 'user';
          const fnTag  = m.functionCalled ? `<div class="fn-tag">fn: ${m.functionCalled}</div>` : '';
          return `<div class="admin-msg ${m.role}">
            <div class="admin-bubble">${escHtml(m.content)}</div>
            ${fnTag}
            <div class="admin-msg-meta">${isUser ? 'User' : 'SteelBot'} · ${new Date(m.timestamp).toLocaleTimeString()}</div>
          </div>`;
        })
        .join('');
      convoDetail.classList.remove('hidden');
      convoDetail.classList.add('visible');
      convoMsgs.scrollTop = convoMsgs.scrollHeight;
    } catch (err) {
      convoMeta.textContent = 'Failed to load conversation.';
    }
  }

  closeDetail.addEventListener('click', () => {
    convoDetail.classList.add('hidden');
    convoDetail.classList.remove('visible');
    convoList.querySelectorAll('.convo-item').forEach((el) => el.classList.remove('selected'));
  });

  // Conversation search filter
  convoSearch.addEventListener('input', () => {
    const q = convoSearch.value.toLowerCase();
    const filtered = allConversations.filter(
      (c) => c.sessionId.toLowerCase().includes(q) || c.lastMessage.toLowerCase().includes(q)
    );
    renderConvoList(filtered);
  });

  // ─── AUTO-REFRESH ─────────────────────────────────────────────────────────────

  function startDashboard() {
    loadAll();

    refreshInterval = setInterval(() => {
      refreshCountdown--;
      countdown.textContent = `${refreshCountdown}s`;
      if (refreshCountdown <= 0) {
        refreshCountdown = 30;
        loadAll();
      }
    }, 1000);
  }

  refreshBtn.addEventListener('click', () => {
    refreshCountdown = 30;
    loadAll();
  });

  // ─── UTILS ────────────────────────────────────────────────────────────────────

  function escHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

})();
