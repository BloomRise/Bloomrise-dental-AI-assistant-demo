/* ============================================================
   Bloomrise Dental — Clinic data & FAQ knowledge base
   Edit this file to retrain the assistant for a real clinic.
   ============================================================ */

const CLINIC = {
  name: "Bloomrise Dental",
  phone: "(555) 012-3456",
  email: "hello@bloomrisedental.com",
  address: "123 Blossom Avenue, Springvale",
  hours: {
    "Mon–Fri": "8:00 AM – 6:00 PM",
    "Saturday": "9:00 AM – 2:00 PM",
    "Sunday": "Closed"
  }
};

/* Services offered (used in the booking flow) */
const SERVICES = [
  { id: "checkup",    label: "Check-up & Clean",   emoji: "🪥", price: "from $89",    duration: "45 min" },
  { id: "whitening",  label: "Teeth Whitening",    emoji: "✨", price: "from $249",   duration: "60 min" },
  { id: "implant",    label: "Implants & Crowns",  emoji: "🦷", price: "from $1,200", duration: "60 min" },
  { id: "braces",     label: "Invisible Braces",   emoji: "😬", price: "from $2,900", duration: "30 min consult" },
  { id: "emergency",  label: "Emergency Visit",    emoji: "🚨", price: "same-day",    duration: "30 min" },
  { id: "kids",       label: "Kids' Dentistry",    emoji: "👶", price: "from $69",    duration: "30 min" }
];

/* FAQ knowledge base — each entry has keywords + an answer.
   The bot scores incoming messages against these keywords. */
const FAQ = [
  {
    id: "hours",
    keywords: ["hour", "open", "close", "timing", "time", "when are you", "today", "weekend", "saturday", "sunday"],
    answer: "We're open <strong>Mon–Fri 8am–6pm</strong> and <strong>Sat 9am–2pm</strong>. We're closed on Sundays. 🕗"
  },
  {
    id: "location",
    keywords: ["where", "location", "address", "find you", "parking", "directions", "located"],
    answer: "You'll find us at <strong>123 Blossom Avenue, Springvale</strong> — free patient parking out front. 📍"
  },
  {
    id: "insurance",
    keywords: ["insurance", "insured", "cover", "claim", "hmo", "ppo", "medicare", "medicaid", "plan"],
    answer: "We accept <strong>most major insurance plans</strong> and handle the claim paperwork for you. Tell me your provider when you book and we'll verify your cover. 🛡️"
  },
  {
    id: "pricing",
    keywords: ["price", "cost", "how much", "fee", "expensive", "afford", "payment", "instalment", "finance"],
    answer: "Here's a quick guide:<ul><li>🪥 Check-up & clean — <strong>from $89</strong></li><li>✨ Whitening — <strong>from $249</strong></li><li>🦷 Implants & crowns — <strong>from $1,200</strong></li><li>😬 Invisible braces — <strong>from $2,900</strong></li></ul>Flexible payment plans are available. Want a personalised quote?"
  },
  {
    id: "emergency",
    keywords: ["emergency", "pain", "hurt", "ache", "broken", "knocked", "bleeding", "swelling", "urgent", "toothache"],
    answer: "I'm sorry you're in pain. 😟 We keep <strong>same-day emergency slots</strong> open every day. For severe bleeding or trauma, please call us now on <strong>(555) 012-3456</strong>. Would you like me to book an emergency visit?"
  },
  {
    id: "services",
    keywords: ["service", "offer", "do you do", "treatment", "what can", "procedure"],
    answer: "We offer check-ups & hygiene, teeth whitening, implants & crowns, invisible braces, emergency care and kids' dentistry. Anything in particular you're interested in? 🦷"
  },
  {
    id: "whitening",
    keywords: ["whiten", "white", "bright", "stain", "yellow"],
    answer: "Our <strong>professional whitening</strong> brightens teeth several shades in about an hour, safely. It starts at <strong>$249</strong>. Want to book a whitening session? ✨"
  },
  {
    id: "braces",
    keywords: ["brace", "align", "invisalign", "straight", "crooked", "aligner"],
    answer: "We offer discreet <strong>clear aligners</strong> custom-made to straighten your smile, from <strong>$2,900</strong>, including a free consult. Shall I book your consultation? 😬"
  },
  {
    id: "implants",
    keywords: ["implant", "missing tooth", "missing teeth", "crown", "denture", "gap"],
    answer: "<strong>Implants & crowns</strong> give you natural-looking, long-lasting replacements for missing teeth, from <strong>$1,200</strong>. A consult lets us plan the best option for you."
  },
  {
    id: "kids",
    keywords: ["kid", "child", "children", "son", "daughter", "baby", "toddler", "family"],
    answer: "We love treating little smiles! 👶 Our <strong>kids' check-ups</strong> start at <strong>$69</strong> in a friendly, gentle setting. Want to book one in?"
  },
  {
    id: "nervous",
    keywords: ["nervous", "scared", "afraid", "anxiety", "anxious", "phobia", "gentle", "sedation"],
    answer: "You're in good hands. 💙 Our team specialises in <strong>gentle, anxiety-friendly care</strong>, with sedation options available. We'll go at your pace."
  },
  {
    id: "newpatient",
    keywords: ["new patient", "first visit", "first time", "register", "sign up", "join"],
    answer: "Welcome! 🌸 New patients get a thorough first exam and a tailored care plan. I can book your first visit or take your details so the team can reach out — which would you prefer?"
  },
  {
    id: "contact",
    keywords: ["phone", "call", "number", "contact", "email", "reach", "speak"],
    answer: `You can reach us on <strong>${CLINIC.phone}</strong> or <strong>${CLINIC.email}</strong>. Prefer a callback? I can take your details. 📞`
  }
];

/* Available appointment days/times for the demo booking flow */
const BOOKING_DAYS = ["Tomorrow", "This Saturday", "Next Monday", "Next Tuesday"];
const BOOKING_TIMES = ["9:00 AM", "11:30 AM", "2:00 PM", "4:30 PM"];
