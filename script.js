function toggleMenu() {
  const nav = document.getElementById('nav-links');
  const hamburger = document.querySelector('.hamburger');
  nav.classList.toggle('active');
  if (hamburger) hamburger.classList.toggle('active');
}

function contact() {
  window.location.href = 'contact.html';
}

// Close mobile menu when clicking a link
document.querySelectorAll('#nav-links a').forEach(function (link) {
  link.addEventListener('click', function () {
    const nav = document.getElementById('nav-links');
    const hamburger = document.querySelector('.hamburger');
    if (nav.classList.contains('active')) {
      nav.classList.remove('active');
      if (hamburger) hamburger.classList.remove('active');
    }
  });
});

// Scroll-triggered animations
function initScrollAnimations() {
  const animated = document.querySelectorAll('.animate-in, .stagger-children');
  if (!animated.length) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  animated.forEach(function (el) {
    observer.observe(el);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollAnimations);
} else {
  initScrollAnimations();
}

// Floating AI chat widget (frontend simulation — no API calls)
function initAIChatWidget() {
  if (document.querySelector('.ai-chat')) return;

  const root = document.createElement('div');
  root.className = 'ai-chat';
  root.innerHTML = `
    <button class="ai-chat__fab" type="button" aria-label="Open farm produce chat">
      <span class="ai-chat__fab-dot" aria-hidden="true"></span>
      <span class="ai-chat__fab-label">Ask about produce</span>
    </button>
    <div class="ai-chat__panel" role="dialog" aria-label="Farm produce chat" aria-modal="false">
      <div class="ai-chat__header">
        <div class="ai-chat__title">
          <strong>Ixopo Fresh Farms Assistant</strong>
          <span>Ask about produce availability (demo)</span>
        </div>
        <button class="ai-chat__close" type="button" aria-label="Close chat">Close</button>
      </div>
      <div class="ai-chat__messages" aria-live="polite"></div>
      <div class="ai-chat__quick" aria-label="Quick questions"></div>
      <form class="ai-chat__composer" autocomplete="off">
        <input class="ai-chat__input" type="text" placeholder="e.g. Is butternut available this week?" aria-label="Type your question" />
        <button class="ai-chat__send" type="submit">Send</button>
      </form>
    </div>
  `;

  document.body.appendChild(root);

  const fab = root.querySelector('.ai-chat__fab');
  const panel = root.querySelector('.ai-chat__panel');
  const closeBtn = root.querySelector('.ai-chat__close');
  const messages = root.querySelector('.ai-chat__messages');
  const quick = root.querySelector('.ai-chat__quick');
  const form = root.querySelector('.ai-chat__composer');
  const input = root.querySelector('.ai-chat__input');
  const sendBtn = root.querySelector('.ai-chat__send');

  const STORAGE_KEY = 'ixopo_ai_chat_v1';
  const QUICK_PROMPTS = [
    'What produce is available right now?',
    'Do you have butternut available?',
    'Can I order cabbage in bulk?',
    'How do I place an order?'
  ];

  function setOpen(open) {
    root.classList.toggle('open', open);
    if (open) {
      setTimeout(function () {
        input && input.focus();
        messages && (messages.scrollTop = messages.scrollHeight);
      }, 80);
    }
  }

  function addBubble(role, text) {
    const row = document.createElement('div');
    row.className = 'ai-chat__row ' + role;
    const bubble = document.createElement('div');
    bubble.className = 'ai-chat__bubble';
    bubble.textContent = text;
    row.appendChild(bubble);
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
  }

  function saveHistory() {
    const rows = Array.from(messages.querySelectorAll('.ai-chat__row'));
    const history = rows.slice(-30).map(function (r) {
      const isUser = r.classList.contains('user');
      const bubble = r.querySelector('.ai-chat__bubble');
      return { role: isUser ? 'user' : 'bot', text: bubble ? bubble.textContent : '' };
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      // ignore storage failures
    }
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const history = JSON.parse(raw);
      if (!Array.isArray(history) || history.length === 0) return false;
      history.forEach(function (m) {
        addBubble(m.role === 'user' ? 'user' : 'bot', String(m.text || ''));
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function respond(userText) {
    const t = normalize(userText);
    const mentions = {
      butternut: /\b(butternut|butter nut)\b/.test(t),
      cabbage: /\b(cabbage)\b/.test(t),
      spinach: /\b(spinach)\b/.test(t),
      seasonal: /\b(seasonal|vegetable|veg|veggies)\b/.test(t)
    };

    const wantsAvailability = /\b(available|availability|in stock|stock|have you got|do you have|this week|today|now)\b/.test(t);
    const wantsPrice = /\b(price|cost|how much|rate)\b/.test(t);
    const wantsBulk = /\b(bulk|wholesale|wholesaler|tons|tonnes|pallet|crate)\b/.test(t);
    const wantsOrder = /\b(order|buy|purchase|deliver|delivery|collection|pickup|pick up)\b/.test(t);
    const wantsContact = /\b(contact|call|phone|email|whatsapp)\b/.test(t);

    const salesPhone = '+27 63 380 7030';
    const salesEmail = 'sales@ixopofreshfarms.co.za';

    // Core simulated inventory guidance (demo)
    const availabilityLine = function (crop) {
      if (crop === 'butternut') return 'Butternut: Typically available for bulk orders during harvest. For exact quantities and dates, please share your required volume and delivery area.';
      if (crop === 'cabbage') return 'Cabbage: Usually available for commercial supply. Tell me your quantity (e.g. bags/crates/tons) and preferred week.';
      if (crop === 'spinach') return 'Spinach: Often available as a fast-moving item. Let me know if you need weekly supply and your packaging preference.';
      return 'Seasonal vegetables: Availability changes by season. Tell me what vegetable you need and the week you want delivery.';
    };

    // Decide answer
    let answer = '';

    if (wantsPrice) {
      answer =
        "Pricing varies by season, grade and volume. For a quick quote, tell me:\n" +
        "- Produce item\n" +
        "- Quantity (bulk/wholesale)\n" +
        "- Delivery town / collection\n" +
        `You can also contact Sales: ${salesPhone} or ${salesEmail}.`;
    } else if (mentions.butternut || mentions.cabbage || mentions.spinach || mentions.seasonal) {
      const lines = [];
      if (mentions.butternut) lines.push(availabilityLine('butternut'));
      if (mentions.cabbage) lines.push(availabilityLine('cabbage'));
      if (mentions.spinach) lines.push(availabilityLine('spinach'));
      if (mentions.seasonal && !mentions.butternut && !mentions.cabbage && !mentions.spinach) lines.push(availabilityLine('seasonal'));

      if (!wantsAvailability && !wantsOrder && !wantsBulk) {
        lines.push('Are you asking about availability, bulk supply, or delivery/collection?');
      } else {
        lines.push('If you share your quantity and timing, I can guide you on the best option (demo).');
      }

      answer = lines.join('\n');
    } else if (wantsOrder || wantsBulk) {
      answer =
        "To place a bulk order (demo), please share:\n" +
        "- Produce item(s)\n" +
        "- Quantity\n" +
        "- Delivery town / collection\n" +
        "- Preferred date/week\n" +
        `For fastest response, contact Sales: ${salesPhone} or ${salesEmail}.`;
    } else if (wantsContact) {
      answer = `You can reach our Sales & Admin team on ${salesPhone} or email ${salesEmail}.`;
    } else {
      answer =
        "I can help with produce availability (demo). Try asking:\n" +
        '- \"Do you have butternut available?\"\n' +
        '- \"Can I order cabbage in bulk?\"\n' +
        '- \"What seasonal vegetables are available?\"';
    }

    // Small simulated delay for realism
    sendBtn.disabled = true;
    setTimeout(function () {
      addBubble('bot', answer);
      sendBtn.disabled = false;
      saveHistory();
    }, 450);
  }

  function send(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return;
    addBubble('user', trimmed);
    saveHistory();
    respond(trimmed);
  }

  function renderQuickPrompts() {
    quick.innerHTML = '';
    QUICK_PROMPTS.forEach(function (p) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'ai-chat__chip';
      chip.textContent = p;
      chip.addEventListener('click', function () {
        setOpen(true);
        send(p);
      });
      quick.appendChild(chip);
    });
  }

  // Events
  fab.addEventListener('click', function () {
    setOpen(!root.classList.contains('open'));
  });

  closeBtn.addEventListener('click', function () {
    setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('open')) setOpen(false);
  });

  document.addEventListener('click', function (e) {
    if (!root.classList.contains('open')) return;
    if (!panel.contains(e.target) && !fab.contains(e.target)) setOpen(false);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const value = input.value;
    input.value = '';
    send(value);
  });

  // Init content
  renderQuickPrompts();

  const hadHistory = loadHistory();
  if (!hadHistory) {
    addBubble(
      'bot',
      "Hi! I’m the Ixopo Fresh Farms assistant (demo). Ask me about produce availability like butternut, cabbage, spinach, or seasonal vegetables."
    );
    saveHistory();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAIChatWidget);
} else {
  initAIChatWidget();
}
