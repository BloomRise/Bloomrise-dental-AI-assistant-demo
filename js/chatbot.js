/* ============================================================
   Bloomrise Dental — Conversation engine
   Handles: FAQ answering · appointment booking · lead capture
   No dependencies. Swap getBotResponse() for an LLM call to go live.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- element refs ---------- */
  const launcher   = document.getElementById("chatLauncher");
  const badge      = document.getElementById("launcherBadge");
  const win        = document.getElementById("chatWindow");
  const body       = document.getElementById("chatBody");
  const quickWrap  = document.getElementById("chatQuick");
  const form       = document.getElementById("chatForm");
  const input      = document.getElementById("chatInput");
  const closeBtn   = document.getElementById("closeChat");
  const restartBtn = document.getElementById("restartChat");
  const fdOpenBtn  = document.getElementById("openFrontdesk");
  const fdCloseBtn = document.getElementById("frontdeskClose");
  const fdOverlay  = document.getElementById("frontdeskOverlay");
  const clearBtn   = document.getElementById("clearData");

  /* ---------- conversation state ---------- */
  const STORE_KEY = "bloomrise_frontdesk";
  let flow = null;           // active multi-step flow object, or null
  let started = false;       // has the welcome been shown

  /* ============================================================
     STORAGE (simulated CRM)
     ============================================================ */
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || { appts: [], leads: [] }; }
    catch (e) { return { appts: [], leads: [] }; }
  }
  function saveStore(s) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
    refreshFrontdesk();
  }
  function addAppt(rec)  { const s = loadStore(); s.appts.push({ ...rec, at: Date.now() }); saveStore(s); }
  function addLead(rec)  { const s = loadStore(); s.leads.push({ ...rec, at: Date.now() }); saveStore(s); }

  /* ============================================================
     RENDERING
     ============================================================ */
  function scrollDown() { body.scrollTop = body.scrollHeight; }

  function addMessage(who, html, extraCardHtml) {
    const msg = document.createElement("div");
    msg.className = "msg " + who;
    const avatar = who === "bot" ? "🦷" : "🙂";
    msg.innerHTML =
      `<div class="msg-avatar">${avatar}</div>` +
      `<div class="msg-bubble">${html}${extraCardHtml || ""}</div>`;
    body.appendChild(msg);
    scrollDown();
    return msg;
  }

  function showTyping() {
    const t = document.createElement("div");
    t.className = "msg bot";
    t.id = "typingRow";
    t.innerHTML = `<div class="msg-avatar">🦷</div><div class="msg-bubble"><span class="typing"><span></span><span></span><span></span></span></div>`;
    body.appendChild(t);
    scrollDown();
  }
  function removeTyping() { const t = document.getElementById("typingRow"); if (t) t.remove(); }

  /* bot speaks with a realistic typing delay */
  function botSay(html, cardHtml, delay) {
    showTyping();
    return new Promise((resolve) => {
      setTimeout(() => {
        removeTyping();
        addMessage("bot", html, cardHtml);
        resolve();
      }, delay || Math.min(1100, 350 + html.length * 7));
    });
  }

  /* render quick-reply buttons; each = {label, value} */
  function setQuickReplies(options) {
    quickWrap.innerHTML = "";
    (options || []).forEach((opt) => {
      const b = document.createElement("button");
      b.className = "quick-btn";
      b.type = "button";
      b.textContent = opt.label;
      b.addEventListener("click", () => handleUserInput(opt.value, opt.label));
      quickWrap.appendChild(b);
    });
  }
  function clearQuickReplies() { quickWrap.innerHTML = ""; }

  /* default quick replies shown when idle */
  function defaultQuickReplies() {
    setQuickReplies([
      { label: "📅 Book a visit", value: "book" },
      { label: "💲 Prices", value: "prices" },
      { label: "🕗 Opening hours", value: "hours" },
      { label: "🚨 Emergency", value: "emergency" }
    ]);
  }

  /* ============================================================
     INTENT DETECTION
     ============================================================ */
  function detectAction(text) {
    const t = text.toLowerCase();
    if (/\b(book|appointment|schedule|reserve|slot|see (the|a) dentist|come in)\b/.test(t)) return "book";
    if (/\b(call ?back|callback|contact me|reach me|leave (my )?details|get in touch|someone call)\b/.test(t)) return "lead";
    if (/\b(human|reception|staff|real person|talk to someone)\b/.test(t)) return "lead";
    return null;
  }

  function matchFAQ(text) {
    const t = " " + text.toLowerCase() + " ";
    let best = null, bestScore = 0;
    FAQ.forEach((entry) => {
      let score = 0;
      entry.keywords.forEach((kw) => { if (t.includes(kw)) score += kw.length > 4 ? 2 : 1; });
      if (score > bestScore) { bestScore = score; best = entry; }
    });
    return bestScore >= 1 ? best : null;
  }

  /* ============================================================
     MAIN RESPONSE ROUTER
     ============================================================ */
  async function getBotResponse(text) {
    // 1. If we're mid-flow, let the flow handle it
    if (flow) { await flow.handle(text); return; }

    // 2. Action intents (booking / lead)
    const action = detectAction(text);
    if (action === "book") { return startBooking(); }
    if (action === "lead") { return startLead(); }

    // 3. FAQ knowledge base
    const faq = matchFAQ(text);
    if (faq) {
      await botSay(faq.answer);
      // contextual follow-up buttons
      if (faq.id === "emergency") {
        setQuickReplies([{ label: "🚨 Book emergency visit", value: "book" }, { label: "📞 Request a callback", value: "lead" }]);
      } else if (["pricing","whitening","braces","implants","kids","services","newpatient"].includes(faq.id)) {
        setQuickReplies([{ label: "📅 Book an appointment", value: "book" }, { label: "💬 Ask something else", value: "menu" }]);
      } else {
        defaultQuickReplies();
      }
      return;
    }

    // 4. Greetings / menu
    if (/\b(hi|hello|hey|good (morning|afternoon|evening)|yo)\b/.test(text.toLowerCase())) {
      await botSay("Hello! 👋 How can I help with your smile today?");
      defaultQuickReplies();
      return;
    }
    if (text.toLowerCase() === "menu" || /\b(help|options|what can you)\b/.test(text.toLowerCase())) {
      await botSay("I can help you with a few things — just pick one:");
      defaultQuickReplies();
      return;
    }
    if (/\b(thank|thanks|cheers|ta)\b/.test(text.toLowerCase())) {
      await botSay("You're very welcome! 😊 Anything else I can help with?");
      defaultQuickReplies();
      return;
    }

    // 5. Fallback
    await botSay("I'm not totally sure about that one, but I can help you <strong>book a visit</strong>, share <strong>prices &amp; services</strong>, or have the team <strong>call you back</strong>. What would you like?");
    setQuickReplies([
      { label: "📅 Book a visit", value: "book" },
      { label: "💲 Prices", value: "prices" },
      { label: "📞 Request a callback", value: "lead" }
    ]);
  }

  /* ============================================================
     FLOW: APPOINTMENT BOOKING
     ============================================================ */
  function startBooking() {
    const data = {};
    flow = {
      step: "service",
      async handle(text) {
        const t = text.trim();
        switch (this.step) {
          case "service": {
            const svc = SERVICES.find(s => s.id === t) ||
                        SERVICES.find(s => t.toLowerCase().includes(s.label.toLowerCase().split(" ")[0]));
            if (!svc) { await botSay("Which treatment would you like? Tap one below 👇"); return askService(); }
            data.service = svc;
            this.step = "day";
            await botSay(`Great choice — <strong>${svc.label}</strong> (${svc.price}, ${svc.duration}). Which day suits you?`);
            setQuickReplies(BOOKING_DAYS.map(d => ({ label: d, value: d })));
            return;
          }
          case "day": {
            data.day = t;
            this.step = "time";
            await botSay(`Perfect — <strong>${t}</strong>. And what time works best?`);
            setQuickReplies(BOOKING_TIMES.map(tm => ({ label: tm, value: tm })));
            return;
          }
          case "time": {
            data.time = t;
            this.step = "name";
            clearQuickReplies();
            await botSay(`You're booking <strong>${data.service.label}</strong> on <strong>${data.day} at ${t}</strong>. ✅<br>Let's grab your details — what's your <strong>full name</strong>?`);
            return;
          }
          case "name": {
            if (t.length < 2) { await botSay("Could you share your full name so we know who to expect? 🙂"); return; }
            data.name = t;
            this.step = "phone";
            await botSay(`Thanks, ${t.split(" ")[0]}! What's the best <strong>phone number</strong> to reach you?`);
            return;
          }
          case "phone": {
            if (!isValidPhone(t)) { await botSay("That doesn't look quite right — please enter a phone number (e.g. 555 012 3456). 📱"); return; }
            data.phone = t;
            this.step = "email";
            await botSay("Almost done — what <strong>email</strong> should we send the confirmation to? <em>(or type 'skip')</em>");
            return;
          }
          case "email": {
            if (t.toLowerCase() !== "skip" && !isValidEmail(t)) { await botSay("Hmm, that email looks off — please re-enter it, or type 'skip'. ✉️"); return; }
            data.email = t.toLowerCase() === "skip" ? "—" : t;
            // commit
            addAppt({ service: data.service.label, day: data.day, time: data.time, name: data.name, phone: data.phone, email: data.email });
            const card =
              `<div class="msg-card">
                 <div><span>Treatment</span><span>${data.service.label}</span></div>
                 <div><span>When</span><span>${data.day}, ${data.time}</span></div>
                 <div><span>Name</span><span>${esc(data.name)}</span></div>
                 <div><span>Phone</span><span>${esc(data.phone)}</span></div>
               </div>`;
            await botSay(`🎉 <strong>You're booked in!</strong> Here's your summary:`, card);
            await botSay(`We've sent a confirmation${data.email !== "—" ? ` to <strong>${esc(data.email)}</strong>` : ""} and the team will see you then. Need anything else?`);
            flow = null;
            defaultQuickReplies();
            return;
          }
        }
      }
    };
    // kick off
    (async () => {
      await botSay("Wonderful — let's book your visit. 📅 Which treatment is this for?");
      askService();
    })();

    function askService() {
      setQuickReplies(SERVICES.map(s => ({ label: `${s.emoji} ${s.label}`, value: s.id })));
    }
  }

  /* ============================================================
     FLOW: LEAD COLLECTION (callback request)
     ============================================================ */
  function startLead() {
    const data = {};
    flow = {
      step: "name",
      async handle(text) {
        const t = text.trim();
        switch (this.step) {
          case "name": {
            if (t.length < 2) { await botSay("Sure! Who should we ask for — your <strong>full name</strong>?"); return; }
            data.name = t;
            this.step = "phone";
            await botSay(`Thanks, ${t.split(" ")[0]}. What's the best <strong>phone number</strong> for our team to call?`);
            return;
          }
          case "phone": {
            if (!isValidPhone(t)) { await botSay("Please enter a valid phone number so we can reach you. 📱"); return; }
            data.phone = t;
            this.step = "reason";
            await botSay("Got it. Briefly, <strong>what's it about?</strong> (e.g. new patient, whitening, a question)");
            return;
          }
          case "reason": {
            data.reason = t;
            addLead({ name: data.name, phone: data.phone, reason: data.reason });
            const card =
              `<div class="msg-card">
                 <div><span>Name</span><span>${esc(data.name)}</span></div>
                 <div><span>Phone</span><span>${esc(data.phone)}</span></div>
                 <div><span>About</span><span>${esc(data.reason)}</span></div>
               </div>`;
            await botSay("✅ <strong>All set — thank you!</strong> Our team will call you back shortly.", card);
            await botSay("Is there anything else I can help with in the meantime?");
            flow = null;
            defaultQuickReplies();
            return;
          }
        }
      }
    };
    (async () => {
      await botSay("No problem — I'll have a team member call you back. 📞 First, what's your <strong>name</strong>?");
      clearQuickReplies();
    })();
  }

  /* ============================================================
     VALIDATION HELPERS
     ============================================================ */
  function isValidPhone(s) { return (s.replace(/[^\d]/g, "").length >= 7); }
  function isValidEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;" }[c])); }

  /* ============================================================
     USER INPUT HANDLING
     ============================================================ */
  function handleUserInput(value, displayLabel) {
    const shown = displayLabel || value;
    addMessage("user", esc(shown));
    clearQuickReplies();
    // normalise common quick-reply aliases to intents
    let v = value;
    if (v === "prices") v = "how much do treatments cost";
    if (v === "hours")  v = "what are your opening hours";
    if (v === "menu")   v = "menu";
    getBotResponse(v);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    addMessage("user", esc(text));
    clearQuickReplies();
    getBotResponse(text);
  });

  /* ============================================================
     WELCOME
     ============================================================ */
  async function welcome() {
    if (started) return;
    started = true;
    await botSay(`Hi, I'm <strong>Rise</strong> — the Bloomrise Dental assistant. 🦷 I can answer questions, share prices, or book your visit. How can I help?`);
    defaultQuickReplies();
  }

  /* ============================================================
     OPEN / CLOSE / RESTART
     ============================================================ */
  function openChat(intent) {
    win.hidden = false;
    launcher.style.display = "none";
    badge.hidden = true;
    welcome().then(() => {
      if (intent === "book") setTimeout(() => handleUserInput("book", "📅 Book a visit"), 400);
      else if (intent === "lead") setTimeout(() => handleUserInput("lead", "📞 Request a callback"), 400);
    });
    setTimeout(() => input.focus(), 300);
  }
  function closeChat() { win.hidden = true; launcher.style.display = "grid"; }
  function restartChat() {
    body.innerHTML = ""; clearQuickReplies(); flow = null; started = false; welcome();
  }

  launcher.addEventListener("click", () => openChat());
  closeBtn.addEventListener("click", closeChat);
  restartBtn.addEventListener("click", restartChat);

  // any element with [data-open-chat] opens the widget (and optional intent)
  document.querySelectorAll("[data-open-chat]").forEach((el) => {
    el.addEventListener("click", () => openChat(el.getAttribute("data-intent")));
  });

  /* show a teaser badge after a moment to invite engagement */
  setTimeout(() => { if (win.hidden) badge.hidden = false; }, 6000);

  /* ============================================================
     FRONT-DESK PANEL
     ============================================================ */
  function timeAgo(ts) {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return m + "m ago";
    const h = Math.round(m / 60); return h + "h ago";
  }
  function refreshFrontdesk() {
    const s = loadStore();
    const apptList = document.getElementById("apptList");
    const leadList = document.getElementById("leadList");
    document.getElementById("apptCount").textContent = s.appts.length;
    document.getElementById("leadCount").textContent = s.leads.length;

    apptList.innerHTML = s.appts.length ? s.appts.slice().reverse().map(a =>
      `<div class="record">
         <strong>${esc(a.name)}</strong> — ${esc(a.service)}
         <div class="meta">${esc(a.day)}, ${esc(a.time)} · 📱 ${esc(a.phone)}</div>
         <span class="tag">${timeAgo(a.at)}</span>
       </div>`).join("") : `<p class="empty-note">No appointments yet — book one through the chat to see it appear here.</p>`;

    leadList.innerHTML = s.leads.length ? s.leads.slice().reverse().map(l =>
      `<div class="record">
         <strong>${esc(l.name)}</strong>
         <div class="meta">📱 ${esc(l.phone)} · ${esc(l.reason)}</div>
         <span class="tag">${timeAgo(l.at)}</span>
       </div>`).join("") : `<p class="empty-note">No leads yet — try "request a callback" in the chat.</p>`;
  }
  fdOpenBtn.addEventListener("click", () => { refreshFrontdesk(); fdOverlay.hidden = false; });
  fdCloseBtn.addEventListener("click", () => { fdOverlay.hidden = true; });
  fdOverlay.addEventListener("click", (e) => { if (e.target === fdOverlay) fdOverlay.hidden = true; });
  clearBtn.addEventListener("click", () => { localStorage.removeItem(STORE_KEY); refreshFrontdesk(); });

  /* ============================================================
     BUILD FAQ SECTION FROM KNOWLEDGE BASE
     ============================================================ */
  const faqDisplay = [
    { q: "What are your opening hours?", id: "hours" },
    { q: "Do you accept my insurance?", id: "insurance" },
    { q: "How much do treatments cost?", id: "pricing" },
    { q: "Do you offer emergency appointments?", id: "emergency" },
    { q: "Do you treat children?", id: "kids" },
    { q: "I'm nervous about the dentist — can you help?", id: "nervous" }
  ];
  const faqGrid = document.getElementById("faqGrid");
  if (faqGrid) {
    faqGrid.innerHTML = faqDisplay.map(item => {
      const entry = FAQ.find(f => f.id === item.id);
      return `<details class="faq-item"><summary>${item.q}</summary><p>${entry ? entry.answer : ""}</p></details>`;
    }).join("");
  }

  /* initial paint */
  refreshFrontdesk();
})();
