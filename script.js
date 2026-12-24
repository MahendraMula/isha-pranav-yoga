/* =================================================================
   Isha Pranav — Site Script
   -----------------------------------------------------------------
   ✏️  EDIT THIS CONFIG OBJECT to change contact details, fees and
       class timings. Everything on the page is filled in from here,
       so you only ever change each value in ONE place.
   ================================================================= */
const CONFIG = {
  contact: {
    // Access key from https://web3forms.com. Messages from both forms are emailed
    // to the address you registered there, so no email or number is stored here.
    formAccessKey: "b763f3de-3be6-40da-b2dc-34d32d6bab6e",

    // Hours when the instructor replies to messages
    responseHours: "8:00 AM – 8:00 PM IST",
  },

  // Instructor profile — rendered on instructor.html. Replace every placeholder.
  instructor: {
    name: "NavyaTha Mula",
    age: "23",
    experience: "1.5 years",
    languages: ["English", "Telugu", "Hindi"],
    specializations: ["Hatha Yoga", "Astanga Yoga", "Vinyasa Flow", "Posture Correction", "Beginner Wellness"],
    bio: "Welcome! Whether you are a man or a woman, new to yoga or returning after a break, my classes meet you where you are. I focus on safe, mindful posture, steady breathing and a calm, supportive space so every student builds strength, flexibility and peace of mind at their own pace.",
    photo: "instructor-dp.jpg", // optional: path to a photo, e.g. "instructor.jpg". Leave empty for the placeholder avatar.
  },

  // Fees — keep exactly these three plans (demo, monthly, quarterly = 3 months).
  // Each plan has one price per phase (keys match the phases in `schedule` below).
  fees: {
    demo:      { label: "3-Day Free Demo", period: "",           note: "Try the classes before committing.",
                 prices: { phase1: "₹0",     phase2: "₹0" } },
    monthly:   { label: "Monthly",         period: "/ month",    note: "Flexible, renew month to month.",
                 prices: { phase1: "₹1,199", phase2: "₹579" } },
    quarterly: { label: "3 Months",        period: "/ 3 months", note: "Pay once for 3 months and save.",
                 prices: { phase1: "₹3,097", phase2: "₹1,297" } },
  },

  // Class timings — two phases, each with its own batches.
  // Phase 1 = 5 days a week (Mon–Fri). Phase 2 = 2 days a week (Sat & Sun).
  schedule: {
    phases: {
      phase1: {
        label: "Phase 1", days: "Monday – Friday", dots: [1, 1, 1, 1, 1, 0, 0],
        batches: {
          morning1: { time: "6:00 AM – 7:00 AM IST" },
          morning2: { time: "10:00 AM – 11:00 AM IST" },
          evening:  { time: "6:30 PM – 7:30 PM IST" },
        },
      },
      phase2: {
        label: "Phase 2", days: "Saturday & Sunday", dots: [0, 0, 0, 0, 0, 1, 1],
        batches: {
          morning: { time: "10:00 AM – 11:00 AM IST" },
          evening: { time: "6:30 PM – 7:30 PM IST" },
        },
      },
    },
  },
};

/* =================================================================
   Below this line you normally don't need to change anything.
   ================================================================= */

// Read a nested value like "morning.time" from an object
function getPath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), obj);
}

/* ---------- Send a form to the instructor's inbox (Web3Forms) ---------- */
async function sendMessage(subject, fields) {
  const key = CONFIG.contact.formAccessKey;
  if (!key || key.startsWith("YOUR_")) throw new Error("not-configured");
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ access_key: key, subject, ...fields }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error("send-failed");
}

const sendErrorText = (err) => err.message === "not-configured"
  ? "This form is not connected yet, so nothing was sent."
  : "Sorry, your message could not be sent. Please try again.";

// Shows "Sending…" on the button and ignores repeat clicks while a message is on its way
async function withSending(button, task) {
  if (button.disabled) return;
  const label = button.__src || button.textContent; // always the English text
  button.disabled = true;
  button.textContent = "Sending…";
  applyLanguage();
  try { await task(); }
  finally {
    button.disabled = false;
    button.textContent = label;
    applyLanguage();
  }
}

/* ---------- Instructor page ---------- */
function renderInstructor() {
  const root = document.getElementById("instructorProfile");
  if (!root) return;
  const i = CONFIG.instructor;
  document.querySelectorAll("[data-instructor]").forEach((el) => {
    el.textContent = getPath(i, el.dataset.instructor) ?? "";
  });
  document.querySelectorAll("[data-contact]").forEach((el) => {
    el.textContent = getPath(CONFIG.contact, el.dataset.contact) ?? "";
  });
  document.getElementById("instrLanguages").textContent = i.languages.join(", ");
  const fill = (id, items, cls) => {
    const ul = document.getElementById(id);
    items.forEach((t) => {
      const li = document.createElement("li");
      if (cls) li.className = cls;
      li.textContent = t;
      ul.appendChild(li);
    });
  };
  fill("instrSpecializations", i.specializations, "chip");
  if (i.photo) {
    const img = document.createElement("img");
    img.src = i.photo;
    img.alt = `Photo of ${i.name}`;
    const frame = document.getElementById("instrPhoto");
    frame.replaceChildren(img);
  }
}

