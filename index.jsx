import { useState, useEffect, useCallback } from "react";

// ── palette & fonts injected via <style> ──────────────────────────────────────
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&family=DM+Mono:wght@400;500&display=swap');

:root {
  --bg: #0a0c10;
  --surface: #111318;
  --surface2: #181c24;
  --border: rgba(255,255,255,0.07);
  --border2: rgba(255,255,255,0.12);
  --accent: #4f8ef7;
  --accent2: #7c6fff;
  --gold: #f5c842;
  --red: #f04e4e;
  --green: #3ecf8e;
  --text: #e8eaf0;
  --muted: #7a8099;
  --dim: #3d4359;
  --font-head: 'Syne', sans-serif;
  --font-body: 'DM Sans', sans-serif;
  --font-mono: 'DM Mono', monospace;
  --radius: 12px;
  --radius-sm: 8px;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--bg); color: var(--text); font-family: var(--font-body); line-height: 1.6; min-height: 100vh; }
button { cursor: pointer; font-family: var(--font-body); border: none; outline: none; }
input, textarea, select { font-family: var(--font-body); outline: none; }
a { color: var(--accent); text-decoration: none; }
::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: var(--bg); } ::-webkit-scrollbar-thumb { background: var(--dim); border-radius: 4px; }
`;

// ── DATA ──────────────────────────────────────────────────────────────────────

const VOCAB_BANK = [
  { word: "Perspicacious", meaning: "Having a ready insight; shrewd", example: "A perspicacious officer spots the enemy's weakness quickly.", antonym: "Obtuse" },
  { word: "Laconic", meaning: "Using very few words; brief and concise", example: "His laconic reply was simply 'Acknowledged.'", antonym: "Verbose" },
  { word: "Tenacious", meaning: "Holding firmly to something; persistent", example: "A tenacious pilot never quits mid-mission.", antonym: "Irresolute" },
  { word: "Obdurate", meaning: "Stubbornly refusing to change one's opinion", example: "He remained obdurate despite the evidence.", antonym: "Flexible" },
  { word: "Loquacious", meaning: "Tending to talk a great deal; talkative", example: "The loquacious recruit kept breaking radio silence.", antonym: "Taciturn" },
  { word: "Ephemeral", meaning: "Lasting for a very short time", example: "The ephemeral peace lasted only three days.", antonym: "Permanent" },
  { word: "Magnanimous", meaning: "Generous or forgiving, especially towards a rival", example: "The magnanimous commander spared the surrendered troops.", antonym: "Petty" },
  { word: "Bellicose", meaning: "Demonstrating aggression and willingness to fight", example: "The bellicose nation increased its border patrols.", antonym: "Peaceful" },
  { word: "Erudite", meaning: "Having or showing great knowledge", example: "An erudite officer knows both tactics and history.", antonym: "Ignorant" },
  { word: "Perfidious", meaning: "Deceitful and untrustworthy; treacherous", example: "The perfidious spy revealed the flight path.", antonym: "Loyal" },
  { word: "Ameliorate", meaning: "To make something bad or unsatisfactory better", example: "New radar systems ameliorate detection capabilities.", antonym: "Worsen" },
  { word: "Assuage", meaning: "To make an unpleasant feeling less intense", example: "The commander's words assuaged the team's anxiety.", antonym: "Aggravate" },
  { word: "Cogent", meaning: "Clear, logical, and convincing", example: "She made a cogent argument for the new formation.", antonym: "Vague" },
  { word: "Disparate", meaning: "Essentially different in kind; not allowing comparison", example: "The two squads had disparate training backgrounds.", antonym: "Similar" },
  { word: "Inveterate", meaning: "Having a habit or activity for a long time", example: "He was an inveterate early riser since academy days.", antonym: "Occasional" },
  { word: "Equivocal", meaning: "Open to more than one interpretation; ambiguous", example: "The intelligence report was equivocal about enemy strength.", antonym: "Unambiguous" },
  { word: "Recalcitrant", meaning: "Having an obstinately uncooperative attitude", example: "The recalcitrant cadet refused drill orders.", antonym: "Compliant" },
  { word: "Prodigious", meaning: "Remarkably large in size, force, or extent", example: "He showed prodigious skill in aerial navigation.", antonym: "Modest" },
  { word: "Intrepid", meaning: "Fearless; adventurous", example: "The intrepid pilot flew through the storm.", antonym: "Cowardly" },
  { word: "Sagacious", meaning: "Having good judgment; wise", example: "A sagacious commander reads the battlefield accurately.", antonym: "Foolish" },
];

const IDIOMS = [
  { phrase: "Bite the bullet", meaning: "Endure a painful or difficult situation stoically", context: "Military origin — soldiers bit bullets during surgery without anaesthesia" },
  { phrase: "Over the barrel", meaning: "In a helpless or awkward position", context: "Often used in negotiation / pressure situations" },
  { phrase: "Cross the Rubicon", meaning: "Take a decisive, irreversible step", context: "Julius Caesar's crossing — used in strategy discussions" },
  { phrase: "Hit the nail on the head", meaning: "Describe exactly what is causing a problem", context: "Common in comprehension & error-detection questions" },
  { phrase: "Burning the midnight oil", meaning: "Working late into the night", context: "Literally: studying by oil lamp. Very relevant!" },
  { phrase: "Once in a blue moon", meaning: "Very rarely", context: "Used in frequency-based reading comprehension" },
  { phrase: "Read between the lines", meaning: "Find hidden meaning not explicitly stated", context: "Critical for inference-based comprehension" },
  { phrase: "Spill the beans", meaning: "Reveal secret information", context: "Used in informal writing and comprehension passages" },
  { phrase: "Beat around the bush", meaning: "Avoid coming to the main topic", context: "Opposite of being direct — used in verbal ability" },
  { phrase: "Cut corners", meaning: "Do something with less effort than it requires", context: "Negative connotation — used in error detection context" },
  { phrase: "In hot water", meaning: "In trouble or a difficult situation", context: "Antonym of 'smooth sailing'" },
  { phrase: "Turn a blind eye", meaning: "Deliberately ignore something wrong", context: "Admiral Nelson — historical and military context" },
  { phrase: "A double-edged sword", meaning: "Something with both advantages and disadvantages", context: "Common in argument-based comprehension" },
  { phrase: "The tip of the iceberg", meaning: "A small visible part of a much larger problem", context: "Used in passages about hidden dangers / systemic issues" },
  { phrase: "Bite off more than you can chew", meaning: "Take on more responsibility than you can handle", context: "Common in management-style reading passages" },
];

const HISTORY_TOPICS = [
  { era: "Ancient India", topic: "Indus Valley Civilisation", points: ["2600–1900 BCE — Harappa & Mohenjo-daro", "First planned cities — grid layout, drainage", "Seals with Pashupati motif", "Declined due to climate change / Aryan migration (debated)"] },
  { era: "Ancient India", topic: "Maurya Empire", points: ["Chandragupta Maurya founded 322 BCE", "Ashoka — Battle of Kalinga 261 BCE, embraced Buddhism", "Arthashastra by Chanakya — statecraft manual", "First pan-Indian empire"] },
  { era: "Medieval India", topic: "Delhi Sultanate", points: ["1206–1526 CE — 5 dynasties", "Slave dynasty → Khilji → Tughlaq → Sayyid → Lodi", "Alauddin Khilji — market reforms, repelled Mongols", "Ibn Battuta visited during Muhammad bin Tughlaq's reign"] },
  { era: "Medieval India", topic: "Mughal Empire", points: ["Babur founded 1526 — First Battle of Panipat", "Akbar — Sulh-i-Kul (universal peace), Din-i-Ilahi", "Aurangzeb — imposed Jizya, Deccan campaigns weakened empire", "Fell after Aurangzeb 1707 — Maratha rise"] },
  { era: "Modern India", topic: "1857 Revolt", points: ["First War of Independence", "Sepoy Mutiny — Meerut, 10 May 1857", "Causes: Enfield rifle cartridges, Doctrine of Lapse", "Ended East India Company rule → Crown rule (Victoria proclaimed Empress 1877)"] },
  { era: "Modern India", topic: "Freedom Movement", points: ["INC founded 1885 by A.O. Hume", "Non-Cooperation 1920, Civil Disobedience 1930 (Dandi March)", "Quit India 1942 — 'Do or Die'", "Independence: 15 August 1947 — Mountbatten as last Viceroy"] },
];

const GEOGRAPHY_TOPICS = [
  { category: "Physical", topic: "Himalayan Ranges", points: ["Greater Himalayas (Himadri) — highest peaks: Everest, K2, Kangchenjunga", "Lesser Himalayas (Himachal) — Shimla, Mussoorie, Nainital", "Shivalik (Outer Himalayas) — foothills, terai belt", "Trans-Himalayas — Karakoram, Ladakh, Zaskar ranges"] },
  { category: "Physical", topic: "Indian Rivers", points: ["Himalayan: Ganga, Yamuna, Brahmaputra — perennial, snow-fed", "Peninsular: Godavari, Krishna, Kaveri — seasonal, rain-fed", "Indus system (NW) — Chenab, Ravi, Beas (Indus Waters Treaty 1960)", "Brahmaputra — longest river in world (2,900 km), flows west in Tibet (Tsangpo)"] },
  { category: "Geopolitics", topic: "India's Borders", points: ["7 land neighbours: Pakistan, China, Nepal, Bhutan, Bangladesh, Myanmar, Afghanistan (PoK)", "Longest border: Bangladesh (4,156 km)", "Line of Actual Control (LAC) — India-China, 3,488 km", "Line of Control (LoC) — India-Pakistan, J&K, 740 km"] },
  { category: "Geopolitics", topic: "Strategic Waterways", points: ["Strait of Hormuz — 80% of Gulf oil passes through", "Strait of Malacca — critical for India-China trade", "Suez Canal — India's Europe trade route", "Indian Ocean — India's strategic backyard; SAGAR doctrine (Security And Growth for All in the Region)"] },
];

const SCIENCE_TOPICS = [
  { branch: "Physics", topic: "Laws of Motion", points: ["1st Law: Body continues in its state unless acted upon by force (Inertia)", "2nd Law: F = ma (Force = mass × acceleration)", "3rd Law: Every action has equal & opposite reaction", "Application: Jet propulsion — exhaust backward → aircraft forward"] },
  { branch: "Physics", topic: "Optics", points: ["Light travels at 3×10⁸ m/s in vacuum", "Reflection: angle of incidence = angle of reflection", "Refraction: bending of light at medium boundary (Snell's Law)", "Total Internal Reflection — basis of optical fibres, mirage"] },
  { branch: "Space", topic: "ISRO Missions", points: ["Chandrayaan-3 — soft-landed on Moon's south pole, Aug 2023", "Aditya-L1 — solar observatory at L1 Lagrange point, Jan 2024", "Gaganyaan — India's first crewed mission (planned)", "GSAT/INSAT series — communication & weather satellites"] },
  { branch: "Defence Tech", topic: "Missile Systems", points: ["BrahMos — supersonic cruise missile (2.8 Mach), India-Russia", "Agni-V — ICBM, range 5000+ km, MIRV capable", "Prithvi — tactical surface-to-surface ballistic missile", "Akash — surface-to-air, replaces foreign SAM systems"] },
];

const CURRENT_AFFAIRS = [
  { date: "May 2026", category: "Defence", headline: "India-Nordic Summit — 3rd edition", detail: "Cooperation in green technology and Arctic policy emphasised. Finland & Sweden now NATO members — changes India's strategic calculus with the alliance." },
  { date: "May 2026", category: "IAF", headline: "BRICS Chairmanship 2026", detail: "India chairs BRICS in 2026. 18th BRICS Summit hosted by India. Previous: 17th BRICS — Brazil. Key focus: dedollarisation, BRICS currency debate, trade in local currencies." },
  { date: "May 2026", category: "Sports", headline: "ICC T20 World Cup 2026", detail: "India defeated New Zealand in the final at Narendra Modi Stadium, Ahmedabad. India won its second T20 World Cup (first: 2007, third overall ICC trophy)." },
  { date: "May 2026", category: "Economy", headline: "PMEGP 100% budget utilisation", detail: "PM Employment Generation Programme achieved 100% budget utilisation and exceeded target of 4.02 lakh micro-enterprises. Scheme under MSME Ministry." },
  { date: "May 2026", category: "Defence", headline: "HFCL Defence Manufacturing", detail: "HFCL announces ₹230 crore investment for defence manufacturing facility in Andhra Pradesh — part of India's Aatmanirbhar Bharat defence initiative." },
  { date: "May 2026", category: "Space", headline: "K-5 SLBM Development", detail: "India's K-5 submarine-launched ballistic missile in development. Target deployment: S-5 class nuclear submarines (projected 2032). Strengthens India's second-strike credibility under nuclear doctrine." },
  { date: "May 2026", category: "IAF", headline: "IAF Governing Body — 68th Session", detail: "India hosted 68th session of an international organisation's Governing Body meeting. Key agenda: multilateral aviation safety and airspace management frameworks." },
  { date: "Apr 2026", category: "Defence", headline: "Operation Sindoor", detail: "India conducted targeted precision strikes on terror infrastructure in Pakistan and PoK following Pahalgam terror attack. IAF Rafale jets used BrahMos and SCALP missiles. Largest military operation since 1971." },
  { date: "Apr 2026", category: "Geopolitics", headline: "Pahalgam Attack", detail: "26 tourists killed in Pahalgam, J&K — deadliest attack on civilians. Led to Operation Sindoor, suspension of Indus Waters Treaty, and expulsion of Pakistani diplomats." },
  { date: "Mar 2026", category: "Space", headline: "Gaganyaan Update", detail: "ISRO's crewed Gaganyaan mission — astronaut training ongoing at IIST Thiruvananthapuram with Russian collaboration. Test Vehicle abort mission successful." },
];

const PRACTICE_QUESTIONS = {
  english: [
    { q: "Choose the synonym of PERSPICACIOUS:", options: ["Obtuse", "Shrewd", "Verbose", "Languid"], ans: 1, exp: "Perspicacious means having a ready insight or being shrewd. Obtuse is its antonym." },
    { q: "Choose the antonym of BELLICOSE:", options: ["Aggressive", "Warlike", "Peaceful", "Hostile"], ans: 2, exp: "Bellicose means eager to fight. Its antonym is peaceful." },
    { q: "Fill in the blank: The commander gave a _____ order — just two words.", options: ["verbose", "laconic", "loquacious", "ambiguous"], ans: 1, exp: "Laconic means brief and concise. Two-word orders are classic examples." },
    { q: "Identify the error: 'Each of the pilots have completed their training.'", options: ["Each of", "the pilots", "have completed", "No error"], ans: 2, exp: "'Each' is singular, so the verb should be 'has completed', not 'have completed'." },
    { q: "Rearrange: (P) to join (Q) he aspired (R) the Indian Air Force (Q) from childhood", options: ["QRPS", "QPRS", "RPQS", "PQRS"], ans: 1, exp: "Correct order: Q-P-R = 'He aspired to join the Indian Air Force from childhood.'" },
    { q: "One-word substitution: A person who is unable to pay their debts", options: ["Miser", "Bankrupt", "Insolvent", "Pauper"], ans: 2, exp: "Insolvent specifically means legally unable to pay debts. Bankrupt is also correct but insolvent is more precise legally." },
  ],
  gk: [
    { q: "Which missile is a joint production of India and Russia?", options: ["Agni-V", "BrahMos", "Prithvi", "Akash"], ans: 1, exp: "BrahMos is a supersonic cruise missile jointly developed by India's DRDO and Russia's NPO Mashinostroyenia. Named after rivers Brahmaputra and Moskva." },
    { q: "IAF's AFA (Air Force Academy) is located at:", options: ["Jodhpur", "Dundigal, Hyderabad", "Tambaram, Chennai", "Bidar, Karnataka"], ans: 1, exp: "Air Force Academy is at Dundigal, near Hyderabad, Telangana. It is the premier training institution for IAF officers." },
    { q: "What does SAGAR stand for in India's maritime doctrine?", options: ["Security And Growth for All in the Region", "Strategic Alliance for Global And Regional", "Safety And Governance At Range", "None of these"], ans: 0, exp: "SAGAR — Security And Growth for All in the Region — was coined by PM Modi in 2015 during his Mauritius visit." },
    { q: "India's first soft landing on Moon's south pole was achieved by:", options: ["Chandrayaan-1", "Chandrayaan-2", "Chandrayaan-3", "Aditya-L1"], ans: 2, exp: "Chandrayaan-3 successfully soft-landed on Moon's south pole on 23 August 2023 — India became 1st nation to do so." },
    { q: "The Line of Actual Control (LAC) between India and China is approximately:", options: ["740 km", "1,643 km", "3,488 km", "4,156 km"], ans: 2, exp: "LAC is approximately 3,488 km. The LoC (India-Pakistan) is 740 km. India-Bangladesh border is the longest at 4,156 km." },
    { q: "IAF's motto 'Nabham Sprisham Diptam' is taken from:", options: ["Rigveda", "Bhagavad Gita (Chapter 11)", "Arthashastra", "Upanishads"], ans: 1, exp: "The motto comes from Bhagavad Gita Chapter 11 verse 24 — meaning 'Touch the sky with glory.'" },
  ],
  maths: [
    { q: "A pilot flies 600 km in 1.5 hrs. What is average speed?", options: ["350 km/h", "400 km/h", "450 km/h", "500 km/h"], ans: 1, exp: "Speed = Distance/Time = 600/1.5 = 400 km/h. Always verify units." },
    { q: "If 15% of a number is 45, the number is:", options: ["275", "300", "325", "350"], ans: 1, exp: "Let number = x. 15% of x = 45 → x = 45×100/15 = 300." },
    { q: "A and B can complete work in 12 and 18 days. Together in:", options: ["6 days", "7 days", "7.2 days", "8 days"], ans: 2, exp: "A's rate = 1/12, B's rate = 1/18. Together = 1/12 + 1/18 = 3/36 + 2/36 = 5/36. Days = 36/5 = 7.2 days." },
    { q: "Simple interest on ₹8000 at 6% p.a. for 3 years:", options: ["₹1200", "₹1440", "₹1600", "₹2160"], ans: 1, exp: "SI = PRT/100 = 8000×6×3/100 = ₹1440." },
    { q: "Ratio of ages of father & son is 4:1. Sum = 50. Father's age:", options: ["35", "40", "42", "45"], ans: 1, exp: "Father = 4x, Son = x. 4x + x = 50 → x = 10. Father = 4×10 = 40 years." },
    { q: "A train 150m long crosses a pole in 10 sec. Speed in km/h:", options: ["48", "54", "60", "72"], ans: 1, exp: "Speed = 150/10 = 15 m/s. Convert: 15×18/5 = 54 km/h." },
  ],
  reasoning: [
    { q: "Series: 2, 6, 18, 54, ?", options: ["108", "144", "162", "216"], ans: 2, exp: "Each term is multiplied by 3. 54×3 = 162." },
    { q: "If PLANE = 16-12-1-14-5, then RADAR = ?", options: ["18-1-4-1-18", "17-1-4-1-17", "18-2-4-2-18", "16-1-4-1-16"], ans: 0, exp: "A=1, B=2...Z=26. R=18, A=1, D=4, A=1, R=18. Answer: 18-1-4-1-18." },
    { q: "A is B's father. C is A's sister. D is C's mother. How is D related to B?", options: ["Grandmother", "Grand aunt", "Aunt", "Mother"], ans: 0, exp: "A is B's father. C is A's sister (so C is B's aunt). D is C's mother = A's mother = B's grandmother." },
    { q: "Odd one out: Eagle, Hawk, Bat, Falcon", options: ["Eagle", "Hawk", "Bat", "Falcon"], ans: 2, exp: "Eagle, Hawk, Falcon are birds of prey (Aves). Bat is a mammal (Chiroptera). Bat is the odd one out." },
    { q: "Complete the analogy: Cockpit : Aircraft :: Bridge : ?", options: ["Ship", "River", "Road", "Train"], ans: 0, exp: "Cockpit is the control area of an aircraft. Bridge is the control area/room of a ship." },
    { q: "If North becomes West, East becomes South — what does NE become?", options: ["SW", "NW", "SE", "NE"], ans: 0, exp: "Each direction rotates 90° anticlockwise. N→W, E→S. So NE → WS = SW." },
  ],
};

const TIMETABLE = [
  { time: "06:00–06:45", subject: "Reasoning", activity: "30 Qs — verbal + non-verbal mix", color: "#4f8ef7" },
  { time: "06:45–07:30", subject: "English", activity: "15 vocab words + 1 comprehension + 10 error-detection Qs", color: "#7c6fff" },
  { time: "07:30–08:00", subject: "Current Affairs", activity: "PIB highlights + defence news + 1 editorial", color: "#3ecf8e" },
  { time: "08:00–09:00", subject: "Break / PT", activity: "Physical fitness — IAF physical standards prep", color: "#f5c842" },
  { time: "14:00–15:00", subject: "Maths", activity: "20 timed Qs (<45 sec each) — alternate chapters daily", color: "#f5c842" },
  { time: "15:00–16:00", subject: "General Knowledge", activity: "1 static GK chapter (History/Geography/Polity) + IAF facts", color: "#3ecf8e" },
  { time: "19:00–19:30", subject: "Idioms & Phrases", activity: "5 new idioms + revise last 10", color: "#7c6fff" },
  { time: "19:30–20:00", subject: "Spatial Ability", activity: "15 figures / dot situations / pattern recognition", color: "#4f8ef7" },
  { time: "20:00–20:30", subject: "Revision / Mock", activity: "Weekdays: 20-Q sectional quiz | Saturday: Full 100-Q mock", color: "#f04e4e" },
];

const PHASES = [
  { phase: "Phase 1", label: "Foundation", weeks: "Weeks 1–3", color: "#4f8ef7", tasks: ["Complete Lucent GK: History + Geography + Polity", "Norman Lewis vocab: Chapters 1–12 (≈240 words)", "Cover all Reasoning chapter-types once", "Revise all Maths formulae and shortcuts", "Start current affairs habit: 15 min daily", "Understand every question type from past AFCAT papers"] },
  { phase: "Phase 2", label: "Intensive", weeks: "Weeks 4–6", color: "#7c6fff", tasks: ["Timed sectional tests daily (25 Qs per section)", "2 full mock tests per week + error analysis", "Deep-dive weakest areas from Phase 1 diary", "Spatial ability drills daily (25 figures/day)", "Norman Lewis: Chapters 13–28 (≈240 more words)", "IAF-specific GK deep dive: aircraft, ranks, history", "Maths speed target: 30 Qs in 20 minutes"] },
  { phase: "Phase 3", label: "Peak", weeks: "Weeks 7–8", color: "#f5c842", tasks: ["3 full mock tests per week under exam conditions", "Zero new topics — only revision and error correction", "Mistakes diary: re-solve all wrong Qs until automatic", "Current affairs blitz: last 3 months intensive", "Simulate exam day: same time, no breaks, full 2 hrs", "Review all idioms, vocab, IAF facts in one shot", "Mental conditioning: attempt order, time per section"] },
];

// ── AI HELPER ─────────────────────────────────────────────────────────────────
async function askClaude(systemPrompt, userMessage, onChunk) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });
  const data = await res.json();
  const text = data.content?.map(b => b.text || "").join("") || "Error generating response.";
  if (onChunk) onChunk(text);
  return text;
}

// ── COMPONENTS ────────────────────────────────────────────────────────────────

function NavBar({ active, setActive }) {
  const tabs = [
    { id: "dashboard", icon: "⚡", label: "Dashboard" },
    { id: "english", icon: "A", label: "English" },
    { id: "gk", icon: "🌏", label: "GK & CA" },
    { id: "maths", icon: "∑", label: "Maths" },
    { id: "reasoning", icon: "⬡", label: "Reasoning" },
    { id: "science", icon: "⚛", label: "Science" },
    { id: "history", icon: "📜", label: "History" },
    { id: "geopolitics", icon: "🗺", label: "Geopolitics" },
    { id: "practice", icon: "✏", label: "Practice" },
    { id: "timetable", icon: "📅", label: "Timetable" },
    { id: "tutor", icon: "🤖", label: "AI Tutor" },
  ];
  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(10,12,16,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)", padding: "0 1.5rem", display: "flex", alignItems: "center", gap: "4px", overflowX: "auto" }}>
      <div style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: "17px", color: "var(--accent)", marginRight: "1.5rem", whiteSpace: "nowrap", letterSpacing: "-0.5px" }}>
        AFCAT <span style={{ color: "var(--gold)" }}>300</span>
      </div>
      {tabs.map(t => (
        <button key={t.id} onClick={() => setActive(t.id)} style={{
          padding: "14px 12px", background: "none", color: active === t.id ? "var(--accent)" : "var(--muted)",
          fontSize: "12px", fontWeight: active === t.id ? 600 : 400, whiteSpace: "nowrap",
          borderBottom: active === t.id ? "2px solid var(--accent)" : "2px solid transparent",
          transition: "all .15s", display: "flex", alignItems: "center", gap: "5px"
        }}>
          <span style={{ fontSize: "14px" }}>{t.icon}</span> {t.label}
        </button>
      ))}
    </nav>
  );
}

function Tag({ children, color = "var(--accent)" }) {
  return <span style={{ background: color + "18", color, fontSize: "11px", padding: "2px 8px", borderRadius: "20px", fontWeight: 500 }}>{children}</span>;
}

function Card({ children, style = {} }) {
  return <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "1.25rem", ...style }}>{children}</div>;
}

function SectionTitle({ children, sub }) {
  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <h2 style={{ fontFamily: "var(--font-head)", fontSize: "26px", fontWeight: 700, letterSpacing: "-0.5px" }}>{children}</h2>
      {sub && <p style={{ color: "var(--muted)", fontSize: "14px", marginTop: "4px" }}>{sub}</p>}
    </div>
  );
}

// ── QUIZ ENGINE ───────────────────────────────────────────────────────────────
function Quiz({ questions, subject }) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState([]);

  const q = questions[idx];

  function choose(i) {
    if (selected !== null) return;
    setSelected(i);
    const correct = i === q.ans;
    setAnswers(prev => [...prev, { q: q.q, chosen: i, correct, ans: q.ans, exp: q.exp }]);
    if (correct) setScore(s => s + 3);
    else setScore(s => s - 1);
  }

  function next() {
    if (idx + 1 >= questions.length) { setDone(true); return; }
    setIdx(i => i + 1);
    setSelected(null);
  }

  function reset() { setIdx(0); setSelected(null); setScore(0); setDone(false); setAnswers([]); }

  if (done) return (
    <Card style={{ textAlign: "center" }}>
      <div style={{ fontSize: "48px", marginBottom: "1rem" }}>{score >= questions.length * 2 ? "🎯" : score > 0 ? "✈" : "📚"}</div>
      <div style={{ fontFamily: "var(--font-head)", fontSize: "32px", fontWeight: 800, color: score > 0 ? "var(--green)" : "var(--red)" }}>{score}/{questions.length * 3}</div>
      <div style={{ color: "var(--muted)", marginBottom: "1.5rem" }}>AFCAT score (+3/−1 system)</div>
      {answers.map((a, i) => (
        <div key={i} style={{ background: a.correct ? "#3ecf8e12" : "#f04e4e12", border: `1px solid ${a.correct ? "#3ecf8e30" : "#f04e4e30"}`, borderRadius: "var(--radius-sm)", padding: ".75rem 1rem", marginBottom: ".5rem", textAlign: "left" }}>
          <div style={{ fontSize: "13px", fontWeight: 500, marginBottom: "4px" }}>{a.correct ? "✓" : "✗"} {a.q}</div>
          <div style={{ fontSize: "12px", color: "var(--muted)" }}>{a.exp}</div>
        </div>
      ))}
      <button onClick={reset} style={{ marginTop: "1rem", background: "var(--accent)", color: "#fff", padding: "10px 24px", borderRadius: "var(--radius-sm)", fontSize: "14px" }}>Retry</button>
    </Card>
  );

  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
        <Tag color="var(--accent)">{subject}</Tag>
        <span style={{ fontSize: "13px", color: "var(--muted)" }}>Q {idx + 1}/{questions.length} · Score: <b style={{ color: score >= 0 ? "var(--green)" : "var(--red)" }}>{score}</b></span>
      </div>
      <div style={{ fontFamily: "var(--font-head)", fontSize: "17px", fontWeight: 600, marginBottom: "1.25rem", lineHeight: 1.4 }}>{q.q}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "1rem" }}>
        {q.options.map((o, i) => {
          let bg = "var(--surface2)", border = "var(--border2)", color = "var(--text)";
          if (selected !== null) {
            if (i === q.ans) { bg = "#3ecf8e18"; border = "#3ecf8e50"; color = "var(--green)"; }
            else if (i === selected && selected !== q.ans) { bg = "#f04e4e18"; border = "#f04e4e50"; color = "var(--red)"; }
          } else if (selected === i) { bg = "#4f8ef718"; border = "#4f8ef750"; }
          return (
            <button key={i} onClick={() => choose(i)} style={{ background: bg, border: `1px solid ${border}`, borderRadius: "var(--radius-sm)", padding: "10px 14px", textAlign: "left", fontSize: "14px", color, transition: "all .15s" }}>
              <span style={{ fontFamily: "var(--font-mono)", marginRight: "8px", opacity: 0.5 }}>{String.fromCharCode(65 + i)}.</span>{o}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div style={{ background: "var(--surface2)", borderRadius: "var(--radius-sm)", padding: ".75rem 1rem", marginBottom: "1rem" }}>
          <div style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "3px" }}>Explanation</div>
          <div style={{ fontSize: "13px" }}>{q.exp}</div>
        </div>
      )}
      {selected !== null && <button onClick={next} style={{ background: "var(--accent)", color: "#fff", padding: "10px 20px", borderRadius: "var(--radius-sm)", fontSize: "14px", width: "100%" }}>{idx + 1 >= questions.length ? "See Results" : "Next Question →"}</button>}
    </Card>
  );
}

// ── VOCAB CARD ─────────────────────────────────────────────────────────────────
function VocabCard() {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const v = VOCAB_BANK[idx % VOCAB_BANK.length];

  return (
    <div>
      <div onClick={() => setFlipped(f => !f)} style={{ cursor: "pointer", background: flipped ? "var(--surface2)" : "linear-gradient(135deg, #4f8ef720, #7c6fff20)", border: "1px solid var(--border2)", borderRadius: "var(--radius)", padding: "2rem", minHeight: "180px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", transition: "all .3s" }}>
        {!flipped ? (
          <>
            <div style={{ fontFamily: "var(--font-head)", fontSize: "28px", fontWeight: 800, marginBottom: "8px" }}>{v.word}</div>
            <div style={{ color: "var(--muted)", fontSize: "13px" }}>Tap to reveal meaning</div>
          </>
        ) : (
          <>
            <Tag color="var(--accent)" style={{ marginBottom: "8px" }}>Meaning</Tag>
            <div style={{ fontSize: "16px", marginBottom: "12px", marginTop: "8px" }}>{v.meaning}</div>
            <div style={{ fontSize: "13px", color: "var(--muted)", fontStyle: "italic", marginBottom: "8px" }}>{v.example}</div>
            <div style={{ fontSize: "12px" }}><span style={{ color: "var(--red)" }}>Antonym:</span> {v.antonym}</div>
          </>
        )}
      </div>
      <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
        <button onClick={() => { setIdx(i => (i - 1 + VOCAB_BANK.length) % VOCAB_BANK.length); setFlipped(false); }} style={{ flex: 1, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "8px", color: "var(--text)", fontSize: "14px" }}>← Prev</button>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: "13px" }}>{(idx % VOCAB_BANK.length) + 1}/{VOCAB_BANK.length}</div>
        <button onClick={() => { setIdx(i => (i + 1) % VOCAB_BANK.length); setFlipped(false); }} style={{ flex: 1, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "8px", color: "var(--text)", fontSize: "14px" }}>Next →</button>
      </div>
    </div>
  );
}

// ── AI TUTOR ──────────────────────────────────────────────────────────────────
function AITutor() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Jai Hind, Ayush! I'm your personal AFCAT AI tutor. Ask me anything — vocab explanations, GK doubts, maths solutions, reasoning tricks, IAF history, current affairs. Go for 300." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(m => [...m, { role: "user", text: userMsg }]);
    setLoading(true);
    const sys = `You are an expert AFCAT exam tutor for Ayush Singh who is targeting 300/300 in AFCAT 2 2026 for the Flying Branch. You explain things clearly, give examples relevant to the Indian Air Force and defence context, and motivate him. Keep answers concise but complete. When solving maths, show step-by-step working. For GK, give memorable mnemonics. For English, give etymology where useful. Always end with a one-line motivation.`;
    const reply = await askClaude(sys, userMsg);
    setMessages(m => [...m, { role: "assistant", text: reply }]);
    setLoading(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "600px" }}>
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", padding: "1rem", background: "var(--surface)", borderRadius: "var(--radius)", border: "1px solid var(--border)", marginBottom: "12px" }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "80%", padding: "10px 14px", borderRadius: m.role === "user" ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
              background: m.role === "user" ? "var(--accent)" : "var(--surface2)",
              color: m.role === "user" ? "#fff" : "var(--text)", fontSize: "14px", lineHeight: 1.6, whiteSpace: "pre-wrap"
            }}>{m.text}</div>
          </div>
        ))}
        {loading && <div style={{ color: "var(--muted)", fontSize: "13px", fontStyle: "italic" }}>Tutor is thinking...</div>}
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask anything — vocab, GK, maths, IAF facts, strategy..." style={{ flex: 1, background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: "var(--radius-sm)", padding: "12px 14px", color: "var(--text)", fontSize: "14px" }} />
        <button onClick={send} style={{ background: "var(--accent)", color: "#fff", padding: "12px 20px", borderRadius: "var(--radius-sm)", fontSize: "14px" }}>Send</button>
      </div>
    </div>
  );
}

// ── GMAIL REMINDER PANEL ──────────────────────────────────────────────────────
function ReminderSent({ onClose }) {
  return (
    <div style={{ background: "#3ecf8e12", border: "1px solid #3ecf8e40", borderRadius: "var(--radius)", padding: "1.25rem", marginBottom: "1rem" }}>
      <div style={{ color: "var(--green)", fontWeight: 600, marginBottom: "4px" }}>✓ Draft created in Gmail</div>
      <div style={{ color: "var(--muted)", fontSize: "13px" }}>Open Gmail to review and send your study reminder. The draft is ready in your Drafts folder.</div>
      <button onClick={onClose} style={{ marginTop: "8px", background: "none", border: "1px solid var(--border2)", borderRadius: "var(--radius-sm)", padding: "6px 14px", color: "var(--muted)", fontSize: "12px" }}>Dismiss</button>
    </div>
  );
}

// ── PAGES ─────────────────────────────────────────────────────────────────────

function Dashboard({ setActive }) {
  const stats = [
    { label: "Target score", value: "300/300", color: "var(--gold)" },
    { label: "Branch", value: "Flying", color: "var(--accent)" },
    { label: "Days to exam", value: "~90", color: "var(--green)" },
    { label: "Accuracy needed", value: "100%", color: "var(--red)" },
  ];

  const quickLinks = [
    { label: "Today's vocab (5 words)", page: "english", color: "var(--accent2)" },
    { label: "Daily practice quiz", page: "practice", color: "var(--accent)" },
    { label: "Current affairs", page: "gk", color: "var(--green)" },
    { label: "Ask AI Tutor", page: "tutor", color: "var(--gold)" },
  ];

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ fontFamily: "var(--font-head)", fontSize: "13px", color: "var(--muted)", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "8px" }}>AFCAT 2 2026 · Flying Branch</div>
        <h1 style={{ fontFamily: "var(--font-head)", fontSize: "38px", fontWeight: 800, letterSpacing: "-1px", lineHeight: 1.1, marginBottom: "8px" }}>
          Welcome back,<br /><span style={{ color: "var(--accent)" }}>Ayush.</span>
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "15px" }}>Target: 300/300. Application filed. Now it's war.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "1.5rem" }}>
        {stats.map(s => (
          <Card key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-head)", fontSize: "24px", fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "4px" }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "1.5rem" }}>
        <Card>
          <div style={{ fontFamily: "var(--font-head)", fontSize: "15px", fontWeight: 600, marginBottom: "1rem" }}>Today's word</div>
          <VocabCard />
        </Card>
        <Card>
          <div style={{ fontFamily: "var(--font-head)", fontSize: "15px", fontWeight: 600, marginBottom: "1rem" }}>Quick access</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {quickLinks.map(l => (
              <button key={l.label} onClick={() => setActive(l.page)} style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "10px 14px", textAlign: "left", color: "var(--text)", fontSize: "13px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {l.label} <span style={{ color: l.color }}>→</span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ fontFamily: "var(--font-head)", fontSize: "15px", fontWeight: 600, marginBottom: "1rem" }}>Latest current affairs <Tag color="var(--green)">Today</Tag></div>
        {CURRENT_AFFAIRS.slice(0, 3).map((c, i) => (
          <div key={i} style={{ display: "flex", gap: "12px", padding: ".75rem 0", borderTop: i > 0 ? "1px solid var(--border)" : "none" }}>
            <Tag color={c.category === "IAF" ? "var(--accent)" : c.category === "Defence" ? "var(--red)" : "var(--green)"}>{c.category}</Tag>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "14px", fontWeight: 500 }}>{c.headline}</div>
              <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>{c.detail.slice(0, 80)}...</div>
            </div>
            <div style={{ fontSize: "11px", color: "var(--dim)", whiteSpace: "nowrap" }}>{c.date}</div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function EnglishPage() {
  const [tab, setTab] = useState("vocab");
  const tabs = [["vocab", "Vocabulary"], ["idioms", "Idioms & Phrases"], ["quiz", "Practice Quiz"], ["tips", "Comprehension Tips"]];
  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="Master vocabulary, grammar, idioms & comprehension for 25/25">English — Verbal Ability</SectionTitle>
      <div style={{ display: "flex", gap: "6px", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {tabs.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ padding: "8px 16px", borderRadius: "var(--radius-sm)", background: tab === id ? "var(--accent)" : "var(--surface2)", border: `1px solid ${tab === id ? "var(--accent)" : "var(--border)"}`, color: tab === id ? "#fff" : "var(--muted)", fontSize: "13px" }}>{label}</button>
        ))}
      </div>

      {tab === "vocab" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div>
            <Card style={{ marginBottom: "12px" }}>
              <div style={{ fontFamily: "var(--font-head)", fontSize: "15px", fontWeight: 600, marginBottom: "1rem" }}>Flashcard drill</div>
              <VocabCard />
            </Card>
          </div>
          <div>
            <Card>
              <div style={{ fontFamily: "var(--font-head)", fontSize: "15px", fontWeight: 600, marginBottom: "1rem" }}>Full vocab bank ({VOCAB_BANK.length} words)</div>
              <div style={{ maxHeight: "400px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
                {VOCAB_BANK.map((v, i) => (
                  <div key={i} style={{ background: "var(--surface2)", borderRadius: "var(--radius-sm)", padding: "8px 12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2px" }}>
                      <span style={{ fontWeight: 600, fontSize: "14px" }}>{v.word}</span>
                      <Tag color="var(--red)" style={{ fontSize: "10px" }}>≠ {v.antonym}</Tag>
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{v.meaning}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "idioms" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {IDIOMS.map((item, i) => (
            <Card key={i}>
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--accent)", minWidth: "24px", marginTop: "2px" }}>{String(i + 1).padStart(2, "0")}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "15px", marginBottom: "4px" }}>"{item.phrase}"</div>
                  <div style={{ fontSize: "14px", marginBottom: "4px" }}>{item.meaning}</div>
                  <div style={{ fontSize: "12px", color: "var(--muted)", fontStyle: "italic" }}>{item.context}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "quiz" && <Quiz questions={PRACTICE_QUESTIONS.english} subject="English" />}

      {tab === "tips" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {[
            { tip: "The PQRS Rearrangement Method", detail: "Always find the opening sentence first (one that introduces a topic without referring to something prior). Then find the closing sentence (one that concludes or wraps up). Fill the middle with logical connectors (however, therefore, moreover, nevertheless)." },
            { tip: "Reading Comprehension — Skim, Don't Read", detail: "Read the questions FIRST. Then skim the passage for specific answers. For inference questions, re-read the relevant paragraph carefully. AFCAT passages are 200–250 words — you have ~4 minutes per passage at target speed." },
            { tip: "Error Detection — The 5 Common Error Types", detail: "1. Subject-verb disagreement (each/every = singular). 2. Wrong tense sequence. 3. Wrong article (a/an/the). 4. Wrong preposition. 5. Pronoun-antecedent mismatch. Read the sentence aloud mentally — the wrong part will sound unnatural." },
            { tip: "Cloze Test Strategy", detail: "Read the full passage before filling any blank. The blanks test contextual logic, not just grammar. Use process of elimination — wrong options are usually wrong in meaning, not just grammar. Keep the tone consistent throughout the passage." },
            { tip: "Synonym/Antonym Trap", detail: "AFCAT often gives 2 very close options. Use etymology: Latin 'bene' = good (benevolent = good will). Greek 'philo' = love (philanthropist = love of people). Root knowledge eliminates wrong options instantly." },
          ].map((t, i) => (
            <Card key={i}>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 600, fontSize: "15px", color: "var(--accent)", marginBottom: "8px" }}>{t.tip}</div>
              <div style={{ fontSize: "14px", lineHeight: 1.7, color: "var(--text)" }}>{t.detail}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function GKPage() {
  const [tab, setTab] = useState("ca");
  const tabs = [["ca", "Current Affairs"], ["quiz", "GK Quiz"], ["iaf", "IAF Facts"]];
  const iafFacts = [
    ["Founded", "8 October 1932"],
    ["Air Force Day", "8 October (annually)"],
    ["Motto", "Nabham Sprisham Diptam (Touch the sky with glory)"],
    ["Source of motto", "Bhagavad Gita, Chapter 11"],
    ["HQ", "Vayu Bhavan, New Delhi"],
    ["Air Force Academy", "Dundigal, Hyderabad, Telangana"],
    ["Chief of Air Staff (CAS)", "Check latest — changes periodically"],
    ["Command HQ", "Western, Eastern, Southern, SW, Central, Maintenance, Training"],
    ["Rank — highest", "Marshal of the Indian Air Force (honorary wartime)"],
    ["Rank — operational highest", "Air Chief Marshal (4 stars)"],
    ["Rafale inducted", "36 aircraft — 7 & 17 Sqn 'Golden Arrows'"],
    ["Tejas Mk1A", "83 ordered from HAL — indigenously designed LCA"],
    ["LCH Prachand", "Light Combat Helicopter — indigenous, inducted 2022"],
    ["BrahMos air-launched", "IAF Su-30MKI capable of firing BrahMos-A"],
    ["First IAF air chief", "Air Marshal Thomas Elmhirst (British), then S. Mukherjee (Indian)"],
    ["Param Vir Chakra (IAF)", "Flying Officer Nirmal Jit Singh Sekhon — 1971 War"],
  ];

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="Current affairs, GK, and IAF-specific knowledge for 25/25">General Knowledge & Current Affairs</SectionTitle>
      <div style={{ display: "flex", gap: "6px", marginBottom: "1.5rem" }}>
        {tabs.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{ padding: "8px 16px", borderRadius: "var(--radius-sm)", background: tab === id ? "var(--green)" : "var(--surface2)", border: `1px solid ${tab === id ? "var(--green)" : "var(--border)"}`, color: tab === id ? "#fff" : "var(--muted)", fontSize: "13px" }}>{label}</button>
        ))}
      </div>

      {tab === "ca" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {CURRENT_AFFAIRS.map((c, i) => (
            <Card key={i}>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <Tag color={c.category === "IAF" ? "var(--accent)" : c.category === "Defence" ? "var(--red)" : c.category === "Space" ? "var(--accent2)" : "var(--green)"}>{c.category}</Tag>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: "15px", marginBottom: "4px" }}>{c.headline}</div>
                  <div style={{ fontSize: "13px", color: "var(--muted)", lineHeight: 1.6 }}>{c.detail}</div>
                </div>
                <div style={{ fontSize: "11px", color: "var(--dim)", whiteSpace: "nowrap" }}>{c.date}</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "quiz" && <Quiz questions={PRACTICE_QUESTIONS.gk} subject="General Knowledge" />}

      {tab === "iaf" && (
        <Card>
          <div style={{ fontFamily: "var(--font-head)", fontSize: "15px", fontWeight: 600, marginBottom: "1rem" }}>IAF must-know facts for flying branch</div>
          {iafFacts.map(([label, value], i) => (
            <div key={i} style={{ display: "flex", gap: "12px", padding: ".6rem 0", borderTop: i > 0 ? "1px solid var(--border)" : "none", alignItems: "flex-start" }}>
              <div style={{ fontSize: "13px", color: "var(--muted)", minWidth: "180px", flexShrink: 0 }}>{label}</div>
              <div style={{ fontSize: "13px", fontWeight: 500 }}>{value}</div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

function MathsPage() {
  const formulas = [
    { topic: "Speed, Distance, Time", f: ["Speed = Distance ÷ Time", "Distance = Speed × Time", "Train crossing pole: Time = Train Length ÷ Speed", "Relative speed (same dir) = S1 − S2; (opp dir) = S1 + S2", "Convert m/s → km/h: multiply by 18/5"] },
    { topic: "Percentage", f: ["% increase = (Increase/Original) × 100", "% decrease = (Decrease/Original) × 100", "If A is x% more than B: B is x/(100+x)×100 % less than A", "Successive discounts a% & b%: Net = a + b − ab/100"] },
    { topic: "Simple & Compound Interest", f: ["SI = PRT/100", "CI = P(1 + R/100)^T − P", "CI − SI = P(R/100)² for 2 years", "Effective annual rate (half-yearly): R_eff = (1 + R/200)² − 1"] },
    { topic: "Time & Work", f: ["If A does in a days, rate = 1/a per day", "A+B together: (a×b)/(a+b) days", "Pipes: Fill rate +, Drain rate −", "Work = Rate × Time — always use rate form"] },
    { topic: "Ratio & Proportion", f: ["a:b = c:d → ad = bc (cross product)", "Mean proportion of a & c: √(ac)", "If A:B = x:y and B:C = y:z → A:B:C = x:y:z", "Partnership: profit ratio = capital × time ratio"] },
    { topic: "Mensuration", f: ["Circle: Area = πr², Circumference = 2πr", "Triangle: Area = ½ × base × height", "Rectangle: Area = l×b, Perimeter = 2(l+b)", "Cube: Volume = a³, Surface = 6a²", "Cylinder: V = πr²h, CSA = 2πrh"] },
  ];

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="All formulae, shortcuts, and timed practice for 18/18">Numerical Ability</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "1.5rem" }}>
        {formulas.map((f, i) => (
          <Card key={i}>
            <div style={{ fontFamily: "var(--font-head)", fontWeight: 600, fontSize: "14px", color: "var(--gold)", marginBottom: "10px" }}>{f.topic}</div>
            {f.f.map((line, j) => (
              <div key={j} style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text)", padding: "3px 0", lineHeight: 1.5 }}>→ {line}</div>
            ))}
          </Card>
        ))}
      </div>
      <Quiz questions={PRACTICE_QUESTIONS.maths} subject="Maths" />
    </div>
  );
}

function ReasoningPage() {
  const tricks = [
    { type: "Number Series", trick: "Check difference, then difference of difference, then ratio. If none work, check squares/cubes of position numbers. Common patterns: +n, ×n, prime series, Fibonacci." },
    { type: "Coding-Decoding", trick: "Check: opposite letters (A↔Z, B↔Y), +n shift (A+2=C), position reversal, word reversal. Most AFCAT codes use +1/+2 letter shift or direct A=1,B=2 position coding." },
    { type: "Blood Relations", trick: "Draw a family tree immediately. Never try to hold the chain in your head. Use symbols: □ for male, ○ for female, = for married, vertical line for children." },
    { type: "Direction & Distance", trick: "Draw every turn on paper. Always start facing North unless stated otherwise. Final answer is straight-line distance (Pythagorean theorem if needed), not path length." },
    { type: "Analogy", trick: "State the relationship in a sentence: 'Cockpit is to Aircraft as [?] is to [?]'. This forces you to identify the exact relationship type: part-whole, tool-user, cause-effect, sequence." },
    { type: "Spatial / Dot Situation", trick: "This is IAF-specific and pilot-aptitude focused. Rotate shapes mentally in clockwise steps. Practice daily with R.S. Aggarwal non-verbal book. Speed comes only from repetition — no shortcut here." },
  ];

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="Highest weightage section — 35 questions, 105 marks. Master this first.">Reasoning & Military Aptitude</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "1.5rem" }}>
        {tricks.map((t, i) => (
          <Card key={i}>
            <div style={{ display: "flex", gap: "12px" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--accent2)", minWidth: "28px", marginTop: "2px" }}>{String(i + 1).padStart(2, "0")}</div>
              <div>
                <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "14px", color: "var(--accent2)", marginBottom: "6px" }}>{t.type}</div>
                <div style={{ fontSize: "13px", lineHeight: 1.7 }}>{t.trick}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Quiz questions={PRACTICE_QUESTIONS.reasoning} subject="Reasoning" />
    </div>
  );
}

function SciencePage() {
  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="Physics, space, defence tech — as asked in AFCAT GK section">Science & Technology</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {SCIENCE_TOPICS.map((s, i) => (
          <Card key={i}>
            <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
              <Tag color={s.branch === "Physics" ? "var(--accent)" : s.branch === "Space" ? "var(--accent2)" : "var(--red)"}>{s.branch}</Tag>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "16px" }}>{s.topic}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
              {s.points.map((p, j) => (
                <div key={j} style={{ background: "var(--surface2)", borderRadius: "var(--radius-sm)", padding: "8px 12px", fontSize: "13px", lineHeight: 1.5 }}>
                  <span style={{ color: "var(--accent)", marginRight: "6px" }}>→</span>{p}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function HistoryPage() {
  const [active, setActive] = useState(null);
  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="Ancient, medieval, and modern India — click any topic to expand">Indian History</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {HISTORY_TOPICS.map((h, i) => (
          <div key={i}>
            <button onClick={() => setActive(active === i ? null : i)} style={{
              width: "100%", background: "var(--surface)", border: `1px solid ${active === i ? "var(--accent)" : "var(--border)"}`,
              borderRadius: "var(--radius)", padding: "1rem 1.25rem", textAlign: "left", color: "var(--text)",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <div>
                <Tag color={h.era === "Ancient India" ? "var(--gold)" : h.era === "Medieval India" ? "var(--accent2)" : "var(--green)"}>{h.era}</Tag>
                <span style={{ marginLeft: "10px", fontFamily: "var(--font-head)", fontWeight: 600, fontSize: "15px" }}>{h.topic}</span>
              </div>
              <span style={{ color: "var(--muted)" }}>{active === i ? "▲" : "▼"}</span>
            </button>
            {active === i && (
              <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderTop: "none", borderRadius: "0 0 var(--radius) var(--radius)", padding: "1rem 1.25rem" }}>
                {h.points.map((p, j) => (
                  <div key={j} style={{ display: "flex", gap: "10px", padding: "5px 0" }}>
                    <span style={{ color: "var(--accent)", fontSize: "14px" }}>•</span>
                    <span style={{ fontSize: "14px", lineHeight: 1.6 }}>{p}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function GeopoliticsPage() {
  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="Geography, borders, waterways, and global affairs">Geography & Geopolitics</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {GEOGRAPHY_TOPICS.map((g, i) => (
          <Card key={i}>
            <div style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
              <Tag color={g.category === "Physical" ? "var(--green)" : "var(--red)"}>{g.category}</Tag>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "16px" }}>{g.topic}</div>
            </div>
            {g.points.map((p, j) => (
              <div key={j} style={{ display: "flex", gap: "8px", padding: "4px 0" }}>
                <span style={{ color: "var(--green)", fontSize: "14px" }}>→</span>
                <span style={{ fontSize: "13px", lineHeight: 1.6 }}>{p}</span>
              </div>
            ))}
          </Card>
        ))}
      </div>
    </div>
  );
}

function PracticePage() {
  const [subject, setSubject] = useState("english");
  const subjects = [["english", "English", "var(--accent2)"], ["gk", "GK", "var(--green)"], ["maths", "Maths", "var(--gold)"], ["reasoning", "Reasoning", "var(--accent)"]];
  return (
    <div style={{ maxWidth: "700px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="+3 for correct, −1 for wrong. Aim for 100% accuracy.">Daily Practice Papers</SectionTitle>
      <div style={{ display: "flex", gap: "8px", marginBottom: "1.5rem" }}>
        {subjects.map(([id, label, color]) => (
          <button key={id} onClick={() => setSubject(id)} style={{ padding: "8px 18px", borderRadius: "var(--radius-sm)", background: subject === id ? color : "var(--surface2)", border: `1px solid ${subject === id ? color : "var(--border)"}`, color: subject === id ? (id === "maths" ? "#000" : "#fff") : "var(--muted)", fontSize: "13px" }}>{label}</button>
        ))}
      </div>
      <Quiz key={subject} questions={PRACTICE_QUESTIONS[subject]} subject={subject.toUpperCase()} />
    </div>
  );
}

function TimetablePage() {
  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="Your 300/300 daily routine — 5–6 hours of disciplined prep">Study Timetable</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "2rem" }}>
        {TIMETABLE.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: "0", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden" }}>
            <div style={{ background: t.color + "18", borderRight: `3px solid ${t.color}`, padding: ".85rem 1rem", minWidth: "110px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: t.color, textAlign: "center" }}>{t.time}</span>
            </div>
            <div style={{ flex: 1, padding: ".85rem 1rem" }}>
              <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "2px" }}>{t.subject}</div>
              <div style={{ fontSize: "13px", color: "var(--muted)" }}>{t.activity}</div>
            </div>
          </div>
        ))}
      </div>

      <SectionTitle sub="3 phases to 300 — stick to the sequence">Preparation Phases</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
        {PHASES.map((p, i) => (
          <Card key={i} style={{ borderTop: `3px solid ${p.color}` }}>
            <div style={{ fontFamily: "var(--font-head)", fontWeight: 800, fontSize: "22px", color: p.color }}>{p.phase}</div>
            <div style={{ fontFamily: "var(--font-head)", fontWeight: 600, fontSize: "14px", marginBottom: "2px" }}>{p.label}</div>
            <div style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "12px" }}>{p.weeks}</div>
            {p.tasks.map((task, j) => (
              <div key={j} style={{ display: "flex", gap: "8px", padding: "3px 0", fontSize: "12px", lineHeight: 1.5 }}>
                <span style={{ color: p.color, flexShrink: 0 }}>✓</span><span>{task}</span>
              </div>
            ))}
          </Card>
        ))}
      </div>
    </div>
  );
}

function AITutorPage() {
  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      <SectionTitle sub="Powered by Claude. Ask anything — vocab, doubts, strategies, IAF facts, mock Qs.">AI Tutor — Your Personal Coach</SectionTitle>
      <AITutor />
    </div>
  );
}

// ── ROOT APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [active, setActive] = useState("dashboard");
  const [reminderSent, setReminderSent] = useState(false);

  const pages = { dashboard: Dashboard, english: EnglishPage, gk: GKPage, maths: MathsPage, reasoning: ReasoningPage, science: SciencePage, history: HistoryPage, geopolitics: GeopoliticsPage, practice: PracticePage, timetable: TimetablePage, tutor: AITutorPage };
  const Page = pages[active] || Dashboard;

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <NavBar active={active} setActive={setActive} />
      {reminderSent && (
        <div style={{ maxWidth: "900px", margin: "1rem auto 0", padding: "0 1.5rem" }}>
          <ReminderSent onClose={() => setReminderSent(false)} />
        </div>
      )}
      <Page setActive={setActive} />
    </>
  );
}
