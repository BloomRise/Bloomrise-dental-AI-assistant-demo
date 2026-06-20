# Bloomrise Dental — AI Assistant Demo

A modern, self-contained **AI assistant for a dental clinic**, built as a portfolio
demo for **Bloomrise**. The assistant lives on the clinic's website and handles three
of the most common front-desk jobs automatically:

| Feature | What it does |
| --- | --- |
| 🦷 **FAQ bot** | Answers common patient questions (hours, pricing, insurance, services, emergencies) instantly. |
| 📅 **Appointment booking** | Walks a patient through choosing a service, day, and time, then captures their details. |
| 📋 **Lead collection** | Captures name, phone, and email for new-patient enquiries and "call me back" requests. |

## Why it matters for a clinic

- **24/7 reception** — answers patients the moment they land on the site, even after hours.
- **Fewer missed bookings** — turns website visitors into booked appointments and captured leads.
- **Less phone load** — deflects routine questions so staff focus on patients in the chair.

## Tech

- 100% **vanilla HTML / CSS / JavaScript** — no build step, no dependencies, no API keys.
- Scripted, rule-based conversation engine (intent matching + guided flows).
- Fully **responsive** and works offline — just open the file.
- Bookings and leads captured in the demo are saved to the browser and viewable in a
  built-in **"Front desk" panel** (simulating what staff would see in a real CRM).

## Run it

Just open `index.html` in any modern browser. That's it.

```
dental-clinic-bot/
├── index.html          # Landing page + chat widget
├── css/
│   └── styles.css      # Bloomrise clinical blue/teal theme
├── js/
│   ├── data.js         # Clinic info, services, FAQ knowledge base
│   └── chatbot.js      # Conversation engine (FAQ / booking / leads)
└── README.md
```

## How the assistant thinks

1. **Intent detection** — each patient message is matched against the FAQ knowledge
   base and a set of action keywords (book, prices, hours, emergency…).
2. **Guided flows** — booking and lead capture switch the bot into a short step-by-step
   flow with quick-reply buttons, so patients never get stuck.
3. **Graceful fallback** — anything unrecognised offers the patient the main options or
   a callback, so no enquiry is lost.

## Connecting it for real

In production the same front-end would point at a backend that:
- syncs available slots with the clinic's practice-management software,
- pushes captured leads into the clinic CRM / email,
- optionally swaps the scripted engine for an LLM for free-form questions.

The conversation engine is intentionally structured so an LLM can be dropped in behind
the `getBotResponse()` function with minimal changes.

---

© Bloomrise — demo project. Sample clinic content is fictional.