/* ---------- Fill fees & schedule from CONFIG ---------- */
// Which phase's prices the Fees page is showing
let feePhase = "phase1";

function renderFees() {
  document.querySelectorAll("[data-fee]").forEach((el) => {
    const [key, field] = el.dataset.fee.split(".");
    const plan = CONFIG.fees[key];
    el.textContent = (field === "price" ? plan.prices[feePhase] : plan[field]) ?? "";
  });
  // Feature lines that differ per phase: data-text-phase1 / data-text-phase2
  document.querySelectorAll(`[data-text-${feePhase}]`).forEach((el) => {
    el.textContent = el.getAttribute(`data-text-${feePhase}`);
  });
  // Pricing buttons keep ?plan=<key> and also pass the phase on to the enroll form
  document.querySelectorAll("a[data-plan]").forEach((a) => {
    a.href = `enroll.html?plan=${a.dataset.plan}&phase=${feePhase}#enroll`;
  });
  document.querySelectorAll(".phase-btn").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.phase === feePhase));
  });
}

function setupPhaseSwitch() {
  document.querySelectorAll(".phase-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      feePhase = btn.dataset.phase;
      renderFees();
      applyLanguage(); // translate the lines that just changed
    });
  });
}

function renderConfigText() {
  renderFees();
  const grid = document.getElementById("scheduleGrid");
  if (grid) renderSchedule(grid);
  document.querySelectorAll("[data-schedule]").forEach((el) => {
    el.textContent = getPath(CONFIG.schedule, el.dataset.schedule) ?? "";
  });
}

function renderSchedule(grid) {
  const dayLetters = ["M", "T", "W", "T", "F", "S", "S"];
  Object.values(CONFIG.schedule.phases).forEach((p) => {
    const card = document.createElement("article");
    card.className = "schedule-card";
    const tag = document.createElement("span");
    tag.className = "schedule-tag";
    tag.textContent = p.label;
    const days = document.createElement("p");
    days.className = "schedule-days";
    days.textContent = p.days;
    card.append(tag, days);
    Object.values(p.batches).forEach((b) => {
      const t = document.createElement("p");
      t.className = "schedule-time";
      t.textContent = b.time;
      card.appendChild(t);
    });
    const dots = document.createElement("ul");
    dots.className = "day-dots";
    dots.setAttribute("aria-label", "Class days");
    p.dots.forEach((on, i) => {
      const li = document.createElement("li");
      if (on) li.className = "on";
      li.dataset.i18n = ["day.mon", "day.tue", "day.wed", "day.thu", "day.fri", "day.sat", "day.sun"][i];
      li.textContent = dayLetters[i];
      dots.appendChild(li);
    });
    card.appendChild(dots);
    grid.appendChild(card);
  });
}

function fillFormOptions() {
  const batchSelect = document.getElementById("batch");
  if (!batchSelect) return;
  Object.entries(CONFIG.schedule.phases).forEach(([pKey, p]) => {
    const group = document.createElement("optgroup");
    group.label = `${p.label} (${p.days})`;
    Object.entries(p.batches).forEach(([bKey, b]) => {
      group.appendChild(new Option(b.time, `${pKey}:${bKey}`));
    });
    batchSelect.appendChild(group);
  });

  const planSelect = document.getElementById("plan");
  Object.entries(CONFIG.fees).forEach(([key, f]) => {
    planSelect.add(new Option(planText(f, selectedPhase()), key));
  });
  // Prices in the plan list follow the phase of the chosen batch
  batchSelect.addEventListener("change", labelFormOptions);
}

// Phase whose prices apply: the chosen batch's phase, else the ?phase= link, else none yet
function selectedPhase() {
  const batchSelect = document.getElementById("batch");
  const fromBatch = batchSelect && batchSelect.value ? batchSelect.value.split(":")[0] : "";
  if (CONFIG.schedule.phases[fromBatch]) return fromBatch;
  const fromUrl = new URLSearchParams(location.search).get("phase");
  return CONFIG.schedule.phases[fromUrl] ? fromUrl : undefined;
}

/* ---------- Mobile navigation ---------- */
function setupMobileNav() {
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  if (!toggle || !menu) return;

  function setOpen(open) {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", t(open ? "Close menu" : "Open menu"));
  }

  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("open")));

  // Close the menu after choosing a link
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));

  // Close on Escape or when clicking outside
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });

  // Reset when resizing up to desktop
  window.matchMedia("(min-width: 900px)").addEventListener("change", () => setOpen(false));
}

/* ---------- Pricing buttons → enroll.html?plan=… pre-selects the plan ---------- */
function preselectPlanFromUrl() {
  const planSelect = document.getElementById("plan");
  if (!planSelect) return;
  const plan = new URLSearchParams(location.search).get("plan");
  if (plan && CONFIG.fees[plan]) planSelect.value = plan;
}

/* ---------- Enrollment form validation ---------- */
const form = document.getElementById("enrollForm");
const confirmation = document.getElementById("confirmation");

function setError(input, message) {
  input.closest(".field").classList.add("invalid");
  input.setAttribute("aria-invalid", "true");
  input.form.querySelector(`[data-error-for="${input.id}"]`).textContent = message;
}

function clearError(input) {
  const field = input.closest(".field");
  if (!field) return;
  field.classList.remove("invalid");
  input.removeAttribute("aria-invalid");
  const err = input.form.querySelector(`[data-error-for="${input.id}"]`);
  if (err) err.textContent = "";
}

function validateForm() {
  const f = form.elements;
  const checks = [
    [f.fullName, f.fullName.value.trim().length >= 2, "Please enter your full name."],
    [f.age, Number(f.age.value) >= 10 && Number(f.age.value) <= 100, "Please enter an age between 10 and 100."],
    [f.gender, f.gender.value !== "", "Please choose an option."],
    // Email is optional: only check the format if something was typed
    [f.email, f.email.value.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()), "Please enter a valid email address."],
    [f.phone, /^\+?[\d\s-]{10,16}$/.test(f.phone.value.trim()) && f.phone.value.replace(/\D/g, "").length >= 10, "Please enter a valid phone number (at least 10 digits)."],
    [f.batch, f.batch.value !== "", "Please choose a batch."],
    [f.plan, f.plan.value !== "", "Please choose a plan."],
  ];

  let firstInvalid = null;
  checks.forEach(([input, ok, msg]) => {
    if (ok) {
      clearError(input);
    } else {
      setError(input, msg);
      if (!firstInvalid) firstInvalid = input;
    }
  });

  applyLanguage(); // translate any error messages just shown
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

function showForm() {
  confirmation.hidden = true;
  form.hidden = false;
}

function setupForm() {
  if (!form) return;
  // Clear an error as soon as the user fixes the field
  form.querySelectorAll("input, select").forEach((input) => {
    input.addEventListener("input", () => clearError(input));
    input.addEventListener("change", () => clearError(input));
  });

  const status = document.getElementById("formStatus");
  form.addEventListener("submit", (e) => {
    e.preventDefault(); // no page reload
    if (!validateForm()) return;

    const f = form.elements;
    const [pKey, bKey] = f.batch.value.split(":");
    const phase = CONFIG.schedule.phases[pKey];
    const batch = phase.batches[bKey];
    const plan = CONFIG.fees[f.plan.value];

    const price = plan.prices[pKey];
    const planLine = plan.period ? `${plan.label} — ${price} ${plan.period}` : `${plan.label} — ${price}`;
    const fields = {
      name: f.fullName.value.trim(),
      age: f.age.value,
      gender: f.gender.value,
      phone: f.phone.value.trim(),
      batch: `${phase.label} (${phase.days}) — ${batch.time}`,
      plan: planLine,
      health_or_goals: f.note.value.trim() || "-",
      botcheck: f.botcheck.checked,
    };
    if (f.email.value.trim()) fields.email = f.email.value.trim(); // optional

    status.textContent = "";
    withSending(form.querySelector('[type="submit"]'), async () => {
      try {
        await sendMessage("New enrollment — Isha Pranav", fields);
      } catch (err) {
        status.textContent = sendErrorText(err); // keep the form filled so it can be retried
        return;
      }
      // Name and "!" live in one element so there is never a gap before the "!"
      document.getElementById("confirmName").textContent = f.fullName.value.trim().split(/\s+/)[0] + "!";
      lastConfirm = { pKey, bKey, planKey: f.plan.value };
      form.hidden = true;
      confirmation.hidden = false;
      confirmation.focus();
      document.getElementById("enroll").scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("enrollAgain").addEventListener("click", () => {
    form.reset();
    labelFormOptions(); // batch is cleared again, so plan prices go back to "from …"
    showForm();
    form.elements.fullName.focus();
  });
}

/* ---------- Message form on the instructor page ---------- */
function setupContactForm() {
  const box = document.getElementById("contactForm");
  if (!box) return;
  const status = document.getElementById("contactStatus");
  box.querySelectorAll("input, textarea").forEach((el) => el.addEventListener("input", () => clearError(el)));
  box.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = box.elements;
    const reply = f.reply.value.trim();
    const checks = [
      [f.senderName, f.senderName.value.trim().length >= 2, "Please enter your full name."],
      [f.reply, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply) || reply.replace(/\D/g, "").length >= 10, "Please enter a phone number or email so we can reply."],
      [f.message, f.message.value.trim().length >= 5, "Please write your message."],
    ];
    checks.forEach(([el, ok, msg]) => (ok ? clearError(el) : setError(el, msg)));
    applyLanguage();
    const bad = checks.find(([, ok]) => !ok);
    if (bad) { bad[0].focus(); return; }

    status.textContent = "";
    withSending(box.querySelector('[type="submit"]'), async () => {
      try {
        await sendMessage("New question — Isha Pranav", {
          name: f.senderName.value.trim(),
          reply_to: reply,
          message: f.message.value.trim(),
          botcheck: f.botcheck.checked,
        });
        box.reset();
        status.textContent = "Message sent. The instructor will reply soon.";
      } catch (err) {
        status.textContent = sendErrorText(err);
      }
    });
  });
}

/* =================================================================
   Theme (dark / light) and language (English / Telugu)
   ================================================================= */
const TE = {
  // Navigation, footer, shared
  "Programs": "కార్యక్రమాలు", "Schedule": "షెడ్యూల్", "Fees": "ఫీజులు", "Guidelines": "మార్గదర్శకాలు", "Enroll": "నమోదు",
  "Contact Instructor": "శిక్షకులను సంప్రదించండి",
  "Live online yoga for men & women.": "పురుషులు & మహిళల కోసం లైవ్ ఆన్‌లైన్ యోగా.",
  "All rights reserved.": "అన్ని హక్కులు రక్షితం.",
  "Open menu": "మెనూ తెరవండి", "Close menu": "మెనూ మూసివేయండి",
  "Main navigation": "ప్రధాన నావిగేషన్", "Isha Pranav home": "ఇషా ప్రణవ్ హోమ్",
  "Switch to dark mode": "డార్క్ మోడ్‌కు మార్చండి", "Switch to light mode": "లైట్ మోడ్‌కు మార్చండి",
  "Switch language to Telugu": "భాషను తెలుగుకు మార్చండి", "Switch language to English": "భాషను ఇంగ్లీష్‌కు మార్చండి",
  // Page titles
  "Isha Pranav | Online Yoga Classes for Men & Women": "ఇషా ప్రణవ్ | పురుషులు & మహిళల కోసం ఆన్‌లైన్ యోగా తరగతులు",
  "Programs | Isha Pranav": "కార్యక్రమాలు | ఇషా ప్రణవ్", "Schedule | Isha Pranav": "షెడ్యూల్ | ఇషా ప్రణవ్",
  "Fees | Isha Pranav": "ఫీజులు | ఇషా ప్రణవ్", "Guidelines | Isha Pranav": "మార్గదర్శకాలు | ఇషా ప్రణవ్",
  "Enroll | Isha Pranav": "నమోదు | ఇషా ప్రణవ్", "Contact Instructor | Isha Pranav": "శిక్షకులను సంప్రదించండి | ఇషా ప్రణవ్",
  // Home
  "Live online yoga · For men & women": "లైవ్ ఆన్‌లైన్ యోగా · పురుషులు & మహిళల కోసం",
  "Build physical strength and flexibility, find mental clarity, and keep a steady routine with live, instructor-led classes. Choose a morning, evening or weekend batch that fits your day.":
    "లైవ్, శిక్షకుల నేతృత్వంలోని తరగతులతో శారీరక బలం, సౌలభ్యం పెంచుకోండి, మానసిక స్పష్టత పొందండి, క్రమమైన దినచర్యను కొనసాగించండి. మీ రోజుకు సరిపోయే ఉదయం, సాయంత్రం లేదా వారాంతపు బ్యాచ్‌ను ఎంచుకోండి.",
  "Start 3-Day Free Demo": "3 రోజుల ఉచిత డెమో ప్రారంభించండి", "View Schedule": "షెడ్యూల్ చూడండి",
  "Men & women welcome": "పురుషులు & మహిళలకు స్వాగతం", "Beginner friendly": "ప్రారంభకులకు అనుకూలం",
  "Live posture correction": "లైవ్ భంగిమ సవరణ",
  "Have a question before you start?": "ప్రారంభించే ముందు ఏదైనా సందేహమా?",
  "Talk to the instructor directly about batches, health concerns or anything else.": "బ్యాచ్‌లు, ఆరోగ్య సమస్యలు లేదా ఇతర విషయాల గురించి శిక్షకులతో నేరుగా మాట్లాడండి.",
  // Programs
  "Online Yoga Classes for both men and women": "పురుషులు మరియు మహిళలు ఇద్దరికీ ఆన్‌లైన్ యోగా తరగతులు",
  "Daily guided practice": "రోజువారీ మార్గదర్శక సాధన",
  "prog.p1": "ప్రతి సెషన్‌లో <strong>ఆసనాలు</strong> (భంగిమలు), <strong>ప్రాణాయామం</strong> (శ్వాస పద్ధతులు), చివరగా ప్రశాంతంగా, ఏకాగ్రతతో ముగించే చిన్న <strong>ధ్యానం</strong> ఉంటాయి.",
  "Suitable for all levels": "అన్ని స్థాయిలకు అనుకూలం",
  "prog.p2": "పూర్తిగా కొత్తగా ప్రారంభించేవారి నుండి మధ్యస్థ స్థాయి సాధకుల వరకు — అన్ని వయసుల <strong>పురుషులు మరియు మహిళలు</strong>. ప్రతి ఒక్కరూ సురక్షితంగా సాధన చేయడానికి మార్పులు సూచించబడతాయి.",
  "Live & interactive online": "లైవ్ & ఇంటరాక్టివ్ ఆన్‌లైన్",
  "prog.p3": "ముందే రికార్డ్ చేసిన వీడియోలు కాదు, వీడియోలో నిజ-సమయ తరగతులు. మీరు సాధన చేస్తుండగా శిక్షకులు గమనిస్తూ <strong>వ్యక్తిగత భంగిమ సవరణలు</strong> ఇస్తారు.",
  // Schedule
  "Two phases, three daily batches": "రెండు దశలు, రోజుకు మూడు బ్యాచ్‌లు",
  "sched.intro": "<strong>దశ 1</strong> వారానికి 5 రోజులు (సోమవారం నుండి శుక్రవారం); <strong>దశ 2</strong> వారానికి 2 రోజులు (శనివారం మరియు ఆదివారం).",
  "Phase 1": "దశ 1", "Phase 2": "దశ 2",
  "Monday – Friday": "సోమవారం – శుక్రవారం", "Saturday & Sunday": "శనివారం & ఆదివారం",
  "6:00 AM – 7:00 AM IST": "ఉదయం 6:00 – 7:00 IST",
  "10:00 AM – 11:00 AM IST": "ఉదయం 10:00 – 11:00 IST",
  "6:30 PM – 7:30 PM IST": "సాయంత్రం 6:30 – 7:30 IST",
  "8:00 AM – 8:00 PM IST": "ఉదయం 8:00 – రాత్రి 8:00 IST",
  "Class days": "తరగతి రోజులు",
  "day.mon": "సో", "day.tue": "మం", "day.wed": "బు", "day.thu": "గు", "day.fri": "శు", "day.sat": "శ", "day.sun": "ఆ",
  // Fees
  "Simple, transparent pricing": "సరళమైన, పారదర్శక ధరలు",
  "Start free. Continue monthly, or save with a 3-month plan.": "ఉచితంగా ప్రారంభించండి. నెలవారీగా కొనసాగించండి లేదా 3 నెలల ప్లాన్‌తో ఆదా చేసుకోండి.",
  "3-Day Free Demo": "3 రోజుల ఉచిత డెమో", "Monthly Fee": "నెలవారీ ఫీజు", "3 Months": "3 నెలలు",
  "Monthly": "నెలవారీ", "Best Value": "ఉత్తమ విలువ",
  "Try the classes before committing.": "చేరే ముందు తరగతులను ప్రయత్నించండి.",
  "Flexible, renew month to month.": "సౌలభ్యంగా, నెలనెలా పునరుద్ధరించుకోండి.",
  "Pay once for 3 months and save.": "3 నెలలకు ఒకేసారి చెల్లించి ఆదా చేసుకోండి.",
  "/ month": "/ నెల", "/ 3 months": "/ 3 నెలలు",
  "3 live classes": "3 లైవ్ తరగతులు", "Any weekday batch": "ఏదైనా వారపు రోజుల బ్యాచ్", "No commitment": "ఎలాంటి బాధ్యత లేదు",
  "5 classes per week": "వారానికి 5 తరగతులు", "Switch batch anytime": "ఎప్పుడైనా బ్యాచ్ మార్చుకోవచ్చు",
  "Everything in Monthly": "నెలవారీలోని అన్నీ", "Weekend sessions included": "వారాంతపు సెషన్లు కలిపి", "Lowest cost per class": "తరగతికి అతి తక్కువ ఖర్చు",
  "Prices for": "ధరలు", "from": "నుండి",
  "2 classes per week": "వారానికి 2 తరగతులు", "Any weekend batch": "ఏదైనా వారాంతపు బ్యాచ్",
  "Every Saturday & Sunday class": "ప్రతి శనివారం & ఆదివారం తరగతులు",
  "Start Free Demo": "ఉచిత డెమో ప్రారంభించండి", "Choose Monthly": "నెలవారీ ఎంచుకోండి", "Choose 3 Months": "3 నెలలు ఎంచుకోండి",
  // Guidelines
  "Before you join a class": "తరగతిలో చేరే ముందు",
  "A few simple habits help you practise safely and get the most from each session.": "కొన్ని సులభమైన అలవాట్లు సురక్షితంగా సాధన చేయడానికి, ప్రతి సెషన్ నుండి ఎక్కువ ప్రయోజనం పొందడానికి సహాయపడతాయి.",
  "guide.1": "<strong>ఖాళీ కడుపుతో సాధన చేయండి</strong> — భారీ భోజనం తర్వాత 2–3 గంటలు వేచి ఉండండి.",
  "guide.2": "<strong>అవసరమైనవి సిద్ధంగా ఉంచుకోండి</strong> — యోగా మ్యాట్, నీళ్ల సీసా మరియు టవల్.",
  "guide.3": "లైవ్ సెషన్ల సమయంలో <strong>మీ కెమెరా ఆన్‌లో ఉంచండి</strong>, తద్వారా శిక్షకులు మీ భంగిమకు మార్గనిర్దేశం చేయగలరు (మీకు సౌకర్యంగా లేకపోతే ఐచ్ఛికం).",
  "guide.4": "ఏవైనా గాయాలు లేదా వైద్య పరిస్థితుల గురించి <strong>ముందుగానే శిక్షకులకు తెలియజేయండి</strong>.",
  "guide.5": "<strong>5 నిమిషాలు ముందే చేరండి</strong> — మీ బ్యాచ్ ప్రారంభమయ్యే ముందు ఆన్‌లైన్ మీటింగ్ లింక్ తెరవండి.",
  // Enroll
  "Reserve your spot": "మీ స్థానాన్ని రిజర్వ్ చేసుకోండి",
  "Fill in your details and we'll get you started.": "మీ వివరాలు నింపండి, మేము మిమ్మల్ని ప్రారంభింపజేస్తాము.",
  "Full Name": "పూర్తి పేరు", "Age": "వయసు", "Gender": "లింగం", "Email Address": "ఇమెయిల్ చిరునామా",
  "WhatsApp / Phone Number": "వాట్సాప్ / ఫోన్ నంబర్", "Preferred Batch": "ఇష్టమైన బ్యాచ్", "Plan": "ప్లాన్",
  "Health conditions or goals": "ఆరోగ్య పరిస్థితులు లేదా లక్ష్యాలు", "(optional)": "(ఐచ్ఛికం)",
  "Select…": "ఎంచుకోండి…", "Men": "పురుషులు", "Women": "మహిళలు", "Prefer not to say": "చెప్పడానికి ఇష్టపడను",
  "Select a batch…": "బ్యాచ్ ఎంచుకోండి…", "Select a plan…": "ప్లాన్ ఎంచుకోండి…",
  "e.g. lower back pain, improve flexibility, reduce stress…": "ఉదా. నడుము నొప్పి, సౌలభ్యం పెంచుకోవడం, ఒత్తిడి తగ్గించడం…",
  "Submit Enrollment": "నమోదు సమర్పించండి",
  "Please enter your full name.": "దయచేసి మీ పూర్తి పేరు నమోదు చేయండి.",
  "Please enter an age between 10 and 100.": "దయచేసి 10 మరియు 100 మధ్య వయసు నమోదు చేయండి.",
  "Please choose an option.": "దయచేసి ఒక ఎంపికను ఎంచుకోండి.",
  "Please enter a valid email address.": "దయచేసి చెల్లుబాటు అయ్యే ఇమెయిల్ చిరునామా నమోదు చేయండి.",
  "Please enter a valid phone number (at least 10 digits).": "దయచేసి చెల్లుబాటు అయ్యే ఫోన్ నంబర్ నమోదు చేయండి (కనీసం 10 అంకెలు).",
  "Please choose a batch.": "దయచేసి బ్యాచ్‌ను ఎంచుకోండి.", "Please choose a plan.": "దయచేసి ప్లాన్‌ను ఎంచుకోండి.",
  "Thank you,": "ధన్యవాదాలు,",
  "Your enrollment request has been received. Here's a summary:": "మీ నమోదు అభ్యర్థన అందింది. సారాంశం ఇదిగో:",
  "Batch": "బ్యాచ్",
  "The instructor will reach out on WhatsApp or email with your class link. Questions in the meantime?": "శిక్షకులు వాట్సాప్ లేదా ఇమెయిల్ ద్వారా మీ తరగతి లింక్‌తో సంప్రదిస్తారు. ఈలోగా ఏవైనా ప్రశ్నలున్నాయా?",
  "Submit another": "మరొకటి సమర్పించండి",
  // Forms
  "Your Name": "మీ పేరు", "Phone or email": "ఫోన్ లేదా ఇమెయిల్", "Your Message": "మీ సందేశం",
  "Send Message": "సందేశం పంపండి", "Sending…": "పంపుతోంది…",
  "Please enter a phone number or email so we can reply.": "మేము సమాధానం ఇవ్వడానికి దయచేసి ఫోన్ నంబర్ లేదా ఇమెయిల్ నమోదు చేయండి.",
  "Please write your message.": "దయచేసి మీ సందేశం రాయండి.",
  "Message sent. The instructor will reply soon.": "సందేశం పంపబడింది. శిక్షకులు త్వరలో సమాధానం ఇస్తారు.",
  "This form is not connected yet, so nothing was sent.": "ఈ ఫారం ఇంకా అనుసంధానం కాలేదు, కాబట్టి ఏమీ పంపబడలేదు.",
  "Sorry, your message could not be sent. Please try again.": "క్షమించండి, మీ సందేశం పంపలేకపోయాము. దయచేసి మళ్ళీ ప్రయత్నించండి.",
  // Instructor
  "← Back to Home": "← హోమ్‌కు తిరిగి వెళ్ళండి", "Your Instructor": "మీ శిక్షకులు", "Meet your yoga instructor": "మీ యోగా శిక్షకులను కలవండి",
  "Experience": "అనుభవం", "Languages": "భాషలు", "1.5 years": "1.5 సంవత్సరాలు", "English, Telugu, Hindi": "ఇంగ్లీష్, తెలుగు, హిందీ",
  "Specializations": "ప్రత్యేకతలు", "Hatha Yoga": "హఠ యోగా", "Astanga Yoga": "అష్టాంగ యోగా", "Vinyasa Flow": "విన్యాస ఫ్లో",
  "Posture Correction": "భంగిమ సవరణ", "Beginner Wellness": "ప్రారంభకుల ఆరోగ్యం",
  "About & Teaching Philosophy": "పరిచయం & బోధనా తత్వం",
  "Welcome! Whether you are a man or a woman, new to yoga or returning after a break, my classes meet you where you are. I focus on safe, mindful posture, steady breathing and a calm, supportive space so every student builds strength, flexibility and peace of mind at their own pace.":
    "స్వాగతం! మీరు పురుషులైనా, మహిళలైనా, యోగాకు కొత్తవారైనా లేదా కొంత విరామం తర్వాత తిరిగి వచ్చినా, నా తరగతులు మీరు ఉన్న స్థాయిలోనే మిమ్మల్ని కలుస్తాయి. సురక్షితమైన, జాగ్రత్తతో కూడిన భంగిమ, స్థిరమైన శ్వాస, ప్రశాంతమైన, సహాయకర వాతావరణంపై నేను దృష్టి పెడతాను, తద్వారా ప్రతి విద్యార్థి తమ వేగంలో బలం, సౌలభ్యం, మనశ్శాంతి పొందగలరు.",
  "Reach Out": "సంప్రదించండి", "Talk to the instructor directly": "శిక్షకులతో నేరుగా మాట్లాడండి",
  "Ask about batches, health concerns or anything else — men and women of every level are welcome.": "బ్యాచ్‌లు, ఆరోగ్య సమస్యలు లేదా ఇతర విషయాల గురించి అడగండి — అన్ని స్థాయిల పురుషులు మరియు మహిళలకు స్వాగతం.",
  "Available response hours:": "స్పందించే సమయాలు:",
  "Enroll Now / Start 3-Day Free Demo": "ఇప్పుడే నమోదు చేసుకోండి / 3 రోజుల ఉచిత డెమో ప్రారంభించండి",
};

const I18N_ATTRS = ["aria-label", "placeholder"];
const I18N_SKIP_IDS = new Set(["year", "confirmName", "confirmBatch", "confirmPlan", "navToggle", "themeToggle", "langToggle"]);
let currentLang = "en";
let lastConfirm = null; // remembers the submitted batch/plan so the summary can be re-translated

const norm = (s) => s.replace(/\s+/g, " ").trim();
// Translate a string for the current language (used for text built in JavaScript)
function t(s) { return (currentLang === "te" && s && TE[norm(s)]) || s; }

function storeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

/* ---------- Theme: moon / sun ---------- */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("themeToggle");
  if (btn) {
    const label = t(theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    btn.setAttribute("aria-label", label);
    btn.title = label;
  }
}
// Apply the saved theme straight away to avoid a flash of the wrong colours
document.documentElement.setAttribute(
  "data-theme",
  storeGet("ip-theme") || "light"
);

/* ---------- Language: EN / TEL ---------- */
function labelFormOptions() {
  const batchSelect = document.getElementById("batch");
  if (batchSelect) {
    const groups = batchSelect.querySelectorAll("optgroup");
    Object.values(CONFIG.schedule.phases).forEach((p, gi) => {
      if (!groups[gi]) return;
      groups[gi].label = `${t(p.label)} (${t(p.days)})`;
      const opts = groups[gi].querySelectorAll("option");
      Object.values(p.batches).forEach((b, oi) => { if (opts[oi]) opts[oi].textContent = t(b.time); });
    });
  }
  const planSelect = document.getElementById("plan");
  if (planSelect) {
    const phase = selectedPhase();
    Object.entries(CONFIG.fees).forEach(([key, f]) => {
      const opt = [...planSelect.options].find((o) => o.value === key);
      if (opt) opt.textContent = planText(f, phase);
    });
  }
}

const priceNum = (p) => Number(String(p).replace(/[^\d]/g, ""));

// "Monthly — ₹579 / month". With no phase known yet, a plan whose price differs by phase shows "from ₹579".
function planText(f, phaseKey) {
  let price;
  if (phaseKey) {
    price = f.prices[phaseKey];
  } else {
    const all = Object.values(f.prices);
    const low = all.reduce((a, b) => (priceNum(b) < priceNum(a) ? b : a));
    price = all.every((p) => p === all[0]) ? low : currentLang === "te" ? `${low} ${t("from")}` : `${t("from")} ${low}`;
  }
  return f.period ? `${t(f.label)} — ${price} ${t(f.period)}` : `${t(f.label)} — ${price}`;
}

function renderConfirmation() {
  if (!lastConfirm) return;
  const phase = CONFIG.schedule.phases[lastConfirm.pKey];
  const batch = phase.batches[lastConfirm.bKey];
  document.getElementById("confirmBatch").textContent = `${t(phase.label)} (${t(phase.days)}) — ${t(batch.time)}`;
  document.getElementById("confirmPlan").textContent = planText(CONFIG.fees[lastConfirm.planKey], lastConfirm.pKey);
}

function applyLanguage() {
  const te = currentLang === "te";
  document.documentElement.lang = te ? "te" : "en";

  document.querySelectorAll("body *").forEach((el) => {
    if (el.closest("svg, script, style, .lang-toggle") || I18N_SKIP_IDS.has(el.id)) return;
    if (el.tagName === "OPTION" && el.value && el.parentElement.closest("#batch, #plan")) return; // handled in labelFormOptions
    const keyed = el.dataset.i18n !== undefined;
    if (!keyed && (el.children.length || !el.textContent.trim())) return;

    const cur = keyed ? el.innerHTML : el.textContent;
    if (el.__out === undefined || cur !== el.__out) el.__src = cur; // content changed since we last wrote it
    const key = keyed ? el.dataset.i18n : norm(el.__src);
    const out = te && TE[key] !== undefined ? TE[key] : el.__src;
    if (out !== cur) { if (keyed) el.innerHTML = out; else el.textContent = out; }
    el.__out = keyed ? el.innerHTML : el.textContent;
  });

  // aria-label / placeholder attributes
  document.querySelectorAll("[aria-label], [placeholder]").forEach((el) => {
    if (I18N_SKIP_IDS.has(el.id)) return;
    el.__attrs = el.__attrs || {};
    I18N_ATTRS.forEach((a) => {
      if (!el.hasAttribute(a)) return;
      if (!el.__attrs[a]) el.__attrs[a] = { src: el.getAttribute(a), out: el.getAttribute(a) };
      const rec = el.__attrs[a];
      if (el.getAttribute(a) !== rec.out) rec.src = el.getAttribute(a);
      rec.out = te && TE[norm(rec.src)] ? TE[norm(rec.src)] : rec.src;
      el.setAttribute(a, rec.out);
    });
  });

  // <title>
  if (!document.__titleSrc || document.title !== document.__titleOut) document.__titleSrc = document.title;
  document.title = te && TE[norm(document.__titleSrc)] ? TE[norm(document.__titleSrc)] : document.__titleSrc;
  document.__titleOut = document.title;

  labelFormOptions();
  renderConfirmation();

  // Toggle buttons and the mobile-menu button
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  if (toggle && menu) toggle.setAttribute("aria-label", t(menu.classList.contains("open") ? "Close menu" : "Open menu"));
  const langBtn = document.getElementById("langToggle");
  if (langBtn) {
    langBtn.setAttribute("aria-label", t(te ? "Switch language to English" : "Switch language to Telugu"));
    langBtn.setAttribute("aria-pressed", String(te));
  }
  applyTheme(document.documentElement.getAttribute("data-theme"));
}

function setLanguage(lang) {
  currentLang = lang;
  storeSet("ip-lang", lang);
  if (lang === "te" && !document.getElementById("teFont")) {
    // Load a Telugu web font on demand (system Telugu fonts are the fallback)
    const link = document.createElement("link");
    link.id = "teFont";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;500;600;700&family=Noto+Serif+Telugu:wght@500;600;700&display=swap";
    document.head.appendChild(link);
  }
  applyLanguage();
}

function setupToggles() {
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      storeSet("ip-theme", next);
      applyTheme(next);
    });
  }
  const langBtn = document.getElementById("langToggle");
  if (langBtn) langBtn.addEventListener("click", () => setLanguage(currentLang === "te" ? "en" : "te"));
  setLanguage(storeGet("ip-lang") === "te" ? "te" : "en");
}

/* ---------- Floating Contact Instructor button ---------- */
// Hidden on the instructor page itself, and while a contact band / footer is on screen,
// so it never sits on top of the page's own buttons or text.
function setupFloatingContact() {
  const fab = document.querySelector(".floating-contact");
  if (!fab) return;
  if (/instructor\.html$/i.test(location.pathname)) { fab.classList.add("is-hidden"); return; }
  // Only the actual buttons / text in those areas count, not their empty background
  const targets = document.querySelectorAll(
    ".contact-band .btn, .contact-band h2, .contact-band p, .site-footer a, .site-footer p, .site-footer li"
  );
  if (!targets.length) return;
  let queued = false;
  const update = () => {
    queued = false;
    // The button is fixed 18px from the bottom edge; offsetHeight ignores its hide/show transform
    const pad = 8;
    const bottom = innerHeight - 18 + pad;
    const top = innerHeight - 18 - fab.offsetHeight - pad;
    const right = innerWidth - 18 + pad;
    const left = innerWidth - 18 - fab.offsetWidth - pad;
    const covers = Array.from(targets).some((el) => {
      const b = el.getBoundingClientRect();
      return b.top < bottom && b.bottom > top && b.left < right && b.right > left;
    });
    fab.classList.toggle("is-hidden", covers);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  addEventListener("load", queue); // layout can shift once images / fonts arrive
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  update();
}

/* ---------- Start ---------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
renderConfigText();
fillFormOptions();
renderInstructor();
setupMobileNav();
preselectPlanFromUrl();
setupForm();
setupContactForm();
setupPhaseSwitch();
setupToggles();
setupFloatingContact();
