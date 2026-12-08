import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  GitBranch, GitCommit, GitMerge, Search, Sparkles, Layers,
  MessageSquare, Compass, Zap, BarChart3, Settings,
  ChevronLeft, ChevronRight, Menu, X, Copy, Check,
  AlertCircle, ZoomIn, ZoomOut, Maximize2,
  FileCode, Users, ArrowRight, ShieldAlert,
  Send, ChevronDown, ChevronUp, Activity, HardDrive,
  Command, Clock
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip as RechartsTooltip, CartesianGrid, Cell
} from 'recharts';

/* ============================================================================
   1. KOLIBRIE-INSPIRED EDITORIAL DESIGN SYSTEM & FONT DECLARATIONS
   ============================================================================ */
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=JetBrains+Mono:wght@400;500;600&family=Playfair:opsz,wdth,wght@5..1200,87.5..112.5,300..900&family=Titan+One&family=Yellowtail&display=swap');

  :root {
    --cream: #faf3e4;
    --ink: #141110;
    --ink-soft: rgba(20, 17, 16, 0.62);
    --ink-line: rgba(20, 17, 16, 0.12);
    --ink-line-strong: rgba(20, 17, 16, 0.24);
    --tomato: #ef4a23;
    --butter: #ffd46e;
    --sky: #8fc6e8;
    --pink: #f6a9c2;
    --sage: #b9c48a;
    --white: #ffffff;
    --night: #141110;
    --page: #faf3e4;
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    background-color: var(--page);
    color: var(--ink);
    font-family: 'Archivo', -apple-system, BlinkMacSystemFont, sans-serif;
    overflow-x: clip;
    transition: background-color 0.7s cubic-bezier(0.65, 0.05, 0, 1), color 0.7s cubic-bezier(0.65, 0.05, 0, 1);
  }

  /* Condensed Heavy Grotesk Headlines */
  .font-k-display {
    font-family: 'Archivo', sans-serif;
    font-variation-settings: "wght" 700, "wdth" 72;
    text-transform: uppercase;
    letter-spacing: -0.02em;
    line-height: 0.84;
  }

  .font-k-card {
    font-family: 'Archivo', sans-serif;
    font-variation-settings: "wght" 800, "wdth" 72;
    text-transform: uppercase;
    letter-spacing: -0.02em;
    line-height: 0.86;
  }

  /* High-Contrast Playfair 2.0 Serif */
  .font-k-serif-alt {
    font-family: 'Playfair', serif;
    font-variation-settings: "wght" 300, "wdth" 87.5, "opsz" 120;
    letter-spacing: -0.035em;
    text-transform: uppercase;
  }

  .font-k-eyebrow {
    font-family: 'Playfair', serif;
    font-variation-settings: "wght" 500, "wdth" 87.5, "opsz" 40;
    letter-spacing: -0.03em;
    line-height: 1.05;
  }

  .font-k-editorial {
    font-family: 'Playfair', serif;
    font-variation-settings: "wght" 400, "wdth" 100, "opsz" 20;
    letter-spacing: -0.01em;
    line-height: 1.4;
  }

  /* Script Wordmark & Bubbly Stickers */
  .font-k-script {
    font-family: 'Yellowtail', cursive;
  }

  .font-k-sticker {
    font-family: 'Titan One', sans-serif;
    color: var(--tomato);
    -webkit-text-stroke: 0.28rem var(--cream);
    paint-order: stroke fill;
  }

  .font-mono-code {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }

  /* Editorial Surface Cards */
  .k-card {
    background: var(--white);
    border: 1px solid var(--ink-line);
    box-shadow: 0 10px 28px -12px rgba(20, 17, 16, 0.08);
    transition: border-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .k-card:hover {
    border-color: rgba(20, 17, 16, 0.26);
    box-shadow: 0 16px 36px -14px rgba(20, 17, 16, 0.14);
  }

  /* Cursor Marquee Pill */
  @keyframes cursorMarqueeScroll {
    0% { transform: translateX(0%); }
    100% { transform: translateX(-100%); }
  }

  .cursor-marquee-track {
    animation: cursorMarqueeScroll 3.2s linear infinite;
  }

  /* Client Icon Marquee */
  @keyframes stripMarqueeLeft {
    0% { transform: translateX(0%); }
    100% { transform: translateX(-50%); }
  }

  .strip-marquee {
    display: flex;
    width: max-content;
    animation: stripMarqueeLeft 28s linear infinite;
  }

  .strip-marquee:hover {
    animation-play-state: paused;
  }

  /* Load Wipe Unwind */
  @keyframes wipeUnwind {
    0% { stroke-dashoffset: 0; stroke-width: 300; opacity: 1; }
    72% { stroke-dashoffset: -4200; stroke-width: 55; opacity: 1; }
    100% { stroke-dashoffset: -4800; stroke-width: 12; opacity: 0; }
  }

  .wipe-path-anim {
    stroke-dasharray: 4800;
    stroke-dashoffset: 0;
    animation: wipeUnwind 1.25s cubic-bezier(0.45, 0, 0.55, 1) 0.25s forwards;
  }

  /* Text Reveal */
  @keyframes charRise {
    0% { opacity: 0; transform: translateY(115%); }
    100% { opacity: 1; transform: translateY(0%); }
  }

  .k-char-reveal {
    display: inline-block;
    animation: charRise 0.85s cubic-bezier(0.16, 1, 0.3, 1) both;
  }

  /* Arrow Square Hover */
  .k-arrow-wrap {
    position: relative;
    overflow: hidden;
  }

  .k-arrow-copy {
    transition: transform 0.525s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  .k-link-cta:hover .k-arrow-copy {
    transform: translateY(100%);
  }

  /* Hand-drawn SVG Underline */
  @keyframes drawStrokeIn {
    0% { stroke-dashoffset: 650; }
    100% { stroke-dashoffset: 0; }
  }

  .k-draw-path {
    stroke-dasharray: 650;
    stroke-dashoffset: 650;
    transition: stroke-dashoffset 0.5s cubic-bezier(0.45, 0, 0.55, 1);
  }

  .k-draw-trigger:hover .k-draw-path,
  .k-draw-always .k-draw-path {
    stroke-dashoffset: 0;
  }

  .k-draw-always .k-draw-path {
    animation: drawStrokeIn 0.7s cubic-bezier(0.45, 0, 0.55, 1) 0.7s both;
  }

  /* Rotating Circular Badge */
  @keyframes slowSpin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .k-badge-spin {
    animation: slowSpin 18s linear infinite;
  }

  /* Progress Indeterminate */
  @keyframes horizontalIndeterminate {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(260%); }
  }

  .progress-indeterminate {
    width: 42%;
    animation: horizontalIndeterminate 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }

  @keyframes modalPop {
    0% { opacity: 0; transform: scale(0.97) translateY(6px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
  }

  .anim-modal-pop {
    animation: modalPop 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .reduced-motion *,
  .reduced-motion *::before,
  .reduced-motion *::after {
    animation: none !important;
    transition: none !important;
  }
`;

/* ============================================================================
   2. HAND-DRAWN SVG UNDERLINE VARIANTS (EXACT KOLIBRIE STROKES)
   ============================================================================ */
const DRAW_LINE_PATHS = [
  'M5 20.9999C26.7762 16.2245 49.5532 11.5572 71.7979 14.6666C84.9553 16.5057 97.0392 21.8432 109.987 24.3888C116.413 25.6523 123.012 25.5143 129.042 22.6388C135.981 19.3303 142.586 15.1422 150.092 13.3333C156.799 11.7168 161.702 14.6225 167.887 16.8333C181.562 21.7212 194.975 22.6234 209.252 21.3888C224.678 20.0548 239.912 17.991 255.42 18.3055C272.027 18.6422 288.409 18.867 305 17.9999',
  'M5 24.2592C26.233 20.2879 47.7083 16.9968 69.135 13.8421C98.0469 9.5853 128.407 4.02322 158.059 5.14674C172.583 5.69708 187.686 8.66104 201.598 11.9696C207.232 13.3093 215.437 14.9471 220.137 18.3619C224.401 21.4596 220.737 25.6575 217.184 27.6168C208.309 32.5097 197.199 34.281 186.698 34.8486C183.159 35.0399 147.197 36.2657 155.105 26.5837C158.11 22.9053 162.993 20.6229 167.764 18.7924C178.386 14.7164 190.115 12.1115 201.624 10.3984C218.367 7.90626 235.528 7.06127 252.521 7.49276C258.455 7.64343 264.389 7.92791 270.295 8.41825C280.321 9.25056 296 10.8932 305 13.0242',
  'M5 29.5014C9.61174 24.4515 12.9521 17.9873 20.9532 17.5292C23.7742 17.3676 27.0987 17.7897 29.6575 19.0014C33.2644 20.7093 35.6481 24.0004 39.4178 25.5014C48.3911 29.0744 55.7503 25.7731 63.3048 21.0292C67.9902 18.0869 73.7668 16.1366 79.3721 17.8903C85.1682 19.7036 88.2173 26.2464 94.4121 27.2514C102.584 28.5771 107.023 25.5064 113.276 20.6125C119.927 15.4067 128.83 12.3333 137.249 15.0014C141.418 16.3225 143.116 18.7528 146.581 21.0014C149.621 22.9736 152.78 23.6197 156.284 24.2514C165.142 25.8479 172.315 17.5185 179.144 13.5014C184.459 10.3746 191.785 8.74853 195.868 14.5292C199.252 19.3205 205.597 22.9057 211.621 22.5014C215.553 22.2374 220.183 17.8356 222.979 15.5569C225.4 13.5845 227.457 11.1105 230.742 10.5292C232.718 10.1794 234.784 12.9691 236.164 14.0014C238.543 15.7801 240.717 18.4775 243.356 19.8903C249.488 23.1729 255.706 21.2551 261.079 18.0014C266.571 14.6754 270.439 11.5202 277.146 13.6125C280.725 14.7289 283.221 17.209 286.393 19.0014C292.321 22.3517 298.255 22.5014 305 22.5014',
  'M4.99805 20.9998C65.6267 17.4649 126.268 13.845 187.208 12.8887C226.483 12.2723 265.751 13.2796 304.998 13.9998',
];

function DrawnUnderline({ variant = 0, className = '' }) {
  return (
    <svg
      viewBox="0 0 310 40"
      preserveAspectRatio="none"
      className={`pointer-events-none text-[#ef4a23] ${className}`}
      aria-hidden="true"
    >
      <path
        d={DRAW_LINE_PATHS[variant % DRAW_LINE_PATHS.length]}
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="k-draw-path"
      />
    </svg>
  );
}

/* ============================================================================
   3. SAMPLE REPOSITORIES (CLEAN, DIRECT PROSE)
   ============================================================================ */
const BRANCH_COLORS = {
  main: '#ef4a23',
  'feature/auth-jwt': '#3b82f6',
  'feature/cart-checkout': '#65a30d',
  'fix/book-search-pagination': '#d97706',
  'experiment/recommendations': '#db2777',
  'feat/edge-websockets': '#3b82f6',
  'fix/type-inference': '#65a30d',
};

const SAMPLE_REPOS = {
  'https://github.com/JosephDoUrden/Book-Store-Project': {
    id: 'book-store-project',
    isSample: true,
    fullName: 'JosephDoUrden/Book-Store-Project',
    owner: 'JosephDoUrden',
    name: 'Book-Store-Project',
    url: 'https://github.com/JosephDoUrden/Book-Store-Project',
    defaultBranch: 'main',
    primaryLanguage: 'JavaScript / React',
    lastAnalyzed: 'Just now',
    filesAnalyzed: 42,
    sizeMB: '4.8 MB',
    branches: [
      { name: 'main', tip: 'c18', merged: true },
      { name: 'feature/auth-jwt', tip: 'c12', merged: true },
      { name: 'feature/cart-checkout', tip: 'c15', merged: true },
      { name: 'fix/book-search-pagination', tip: 'c17', merged: true },
      { name: 'experiment/recommendations', tip: 'c19', merged: false },
    ],
    commits: [
      {
        id: 'c19', shortHash: 'e91f4a2', fullHash: 'e91f4a2b8c190d73f641e21098a7c65d4321fe09',
        lane: 4, branch: 'experiment/recommendations', parents: ['c16'], isMerge: false,
        author: 'Amina Tariq', date: '2026-11-18', time: '16:40',
        message: 'WIP: add collaborative filtering stub for book recommendations',
        additions: 48, deletions: 0,
        explanation: {
          whatChanged: 'Amina Tariq added a recommendation endpoint in server/routes/recommendations.js that returns scored book matches.',
          technicalImpact: 'This code stays on the unmerged experiment/recommendations branch and leaves main API routes untouched.',
          potentialImpact: 'Merging into main requires indexes on the Book model.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'server/routes/recommendations.js', add: 48, del: 0, diff: '+ router.get("/similar/:bookId", async (req, res) => {\n+   const items = await scoreSimilar(req.params.bookId);\n+   res.json({ items });\n+ });' },
        ],
      },
      {
        id: 'c18', shortHash: 'f4b8c10', fullHash: 'f4b8c109a32e76d55109c884a1b2c3d4e5f60718',
        lane: 0, branch: 'main', parents: ['c16', 'c17'], isMerge: true, mergedBranch: 'fix/book-search-pagination',
        author: 'Joseph DoUrden', date: '2026-11-17', time: '19:12',
        message: 'Merge pull request #14 from fix/book-search-pagination',
        additions: 33, deletions: 11,
        explanation: {
          whatChanged: 'Joseph DoUrden merged deterministic catalog sorting and search-page reset into main, combining c16 and c17.',
          technicalImpact: 'Catalog queries in server/routes/books.js now sort consistently, and CatalogPage resets pagination when the search term changes.',
          potentialImpact: 'Clients calling GET /books receive stable ordering across page boundaries.',
          whyStated: 'Fixes duplicate book cards appearing across pages during filtered searches.',
          truncatedNote: null,
        },
        files: [
          { path: 'server/routes/books.js', add: 19, del: 7, diff: '- const books = await Book.find(q).limit(12);\n+ const books = await Book.find(q).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit);' },
          { path: 'client/src/pages/CatalogPage.jsx', add: 14, del: 4, diff: '+ useEffect(() => { setPage(1); }, [searchQuery]);' },
        ],
      },
      {
        id: 'c17', shortHash: 'd33a901', fullHash: 'd33a9012f8e7d6c5b4a39281706f5e4d3c2b1a09',
        lane: 3, branch: 'fix/book-search-pagination', parents: ['c16'], isMerge: false,
        author: 'Bilal Ahmed', date: '2026-11-17', time: '14:25',
        message: 'fix(books): deterministic sort order for paginated catalog queries',
        additions: 33, deletions: 11,
        explanation: {
          whatChanged: 'Bilal Ahmed added a secondary _id tie-breaker sort to MongoDB catalog queries and reset page state in CatalogPage.jsx.',
          technicalImpact: 'Removes skip/limit pagination drift when timestamps match.',
          potentialImpact: 'Keeps the existing JSON response shape while stabilizing page results.',
          whyStated: 'Prevents duplicate books across pages when items share identical createdAt timestamps.',
          truncatedNote: null,
        },
        files: [
          { path: 'server/routes/books.js', add: 19, del: 7, diff: '+ const books = await Book.find(q).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit);' },
          { path: 'client/src/pages/CatalogPage.jsx', add: 14, del: 4, diff: '+ useEffect(() => { setPage(1); }, [searchQuery]);' },
        ],
      },
      {
        id: 'c16', shortHash: 'c82e7b4', fullHash: 'c82e7b451098a7f6e5d4c3b2a1908f7e6d5c4b3a',
        lane: 0, branch: 'main', parents: ['c13', 'c15'], isMerge: true, mergedBranch: 'feature/cart-checkout',
        author: 'Joseph DoUrden', date: '2026-11-14', time: '11:05',
        message: 'Merge branch feature/cart-checkout into main',
        additions: 232, deletions: 8,
        explanation: {
          whatChanged: 'Joseph DoUrden merged the Order schema, POST /orders/checkout endpoint, and CartPage checkout interface into main.',
          technicalImpact: 'Adds order creation protected by requireAuth middleware.',
          potentialImpact: 'Client checkout calls require valid JWT tokens from server/middleware/requireAuth.js.',
          whyStated: null,
          truncatedNote: 'Skipped 1 generated lockfile (package-lock.json, 4,210 lines) from full diff analysis.',
        },
        files: [
          { path: 'server/routes/orders.js', add: 86, del: 0, diff: '+ router.post("/checkout", requireAuth, createOrder);' },
          { path: 'client/src/pages/CartPage.jsx', add: 112, del: 8, diff: '+ <button onClick={handleCheckout}>Complete Order</button>' },
          { path: 'client/src/services/orderApi.js', add: 34, del: 0, diff: '+ export const submitOrder = (p) => api.post("/orders/checkout", p);' },
        ],
      },
      {
        id: 'c15', shortHash: 'b71d5e9', fullHash: 'b71d5e9182736455463728190a9b8c7d6e5f4a3b',
        lane: 2, branch: 'feature/cart-checkout', parents: ['c14'], isMerge: false,
        author: 'Amina Tariq', date: '2026-11-13', time: '18:30',
        message: 'feat(cart): connect CartPage to POST /orders/checkout',
        additions: 108, deletions: 8,
        explanation: {
          whatChanged: 'Amina Tariq wired CartPage checkout submission to orderApi.js and added client-side quantity checks.',
          technicalImpact: 'Adds an HTTP wrapper in client/src/services/orderApi.js.',
          potentialImpact: 'Users must hold an active session before CartPage submits an order.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'client/src/pages/CartPage.jsx', add: 74, del: 8, diff: '+ const res = await submitOrder({ items: cartItems });' },
          { path: 'client/src/services/orderApi.js', add: 34, del: 0, diff: '+ export const submitOrder = (p) => api.post("/orders/checkout", p);' },
        ],
      },
      {
        id: 'c14', shortHash: 'a60c4d1', fullHash: 'a60c4d10987654321fedcba0987654321abcdef0',
        lane: 2, branch: 'feature/cart-checkout', parents: ['c13'], isMerge: false,
        author: 'Amina Tariq', date: '2026-11-12', time: '15:10',
        message: 'feat(orders): add Order mongoose schema and checkout route',
        additions: 128, deletions: 0,
        explanation: {
          whatChanged: 'Amina Tariq created server/models/Order.js and added the POST /orders/checkout route.',
          technicalImpact: 'Links User and Book ObjectIds inside the MongoDB orders collection.',
          potentialImpact: 'Depends on server/models and server/middleware initializing first.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'server/models/Order.js', add: 42, del: 0, diff: '+ const OrderSchema = new Schema({ user: ObjectId, items: Array });' },
          { path: 'server/routes/orders.js', add: 86, del: 0, diff: '+ router.post("/checkout", requireAuth, createOrder);' },
        ],
      },
      {
        id: 'c13', shortHash: '95ab3c2', fullHash: '95ab3c2142536475869708192a3b4c5d6e7f8091',
        lane: 0, branch: 'main', parents: ['c09', 'c12'], isMerge: true, mergedBranch: 'feature/auth-jwt',
        author: 'Joseph DoUrden', date: '2026-11-10', time: '10:15',
        message: 'Merge pull request #9 from feature/auth-jwt',
        additions: 131, deletions: 0,
        explanation: {
          whatChanged: 'Joseph DoUrden merged JWT login, registration, and requireAuth verification middleware into main.',
          technicalImpact: 'Protects write endpoints with stateless Bearer token checks.',
          potentialImpact: 'Client API helpers must attach Authorization headers on protected calls.',
          whyStated: 'Replaces hardcoded user IDs so checkout and admin edits require verified accounts.',
          truncatedNote: null,
        },
        files: [
          { path: 'server/middleware/requireAuth.js', add: 39, del: 0, diff: '+ const payload = jwt.verify(token, process.env.JWT_SECRET);\n+ req.user = payload; next();' },
          { path: 'server/routes/auth.js', add: 92, del: 0, diff: '+ router.post("/login", loginController);' },
        ],
      },
      {
        id: 'c12', shortHash: '84fe2b0', fullHash: '84fe2b01928374655647382910abcdef12345678',
        lane: 1, branch: 'feature/auth-jwt', parents: ['c11'], isMerge: false,
        author: 'Bilal Ahmed', date: '2026-11-09', time: '17:45',
        message: 'feat(client): add LoginPage and attach Bearer token in bookApi',
        additions: 100, deletions: 2,
        explanation: {
          whatChanged: 'Bilal Ahmed built LoginPage and injected Bearer JWT headers in client/src/services/bookApi.js.',
          technicalImpact: 'Centralizes auth header injection for client HTTP requests.',
          potentialImpact: 'Missing or expired tokens trigger 401 responses on protected calls.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'client/src/pages/LoginPage.jsx', add: 88, del: 0, diff: '+ const { token } = await loginUser(email, password);' },
          { path: 'client/src/services/bookApi.js', add: 12, del: 2, diff: '+ headers: { Authorization: `Bearer ${token}` }' },
        ],
      },
      {
        id: 'c11', shortHash: '73ed1a8', fullHash: '73ed1a80918273645564738291abcdef01234567',
        lane: 1, branch: 'feature/auth-jwt', parents: ['c09'], isMerge: false,
        author: 'Bilal Ahmed', date: '2026-11-08', time: '13:20',
        message: 'feat(auth): implement JWT signing, bcrypt hashing, and requireAuth',
        additions: 75, deletions: 0,
        explanation: {
          whatChanged: 'Bilal Ahmed added the User model with bcrypt pre-save hashing and requireAuth Express middleware.',
          technicalImpact: 'Requires JWT_SECRET in the server environment before startup.',
          potentialImpact: 'Provides auth verification for protected routes in server/routes.',
          whyStated: 'Needed stateless authentication compatible with the React SPA.',
          truncatedNote: null,
        },
        files: [
          { path: 'server/models/User.js', add: 36, del: 0, diff: '+ UserSchema.pre("save", hashPassword);' },
          { path: 'server/middleware/requireAuth.js', add: 39, del: 0, diff: '+ export function requireAuth(req, res, next) { ... }' },
        ],
      },
      {
        id: 'c09', shortHash: '62dc0f7', fullHash: '62dc0f79807162534453627180abcdef98765432',
        lane: 0, branch: 'main', parents: ['c08'], isMerge: false,
        author: 'Joseph DoUrden', date: '2026-11-05', time: '16:00',
        message: 'feat(catalog): add category filter pills and BookCard price badge',
        additions: 57, deletions: 11,
        explanation: {
          whatChanged: 'Joseph DoUrden added formatted price badges to BookCard and client-side category filtering in CatalogPage.',
          technicalImpact: 'Updates storefront UI without changing backend schemas.',
          potentialImpact: 'Scope stays inside client/src/components and client/src/pages.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'client/src/components/BookCard.jsx', add: 26, del: 6, diff: '+ <span className="price">${book.price.toFixed(2)}</span>' },
          { path: 'client/src/pages/CatalogPage.jsx', add: 31, del: 5, diff: '+ const filtered = books.filter(b => !cat || b.category === cat);' },
        ],
      },
      {
        id: 'c08', shortHash: '1a2b3c4', fullHash: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b',
        lane: 0, branch: 'main', parents: [], isMerge: false,
        author: 'Joseph DoUrden', date: '2026-11-01', time: '09:00',
        message: 'Initial commit: Express server, MongoDB connection, and React Vite scaffold',
        additions: 56, deletions: 0,
        explanation: {
          whatChanged: 'Joseph DoUrden created the Express API server, MongoDB helper in server/config/db.js, Book schema, and React Vite client.',
          technicalImpact: 'Sets up the client and server directory split for the repository.',
          potentialImpact: 'Root commit of the repository.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'server/config/db.js', add: 22, del: 0, diff: '+ mongoose.connect(process.env.MONGO_URI);' },
          { path: 'server/models/Book.js', add: 34, del: 0, diff: '+ const BookSchema = new Schema({ title: String, price: Number });' },
        ],
      },
    ],
    modules: [
      {
        id: 'server/models', name: 'server/models', layer: 0, x: 110, y: 210,
        files: ['server/models/Book.js', 'server/models/User.js', 'server/models/Order.js'],
        dependsOn: [],
        imports: ['mongoose', 'bcryptjs'],
        responsibility: 'Defines MongoDB Mongoose schemas for Book, User, and Order. Zero internal dependencies make this the first module to read.',
        estMinutes: 10,
      },
      {
        id: 'server/middleware', name: 'server/middleware', layer: 1, x: 300, y: 95,
        files: ['server/middleware/requireAuth.js', 'server/middleware/errorHandler.js'],
        dependsOn: ['server/models'],
        imports: ['jsonwebtoken', '../models/User'],
        responsibility: 'Verifies JWT Bearer tokens on protected routes and formats Express error payloads.',
        estMinutes: 8,
      },
      {
        id: 'server/routes', name: 'server/routes', layer: 1, x: 310, y: 315,
        files: ['server/routes/books.js', 'server/routes/auth.js', 'server/routes/orders.js'],
        dependsOn: ['server/models', 'server/middleware'],
        imports: ['express', '../models/Book', '../middleware/requireAuth'],
        responsibility: 'Exposes REST API endpoints for paginated catalog queries, user login, and order checkout.',
        estMinutes: 15,
      },
      {
        id: 'client/src/services', name: 'client/src/services', layer: 2, x: 515, y: 210,
        files: ['client/src/services/bookApi.js', 'client/src/services/orderApi.js'],
        dependsOn: ['server/routes'],
        imports: ['axios', 'API_BASE_URL'],
        responsibility: 'HTTP client wrappers that call Express routes and attach JWT Authorization headers.',
        estMinutes: 10,
      },
      {
        id: 'client/src/components', name: 'client/src/components', layer: 0, x: 670, y: 95,
        files: ['client/src/components/BookCard.jsx', 'client/src/components/Navbar.jsx'],
        dependsOn: [],
        imports: ['react'],
        responsibility: 'Reusable presentational React UI cards, price badges, and top navigation elements.',
        estMinutes: 8,
      },
      {
        id: 'client/src/pages', name: 'client/src/pages', layer: 3, x: 670, y: 315,
        files: ['client/src/pages/CatalogPage.jsx', 'client/src/pages/CartPage.jsx', 'client/src/pages/LoginPage.jsx'],
        dependsOn: ['client/src/services', 'client/src/components'],
        imports: ['../services/bookApi', '../services/orderApi', '../components/BookCard'],
        responsibility: 'Top-level React storefront views composing services and components for browsing, login, and checkout.',
        estMinutes: 18,
      },
    ],
    activitySeries: [
      { period: 'Nov 01', commits: 1, additions: 56 },
      { period: 'Nov 05', commits: 1, additions: 57 },
      { period: 'Nov 08', commits: 2, additions: 175 },
      { period: 'Nov 10', commits: 1, additions: 131 },
      { period: 'Nov 13', commits: 2, additions: 236 },
      { period: 'Nov 14', commits: 1, additions: 232 },
      { period: 'Nov 17', commits: 2, additions: 66 },
      { period: 'Nov 18', commits: 1, additions: 48 },
    ],
    hotspots: [
      { file: 'server/routes/books.js', changes: 7, module: 'server/routes' },
      { file: 'client/src/pages/CatalogPage.jsx', changes: 6, module: 'client/src/pages' },
      { file: 'client/src/services/bookApi.js', changes: 5, module: 'client/src/services' },
      { file: 'server/routes/orders.js', changes: 4, module: 'server/routes' },
    ],
    cochanges: [
      { a: 'server/routes/books.js', b: 'client/src/pages/CatalogPage.jsx', pct: 86 },
      { a: 'server/routes/orders.js', b: 'client/src/services/orderApi.js', pct: 75 },
      { a: 'server/routes/auth.js', b: 'server/middleware/requireAuth.js', pct: 67 },
    ],
    contributors: [
      { name: 'Joseph DoUrden', commits: 5, share: 45, modules: ['server/routes', 'server/models'], busRisk: 'Primary reviewer on main merges' },
      { name: 'Bilal Ahmed', commits: 3, share: 27, modules: ['server/middleware', 'client/src/services'], busRisk: 'Sole author of JWT middleware' },
      { name: 'Amina Tariq', commits: 3, share: 28, modules: ['client/src/pages', 'server/routes/orders.js'], busRisk: 'Sole author of checkout and recommendations' },
    ],
    insights: [
      { title: 'High Coupling in Catalog', detail: 'server/routes/books.js and CatalogPage.jsx changed together in 86% of catalog commits.', ref: 'f4b8c10', category: 'Hotspot', severity: 'medium' },
      { title: 'Unmerged Experiment', detail: 'experiment/recommendations holds 1 unmerged commit (e91f4a2) waiting for review.', ref: 'e91f4a2', category: 'Ownership', severity: 'low' },
      { title: 'Zero-Dependency Entry Point', detail: 'Read server/models and client/src/components before opening route handlers.', ref: 'server/models', category: 'Onboarding', severity: 'info' },
    ],
  },
  'https://github.com/upstash/jstack': {
    id: 'upstash-jstack',
    isSample: true,
    fullName: 'upstash/jstack',
    owner: 'upstash',
    name: 'jstack',
    url: 'https://github.com/upstash/jstack',
    defaultBranch: 'main',
    primaryLanguage: 'TypeScript',
    lastAnalyzed: 'Just now',
    filesAnalyzed: 68,
    sizeMB: '6.2 MB',
    branches: [
      { name: 'main', tip: 'j06', merged: true },
      { name: 'feat/edge-websockets', tip: 'j05', merged: true },
      { name: 'fix/type-inference', tip: 'j04', merged: true },
    ],
    commits: [
      {
        id: 'j06', shortHash: 'a91d20f', fullHash: 'a91d20f9817263544536271890abcdef11223344',
        lane: 0, branch: 'main', parents: ['j03', 'j05'], isMerge: true, mergedBranch: 'feat/edge-websockets',
        author: 'Josh Tried Coding', date: '2026-11-16', time: '14:20',
        message: 'Merge pull request #42 from feat/edge-websockets',
        additions: 118, deletions: 12,
        explanation: {
          whatChanged: 'Josh Tried Coding merged the Upstash Redis edge WebSocket pub/sub adapter into packages/jstack.',
          technicalImpact: 'Enables serverless real-time room broadcasts through packages/jstack/src/io.ts.',
          potentialImpact: 'CLI templates and docs can scaffold real-time WebSocket procedures.',
          whyStated: 'Allows serverless Next.js deployments to broadcast real-time events without stateful Node servers.',
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack/src/io.ts', add: 118, del: 12, diff: '+ export class EdgeSocketAdapter { async emit(room: string, data: unknown) { ... } }' },
        ],
      },
      {
        id: 'j05', shortHash: 'b82c19e', fullHash: 'b82c19e0918273645564738291abcdef22334455',
        lane: 1, branch: 'feat/edge-websockets', parents: ['j03'], isMerge: false,
        author: 'Josh Tried Coding', date: '2026-11-15', time: '19:05',
        message: 'feat(ws): add EdgeSocketAdapter with Upstash Redis pub/sub',
        additions: 118, deletions: 12,
        explanation: {
          whatChanged: 'Josh Tried Coding added EdgeSocketAdapter and room subscription helpers in packages/jstack/src/io.ts.',
          technicalImpact: 'Uses Redis pub/sub channels for stateless fan-out.',
          potentialImpact: 'Requires UPSTASH_REDIS_REST_URL when WebSocket procedures run.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack/src/io.ts', add: 118, del: 12, diff: '+ await this.redis.publish(room, JSON.stringify(data));' },
        ],
      },
      {
        id: 'j03', shortHash: 'c73b08d', fullHash: 'c73b08d0918273645564738291abcdef33445566',
        lane: 0, branch: 'main', parents: ['j02', 'j04'], isMerge: true, mergedBranch: 'fix/type-inference',
        author: 'Enes Tufekci', date: '2026-11-12', time: '10:40',
        message: 'Merge branch fix/type-inference into main',
        additions: 28, deletions: 14,
        explanation: {
          whatChanged: 'Enes Tufekci merged strict Zod output type inference improvements for nested RPC procedures.',
          technicalImpact: 'Preserves literal union types across InferRouterOutputs.',
          potentialImpact: 'Improves IDE autocomplete for CLI and application consumers.',
          whyStated: 'Fixes TypeScript collapsing deeply nested router responses to any.',
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack-shared/src/types.ts', add: 28, del: 14, diff: '+ export type InferRouterOutputs<T> = { [K in keyof T]: ... };' },
        ],
      },
      {
        id: 'j04', shortHash: 'd64a97c', fullHash: 'd64a97c0918273645564738291abcdef44556677',
        lane: 2, branch: 'fix/type-inference', parents: ['j02'], isMerge: false,
        author: 'Enes Tufekci', date: '2026-11-11', time: '16:15',
        message: 'fix(types): preserve literal union types in InferRouterOutputs',
        additions: 28, deletions: 14,
        explanation: {
          whatChanged: 'Enes Tufekci refined conditional type unwrapping in packages/jstack-shared/src/types.ts.',
          technicalImpact: 'Type-level change with zero runtime cost.',
          potentialImpact: 'Adds tighter compile-time checks for nested procedure outputs.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack-shared/src/types.ts', add: 28, del: 14, diff: '+ type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;' },
        ],
      },
      {
        id: 'j02', shortHash: 'f44875a', fullHash: 'f44875a0918273645564738291abcdef55667788',
        lane: 0, branch: 'main', parents: [], isMerge: false,
        author: 'Josh Tried Coding', date: '2026-11-01', time: '08:00',
        message: 'Initial commit: JStack monorepo setup with Hono RPC core',
        additions: 64, deletions: 0,
        explanation: {
          whatChanged: 'Josh Tried Coding created the JStack monorepo containing packages/jstack, packages/jstack-shared, cli, and docs.',
          technicalImpact: 'Sets up the Hono-powered RPC core and shared type utilities.',
          potentialImpact: 'Root commit of the repository.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack/src/index.ts', add: 64, del: 0, diff: '+ export const j = initJStack();' },
        ],
      },
    ],
    modules: [
      {
        id: 'packages/jstack-shared', name: 'packages/jstack-shared', layer: 0, x: 130, y: 210,
        files: ['packages/jstack-shared/src/types.ts'],
        dependsOn: [],
        imports: ['zod'],
        responsibility: 'Shared TypeScript utility types and serialization helpers used across the monorepo.',
        estMinutes: 10,
      },
      {
        id: 'packages/jstack', name: 'packages/jstack', layer: 1, x: 375, y: 170,
        files: ['packages/jstack/src/index.ts', 'packages/jstack/src/io.ts'],
        dependsOn: ['packages/jstack-shared'],
        imports: ['hono', '@upstash/redis', 'jstack-shared'],
        responsibility: 'Core Hono-powered RPC router, middleware pipeline, and EdgeSocketAdapter.',
        estMinutes: 18,
      },
      {
        id: 'cli', name: 'cli', layer: 2, x: 625, y: 110,
        files: ['cli/src/index.ts'],
        dependsOn: ['packages/jstack'],
        imports: ['commander', 'jstack'],
        responsibility: 'Interactive create-jstack CLI project scaffolder.',
        estMinutes: 10,
      },
      {
        id: 'docs', name: 'docs', layer: 2, x: 625, y: 295,
        files: ['docs/getting-started.mdx', 'docs/websockets.mdx'],
        dependsOn: ['packages/jstack'],
        imports: ['jstack'],
        responsibility: 'MDX documentation and examples referencing core JStack APIs.',
        estMinutes: 12,
      },
    ],
    activitySeries: [
      { period: 'Nov 01', commits: 1, additions: 64 },
      { period: 'Nov 11', commits: 1, additions: 28 },
      { period: 'Nov 12', commits: 1, additions: 28 },
      { period: 'Nov 15', commits: 1, additions: 118 },
      { period: 'Nov 16', commits: 1, additions: 118 },
    ],
    hotspots: [
      { file: 'packages/jstack/src/io.ts', changes: 5, module: 'packages/jstack' },
      { file: 'packages/jstack-shared/src/types.ts', changes: 4, module: 'packages/jstack-shared' },
      { file: 'packages/jstack/src/index.ts', changes: 3, module: 'packages/jstack' },
    ],
    cochanges: [
      { a: 'packages/jstack/src/io.ts', b: 'docs/websockets.mdx', pct: 80 },
      { a: 'packages/jstack-shared/src/types.ts', b: 'packages/jstack/src/index.ts', pct: 72 },
    ],
    contributors: [
      { name: 'Josh Tried Coding', commits: 3, share: 60, modules: ['packages/jstack', 'cli'], busRisk: 'Primary maintainer across core and CLI' },
      { name: 'Enes Tufekci', commits: 2, share: 40, modules: ['packages/jstack-shared'], busRisk: 'Sole owner of type inference utilities' },
    ],
    insights: [
      { title: 'Clean Monorepo Spine', detail: 'packages/jstack-shared is the sole zero-dependency root consumed by core, CLI, and docs.', ref: 'packages/jstack-shared', category: 'Architecture', severity: 'info' },
      { title: 'Edge WebSocket Launch', detail: 'PR #42 (a91d20f) added Redis-backed edge pub/sub in packages/jstack/src/io.ts.', ref: 'a91d20f', category: 'Hotspot', severity: 'low' },
    ],
  },
};

/* ============================================================================
   4. KOLIBRIE-STYLE INTERACTIVE COMPONENTS
   ============================================================================ */

/* Variable Font-Weight Hover Headline (exact Kolibrie cursor proximity rule) */
function VariableHeadline({ segments, className = '', reducedMotion = false }) {
  const containerRef = useRef(null);
  const charRefs = useRef([]);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const radius = 360;
    let rafId = null;
    let mouseX = -9999;
    let mouseY = -9999;

    const updateWeights = () => {
      charRefs.current.forEach((entry) => {
        if (!entry || !entry.el) return;
        const rect = entry.el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const d = Math.hypot(mouseX - cx, mouseY - cy);
        const f = d >= radius ? 0 : 1 - d / radius;
        const wght = Math.round(entry.rest + (entry.near - entry.rest) * f);
        if (entry.isSerif) {
          entry.el.style.fontVariationSettings = `"wght" ${wght}, "wdth" 87.5, "opsz" 120`;
        } else {
          entry.el.style.fontVariationSettings = `"wght" ${wght}, "wdth" 72`;
        }
      });
      rafId = null;
    };

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(updateWeights);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  charRefs.current = [];
  let idxCounter = 0;

  return (
    <span ref={containerRef} className={className}>
      {segments.map((seg, sIdx) => {
        if (seg.br) return <br key={`br-${sIdx}`} />;
        const rest = seg.serif ? 300 : 700;
        const near = seg.serif ? 800 : 200;
        return (
          <span
            key={sIdx}
            className={seg.serif ? 'font-k-serif-alt' : 'font-k-display'}
          >
            {seg.text.split('').map((ch, cIdx) => {
              const myIdx = idxCounter++;
              if (ch === ' ') return <span key={cIdx}>&nbsp;</span>;
              return (
                <span
                  key={cIdx}
                  className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
                >
                  <span
                    ref={(el) => {
                      charRefs.current[myIdx] = { el, rest, near, isSerif: !!seg.serif };
                    }}
                    className="k-char-reveal transition-[font-variation-settings] duration-150"
                    style={{
                      animationDelay: `${180 + myIdx * 18}ms`,
                      fontVariationSettings: seg.serif
                        ? `"wght" ${rest}, "wdth" 87.5, "opsz" 120`
                        : `"wght" ${rest}, "wdth" 72`,
                    }}
                  >
                    {ch}
                  </span>
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

/* Custom Tomato Abstract Marks for Bottom Hero Marquee */
function MarqueeMark({ idx }) {
  const icons = [
    /* Six-spoke asterisk */
    <svg key="0" viewBox="0 0 64 64" className="w-10 h-10 text-[#ef4a23]" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"><path d="M32 8v48M11 20l42 24M53 20L11 44" /></svg>,
    /* Two capsule D shapes */
    <svg key="1" viewBox="0 0 64 64" className="w-10 h-10 text-[#ef4a23]" fill="currentColor"><path d="M10 14h10a18 18 0 0 1 0 36H10V14zm26 0h10a18 18 0 0 1 0 36H36V14z" /></svg>,
    /* Three wavy lines */
    <svg key="2" viewBox="0 0 64 64" className="w-10 h-10 text-[#ef4a23]" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"><path d="M8 20c8-6 16 6 24 0s16 6 24 0M8 32c8-6 16 6 24 0s16 6 24 0M8 44c8-6 16 6 24 0s16 6 24 0" /></svg>,
    /* Four diamonds */
    <svg key="3" viewBox="0 0 64 64" className="w-10 h-10 text-[#ef4a23]" fill="currentColor"><path d="M32 6l9 12-9 12-9-12zm0 28l9 12-9 12-9-12zM14 20l9 12-9 12-9-12zm36 0l9 12-9 12-9-12z" /></svg>,
    /* Half sun over three bars */
    <svg key="4" viewBox="0 0 64 64" className="w-10 h-10 text-[#ef4a23]" fill="currentColor"><path d="M12 32a20 20 0 0 1 40 0H12zM10 38h44v5H10zm4 9h36v5H14z" /></svg>,
    /* Two arches */
    <svg key="5" viewBox="0 0 64 64" className="w-10 h-10 text-[#ef4a23]" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"><path d="M10 48V32a11 11 0 0 1 22 0v16M32 48V32a11 11 0 0 1 22 0v16" /></svg>,
    /* Four-point sparkle */
    <svg key="6" viewBox="0 0 64 64" className="w-10 h-10 text-[#ef4a23]" fill="currentColor"><path d="M32 6c2 16 10 24 26 26-16 2-24 10-26 26-2-16-10-24-26-26 16-2 24-10 26-26z" /></svg>,
    /* Circle with cross */
    <svg key="7" viewBox="0 0 64 64" className="w-10 h-10 text-[#ef4a23]" fill="none" stroke="currentColor" strokeWidth="5.5"><circle cx="32" cy="32" r="21" /><path d="M32 11v42M11 32h42" /></svg>,
  ];
  return icons[idx % icons.length];
}

/* Visual Preview Cards used in the Hero Cursor Card & 3D Pinned Stack */
const STACK_SLIDES = [
  {
    id: 'commits',
    title: 'COMMIT GRAPH',
    frame: '#ef4a23',
    badge: '11 COMMITS · 5 BRANCHES',
    summary: 'Trace parent-child lanes, merge commits, and inline file diffs.',
    previewType: 'dag',
  },
  {
    id: 'dependencies',
    title: 'DEPENDENCY MAP',
    frame: '#8fc6e8',
    badge: '6 MODULES · LIVE IMPORTS',
    summary: 'Inspect incoming consumers and outgoing module links.',
    previewType: 'deps',
  },
  {
    id: 'ai',
    title: 'GROUNDED AI',
    frame: '#ffd46e',
    badge: 'CITED COMMITS & FILES',
    summary: 'Ask architecture questions backed by exact commit hashes.',
    previewType: 'ai',
  },
  {
    id: 'impact',
    title: 'CHANGE IMPACT',
    frame: '#b9c48a',
    badge: 'DIRECT & TRANSITIVE REACH',
    summary: 'Check which downstream modules depend on a file before editing.',
    previewType: 'impact',
  },
  {
    id: 'analytics',
    title: 'EVOLUTION LAB',
    frame: '#f6a9c2',
    badge: 'HOTSPOTS & OWNERSHIP',
    summary: 'Spot high-churn files, co-change coupling, and single-owner risk.',
    previewType: 'analytics',
  },
];

function SlideVisualArt({ type }) {
  if (type === 'dag') {
    return (
      <div className="w-full h-full bg-[#141110] p-5 flex flex-col justify-between text-[#faf3e4]">
        <div className="flex items-center justify-between font-mono-code text-[11px] text-[#ffd46e]">
          <span>git log --graph --all</span>
          <span>main · f4b8c10</span>
        </div>
        <svg viewBox="0 0 420 150" className="w-full h-36">
          <path d="M40 25 V130" stroke="#ef4a23" strokeWidth="4" />
          <path d="M40 45 C90 45, 90 75, 130 75 V110 C130 120, 80 125, 40 125" fill="none" stroke="#8fc6e8" strokeWidth="3.5" />
          <path d="M40 25 C140 25, 180 55, 220 55" fill="none" stroke="#b9c48a" strokeWidth="3.5" strokeDasharray="6 4" />
          <circle cx="40" cy="25" r="8" fill="#faf3e4" stroke="#ef4a23" strokeWidth="4" />
          <circle cx="40" cy="75" r="7" fill="#ef4a23" />
          <circle cx="130" cy="75" r="7" fill="#8fc6e8" />
          <circle cx="220" cy="55" r="7" fill="#b9c48a" />
          <circle cx="40" cy="125" r="8" fill="#faf3e4" stroke="#ef4a23" strokeWidth="4" />
          <text x="64" y="29" fill="#faf3e4" fontSize="11" className="font-mono-code">f4b8c10 Merge PR #14</text>
          <text x="150" y="79" fill="#8fc6e8" fontSize="11" className="font-mono-code">feature/auth-jwt</text>
          <text x="240" y="59" fill="#b9c48a" fontSize="11" className="font-mono-code">cart-checkout</text>
        </svg>
        <div className="h-6" />
      </div>
    );
  }
  if (type === 'deps') {
    return (
      <div className="w-full h-full bg-[#191615] p-5 flex flex-col justify-between text-[#faf3e4]">
        <div className="flex items-center justify-between font-mono-code text-[11px] text-[#8fc6e8]">
          <span>module graph</span>
          <span>server/routes → 2 deps</span>
        </div>
        <svg viewBox="0 0 420 150" className="w-full h-36">
          <path d="M110 75 Q175 30 240 50" fill="none" stroke="#8fc6e8" strokeWidth="3" />
          <path d="M110 75 Q175 120 240 105" fill="none" stroke="#ef4a23" strokeWidth="3" />
          <path d="M340 50 L380 75 M340 105 L380 75" stroke="#ffd46e88" strokeWidth="2.5" />
          <rect x="20" y="55" width="95" height="40" rx="8" fill="#ef4a23" />
          <text x="67" y="79" textAnchor="middle" fill="#faf3e4" fontSize="10" className="font-mono-code">server/models</text>
          <rect x="235" y="30" width="110" height="38" rx="8" fill="#8fc6e8" />
          <text x="290" y="53" textAnchor="middle" fill="#141110" fontSize="10" className="font-mono-code">middleware</text>
          <rect x="235" y="86" width="110" height="38" rx="8" fill="#ffd46e" />
          <text x="290" y="109" textAnchor="middle" fill="#141110" fontSize="10" className="font-mono-code">server/routes</text>
        </svg>
        <div className="h-6" />
      </div>
    );
  }
  if (type === 'ai') {
    return (
      <div className="w-full h-full bg-[#141110] p-5 flex flex-col justify-between text-[#faf3e4]">
        <div className="font-mono-code text-[11px] text-[#ffd46e]">grounded evidence search</div>
        <div className="space-y-2.5">
          <div className="ml-auto max-w-[78%] rounded-xl bg-[#ef4a23] px-3 py-2 text-xs text-white">
            Who added JWT authentication?
          </div>
          <div className="max-w-[88%] rounded-xl bg-[#241f1d] border border-[#faf3e4]/15 px-3 py-2.5 text-xs text-[#faf3e4]">
            Bilal Ahmed added JWT signing and requireAuth middleware in <span className="text-[#ffd46e] font-mono-code">73ed1a8</span>.
          </div>
        </div>
        <div className="h-6" />
      </div>
    );
  }
  if (type === 'impact') {
    return (
      <div className="w-full h-full bg-[#181514] p-5 flex flex-col justify-between text-[#faf3e4]">
        <div className="font-mono-code text-[11px] text-[#b9c48a]">blast radius · server/models</div>
        <div className="grid grid-cols-3 gap-2.5 items-center">
          <div className="p-2.5 rounded-lg bg-[#ef4a23] text-center font-mono-code text-[10px]">models</div>
          <div className="space-y-2">
            <div className="p-2 rounded-lg bg-[#ffd46e] text-[#141110] text-center font-mono-code text-[10px]">middleware</div>
            <div className="p-2 rounded-lg bg-[#ffd46e] text-[#141110] text-center font-mono-code text-[10px]">routes</div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#b9c48a] text-[#141110] text-center font-mono-code text-[10px]">services → pages</div>
        </div>
        <div className="h-6" />
      </div>
    );
  }
  return (
    <div className="w-full h-full bg-[#141110] p-5 flex flex-col justify-between text-[#faf3e4]">
      <div className="font-mono-code text-[11px] text-[#f6a9c2]">file hotspots · co-change</div>
      <div className="space-y-2.5">
        {[
          { name: 'server/routes/books.js', w: '92%', col: '#ef4a23' },
          { name: 'CatalogPage.jsx', w: '78%', col: '#ffd46e' },
          { name: 'bookApi.js', w: '64%', col: '#8fc6e8' },
        ].map((b) => (
          <div key={b.name} className="space-y-1">
            <div className="flex justify-between font-mono-code text-[10px] text-[#faf3e4]/80">
              <span>{b.name}</span>
              <span>{b.w}</span>
            </div>
            <div className="h-2 rounded-full bg-[#faf3e4]/10 overflow-hidden">
              <div className="h-full rounded-full" style={{ width: b.w, background: b.col }} />
            </div>
          </div>
        ))}
      </div>
      <div className="h-6" />
    </div>
  );
}

/* Engine Cards for Section 3 ("Inside The Engine" — Dark Theme Parallax) */
const ENGINE_CARDS = [
  { side: 'left', offset: '2.5%', top: '3%', w: '14rem', rot: -4, speed: 0.22, kind: 'sticker', label: 'GIT DAG', rotLbl: -7, bg: '#ef4a23', sub: 'Parent-child commit graph' },
  { side: 'left', offset: '20%', top: '18%', w: '11.5rem', rot: 3, speed: 0.12, kind: 'caption', label: 'REAL HISTORY', bg: '#ffd46e', sub: 'Merge commits traced' },
  { side: 'left', offset: '3%', top: '34%', w: '13.5rem', rot: 5, speed: 0.28, kind: 'sticker', label: 'IMPORTS', rotLbl: 4, bg: '#8fc6e8', sub: 'Module dependency edges' },
  { side: 'left', offset: '21%', top: '50%', w: '13rem', rot: -3, speed: 0.16, kind: 'sticker', label: 'CITATIONS', rotLbl: -5, bg: '#f6a9c2', sub: 'Exact hash references' },
  { side: 'left', offset: '2%', top: '66%', w: '11.5rem', rot: -6, speed: 0.24, kind: 'caption', label: 'ZERO GUESSWORK', bg: '#b9c48a', sub: 'Reports missing rationale' },
  { side: 'left', offset: '19%', top: '80%', w: '13.5rem', rot: 4, speed: 0.14, kind: 'sticker', label: 'HOTSPOTS', rotLbl: 6, bg: '#ffd46e', sub: 'High-churn file detection' },
  { side: 'right', offset: '3%', top: '4%', w: '13.5rem', rot: 4, speed: 0.15, kind: 'sticker', label: 'DIFFS', rotLbl: 5, bg: '#8fc6e8', sub: 'Inline file-level changes' },
  { side: 'right', offset: '20%', top: '19%', w: '11.5rem', rot: -5, speed: 0.26, kind: 'caption', label: 'FAST PARSE', bg: '#f6a9c2', sub: 'Up to 50 MB public repos' },
  { side: 'right', offset: '2.5%', top: '35%', w: '14rem', rot: -3, speed: 0.18, kind: 'sticker', label: 'ONBOARD', rotLbl: -6, bg: '#b9c48a', sub: 'Topological reading order' },
  { side: 'right', offset: '21%', top: '51%', w: '13rem', rot: 5, speed: 0.3, kind: 'sticker', label: 'IMPACT', rotLbl: 4, bg: '#ef4a23', sub: 'Direct & transitive reach' },
  { side: 'right', offset: '3%', top: '67%', w: '11.5rem', rot: 6, speed: 0.13, kind: 'caption', label: 'LOCAL FIRST', bg: '#8fc6e8', sub: 'Sample or live backend' },
  { side: 'right', offset: '19%', top: '81%', w: '13.5rem', rot: -4, speed: 0.21, kind: 'sticker', label: 'BRANCHES', rotLbl: -4, bg: '#ffd46e', sub: 'Merged & unmerged tips' },
];

function AnimatedCounter({ value, reducedMotion = false }) {
  const numeric = typeof value === 'number' ? value : parseFloat(value);
  const isNumber = !Number.isNaN(numeric) && typeof value === 'number';
  const [display, setDisplay] = useState(isNumber ? 0 : value);

  useEffect(() => {
    if (!isNumber || reducedMotion) {
      setDisplay(isNumber ? numeric : value);
      return;
    }
    let frame;
    const start = performance.now();
    const duration = 640;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(numeric * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, isNumber, numeric, reducedMotion]);

  return <span>{display}</span>;
}

/* ============================================================================
   5. LAYERED ARCHITECTURE PREVIEW (WORKSPACE OVERVIEW)
   ============================================================================ */
function LayeredArchitecturePreview({ repoData, onSelectModule }) {
  const [hoveredId, setHoveredId] = useState(null);

  const layers = useMemo(() => {
    const groups = new Map();
    (repoData?.modules || []).forEach((m) => {
      const l = m.layer ?? m.dependsOn.length;
      if (!groups.has(l)) groups.set(l, []);
      groups.get(l).push(m);
    });
    return [...groups.entries()].sort((a, b) => a[0] - b[0]);
  }, [repoData]);

  const relatedIds = useMemo(() => {
    if (!hoveredId) return null;
    const set = new Set([hoveredId]);
    const hoveredMod = (repoData?.modules || []).find((m) => m.id === hoveredId);
    hoveredMod?.dependsOn?.forEach((d) => set.add(d));
    (repoData?.modules || []).forEach((m) => {
      if (m.dependsOn.includes(hoveredId)) set.add(m.id);
    });
    return set;
  }, [hoveredId, repoData]);

  const layerNames = ['Foundation', 'Core Logic', 'Services', 'Interface'];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 pt-1">
      {layers.map(([layerIdx, mods], colIdx) => (
        <div
          key={layerIdx}
          className="rounded-xl bg-[#faf3e4] border border-[#141110]/12 p-3 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between pb-1.5 border-b border-[#141110]/10">
            <span className="font-mono-code text-[10px] uppercase tracking-wider font-semibold text-[#ef4a23]">
              L{layerIdx} · {layerNames[colIdx] || `Layer ${layerIdx}`}
            </span>
            <span className="font-mono-code text-[10px] text-[#141110]/60">{mods.length}</span>
          </div>

          {mods.map((m) => {
            const isDimmed = relatedIds && !relatedIds.has(m.id);
            const isHighlighted = hoveredId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onMouseEnter={() => setHoveredId(m.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectModule?.(m.id)}
                style={{ opacity: isDimmed ? 0.35 : 1 }}
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                  isHighlighted
                    ? 'bg-[#ffd46e] border-[#141110] shadow-sm'
                    : 'bg-[#ffffff] border-[#141110]/15 hover:border-[#ef4a23]'
                }`}
              >
                <div className="font-mono-code text-[11px] font-semibold text-[#141110] truncate">
                  {m.name}
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] font-mono-code text-[#141110]/65">
                  <span>{m.files.length} files</span>
                  <span className="text-[#ef4a23]">{m.dependsOn.length} deps →</span>
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
   6. INSPECTION WORKSPACE (STAGED PROGRESS PIPELINE)
   ============================================================================ */
const INSPECTION_STAGE_DEFS = [
  { id: 'connect', label: 'Connecting to GitHub repository', detail: 'Validating public URL and size limits' },
  { id: 'history', label: 'Parsing Git commit history and branches', detail: 'Extracting parent-child DAG and merge commits' },
  { id: 'deps', label: 'Mapping module and import dependencies', detail: 'Reading package boundaries and folder layout' },
  { id: 'insights', label: 'Preparing repository summary', detail: 'Indexing files, hotspots, and reading order' },
];

function InspectionWorkspace({
  repoUrl,
  isLiveMode,
  stageStatuses,
  activityRows,
  discoveredSummary,
  inspectionError,
  onRetry,
  onCancelToLanding,
  onEnterNow,
}) {
  const completedCount = stageStatuses.filter((s) => s === 'completed').length;
  const progressPct = Math.round((completedCount / INSPECTION_STAGE_DEFS.length) * 100);
  const hasFailed = stageStatuses.includes('failed');

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="p-6 rounded-2xl bg-[#ffffff] border border-[#141110]/15 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono-code uppercase tracking-wider text-[#ef4a23] mb-1">
              <span className="w-2 h-2 rounded-[2px] bg-[#ef4a23]" />
              {isLiveMode ? 'Live Backend Inspection' : 'Repository Inspection Pipeline'}
            </div>
            <h1 className="font-k-display text-3xl sm:text-4xl text-[#141110] truncate">
              {repoUrl.replace('https://github.com/', '')}
            </h1>
          </div>

          <span
            className={`px-3 py-1 rounded-lg font-mono-code text-xs font-semibold border ${
              hasFailed
                ? 'bg-[#fee2e2] text-[#b91c1c] border-[#ef4444]/40'
                : completedCount === INSPECTION_STAGE_DEFS.length
                ? 'bg-[#b9c48a]/40 text-[#141110] border-[#141110]/20'
                : 'bg-[#ffd46e] text-[#141110] border-[#141110]/20'
            }`}
          >
            {hasFailed
              ? 'Failed'
              : completedCount === INSPECTION_STAGE_DEFS.length
              ? 'Completed'
              : isLiveMode
              ? 'Processing (Live)'
              : `${progressPct}%`}
          </span>
        </div>

        <div className="h-2.5 w-full rounded-full bg-[#faf3e4] border border-[#141110]/10 overflow-hidden relative">
          {isLiveMode && !hasFailed && completedCount < INSPECTION_STAGE_DEFS.length ? (
            <div className="h-full rounded-full progress-indeterminate bg-[#ef4a23]" />
          ) : (
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${hasFailed ? 100 : progressPct}%`,
                background: hasFailed ? '#b91c1c' : '#ef4a23',
              }}
            />
          )}
        </div>

        {inspectionError && (
          <div className="mt-4 p-4 rounded-xl bg-[#fef2f2] border border-[#ef4a23]/40 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#7f1d1d]">
              <div className="font-semibold">{inspectionError.title}</div>
              <div className="mt-0.5">{inspectionError.detail}</div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCancelToLanding}
                className="px-3 py-1.5 rounded-lg bg-[#ffffff] border border-[#141110]/20 text-xs font-semibold text-[#141110]"
              >
                Back to Landing
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="px-3 py-1.5 rounded-lg bg-[#ef4a23] text-white text-xs font-semibold"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#ffffff] border border-[#141110]/12 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#141110]/10">
            <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#141110]/65">
              Inspection Stages
            </span>
            <span className="font-mono-code text-[11px] text-[#141110]/65">
              {completedCount} / {INSPECTION_STAGE_DEFS.length} stages
            </span>
          </div>

          <div className="space-y-2.5">
            {INSPECTION_STAGE_DEFS.map((stage, idx) => {
              const status = stageStatuses[idx] || 'waiting';
              return (
                <div
                  key={stage.id}
                  className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                    status === 'processing'
                      ? 'bg-[#ffd46e]/30 border-[#141110]/30'
                      : status === 'completed'
                      ? 'bg-[#ffffff] border-[#141110]/15'
                      : status === 'failed'
                      ? 'bg-[#fef2f2] border-[#ef4a23]/50'
                      : 'bg-[#faf3e4]/60 border-[#141110]/10 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 border ${
                        status === 'completed'
                          ? 'bg-[#141110] border-[#141110] text-[#ffd46e]'
                          : status === 'processing'
                          ? 'bg-[#ef4a23] border-[#ef4a23] text-white'
                          : status === 'failed'
                          ? 'bg-[#b91c1c] border-[#b91c1c] text-white'
                          : 'bg-[#ffffff] border-[#141110]/20 text-[#141110]/60'
                      }`}
                    >
                      {status === 'completed' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : status === 'failed' ? (
                        <X className="w-3.5 h-3.5" />
                      ) : (
                        <span className="font-mono-code text-[10px] font-bold">{idx + 1}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#141110] truncate">{stage.label}</div>
                      <div className="text-xs text-[#141110]/65 truncate">{stage.detail}</div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-md font-mono-code text-[10px] uppercase font-semibold shrink-0 ${
                      status === 'completed'
                        ? 'bg-[#b9c48a]/45 text-[#141110]'
                        : status === 'processing'
                        ? 'bg-[#ef4a23] text-white'
                        : status === 'failed'
                        ? 'bg-[#fee2e2] text-[#b91c1c]'
                        : 'bg-[#faf3e4] text-[#141110]/60'
                    }`}
                  >
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#ffffff] border border-[#141110]/12 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#141110]/10">
              <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#141110]/65">
                Discovered Structure
              </span>
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto">
              {activityRows.map((row, i) => (
                <div
                  key={`${row.path}-${i}`}
                  className="px-3 py-2 rounded-lg bg-[#faf3e4] border border-[#141110]/10 flex items-center justify-between gap-2 text-xs font-mono-code"
                >
                  <span className="text-[#141110] truncate">{row.path}</span>
                  <span className="text-[#ef4a23] text-[10px] shrink-0">{row.tag}</span>
                </div>
              ))}
              {activityRows.length === 0 && (
                <div className="text-xs font-mono-code text-[#141110]/60 py-4">
                  Waiting for repository stream...
                </div>
              )}
            </div>
          </div>

          {discoveredSummary && (
            <div className="p-3.5 rounded-xl bg-[#141110] text-[#faf3e4] flex items-center justify-between gap-3">
              <div className="text-xs font-mono-code">{discoveredSummary}</div>
              <button
                type="button"
                onClick={onEnterNow}
                className="px-3 py-1.5 rounded-lg bg-[#ef4a23] hover:opacity-90 text-white text-xs font-semibold shrink-0"
              >
                Open Overview →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   7. MAIN APPLICATION COMPONENT
   ============================================================================ */
const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'commits', label: 'Commit Explorer', icon: GitBranch },
  { id: 'dependencies', label: 'Dependency Map', icon: Layers },
  { id: 'ai', label: 'AI Assistant', icon: MessageSquare },
  { id: 'onboarding', label: 'Smart Onboarding', icon: Compass },
  { id: 'impact', label: 'Change Impact', icon: Zap },
  { id: 'analytics', label: 'Evolution Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [experience, setExperience] = useState('landing');
  const [wipeDone, setWipeDone] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [stageStatuses, setStageStatuses] = useState(['waiting', 'waiting', 'waiting', 'waiting']);
  const [activityRows, setActivityRows] = useState([]);
  const [discoveredSummary, setDiscoveredSummary] = useState(null);
  const [inspectionError, setInspectionError] = useState(null);

  // Landing Page Kolibrie Motion States
  const [darkThemeActive, setDarkThemeActive] = useState(false);
  const [cursorLabel, setCursorLabel] = useState({ active: false, text: 'Open view →', x: 0, y: 0 });
  const [heroCard, setHeroCard] = useState({ visible: false, x: 0, y: 0, rot: -4, idx: 0 });
  const heroTravelRef = useRef({ lastX: 0, lastY: 0, dist: 0, init: false });
  const [activeStackIndex, setActiveStackIndex] = useState(0);
  const [stackTilt, setStackTilt] = useState({ rx: 0, ry: 0 });
  const [engineScrollProgress, setEngineScrollProgress] = useState(0);
  const [flickOffsets, setFlickOffsets] = useState({});

  const stackSectionRef = useRef(null);
  const engineSectionRef = useRef(null);
  const pointerVelRef = useRef({ lastX: 0, lastY: 0, vx: 0, vy: 0 });

  // Repository & Workspace States
  const [repoInput, setRepoInput] = useState('https://github.com/JosephDoUrden/Book-Store-Project');
  const [repoError, setRepoError] = useState(null);
  const [repo, setRepo] = useState(SAMPLE_REPOS['https://github.com/JosephDoUrden/Book-Store-Project']);

  const [activeView, setActiveView] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [commandIndex, setCommandIndex] = useState(0);
  const [toast, setToast] = useState(null);

  // Settings & Backend Config
  const [reducedMotion, setReducedMotion] = useState(false);
  const [backendConfig, setBackendConfig] = useState({ useLive: false, baseUrl: 'http://localhost:8000' });
  const [healthStatus, setHealthStatus] = useState(null);

  // Commit Explorer State
  const [selectedCommitId, setSelectedCommitId] = useState('c18');
  const [commitSearch, setCommitSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [authorFilter, setAuthorFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [rangeMode, setRangeMode] = useState(false);
  const [rangeStartId, setRangeStartId] = useState(null);
  const [rangeEndId, setRangeEndId] = useState(null);
  const [dagZoom, setDagZoom] = useState(1);
  const [expandedDiffs, setExpandedDiffs] = useState({});
  const [copiedHash, setCopiedHash] = useState(false);

  // Dependency Map State
  const [selectedModuleId, setSelectedModuleId] = useState('server/routes');
  const [hoveredModuleId, setHoveredModuleId] = useState(null);
  const [depZoom, setDepZoom] = useState(1);
  const [depLayout, setDepLayout] = useState('layered');
  const [depSearch, setDepSearch] = useState('');

  // AI Chat State
  const [chatThreads, setChatThreads] = useState([
    {
      id: 't1',
      title: 'Architecture & Auth Investigation',
      messages: [
        {
          role: 'assistant',
          text: 'RepoMind AI is connected to JosephDoUrden/Book-Store-Project in Sample Mode. Ask about commits, modules, dependencies, or history. Every answer cites repository evidence.',
          evidence: [{ type: 'module', id: 'server/models', label: 'server/models' }],
        },
      ],
    },
  ]);
  const [activeThreadId, setActiveThreadId] = useState('t1');
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Onboarding, Impact, Analytics
  const [completedSteps, setCompletedSteps] = useState({});
  const [impactModuleId, setImpactModuleId] = useState('server/models');
  const [analyticsContributor, setAnalyticsContributor] = useState('ALL');
  const [expandedInsightIdx, setExpandedInsightIdx] = useState(null);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2400);
  }, []);

  /* Load Wipe Timer */
  useEffect(() => {
    if (reducedMotion) {
      setWipeDone(true);
      return;
    }
    const timer = setTimeout(() => setWipeDone(true), 1550);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  /* Global Keyboard Shortcuts */
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
        setCommandQuery('');
        setCommandIndex(0);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setSwitchModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  /* Scroll-Driven Stack Progression, Dark Theme Switch & Parallax for Landing Page */
  useEffect(() => {
    if (experience !== 'landing') {
      setDarkThemeActive(false);
      return;
    }

    const onScroll = () => {
      const vh = window.innerHeight || 800;

      // Section 2: 3D Stack scroll progress
      if (stackSectionRef.current) {
        const rect = stackSectionRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const idx = Math.min(STACK_SLIDES.length - 1, Math.floor(progress * STACK_SLIDES.length));
        setActiveStackIndex(idx);
      }

      // Section 3: Dark Theme Switch & Parallax Progress
      if (engineSectionRef.current) {
        const rect = engineSectionRef.current.getBoundingClientRect();
        const active = rect.top <= vh * 0.55 && rect.bottom >= vh * 0.45;
        setDarkThemeActive(active);

        const totalSpan = rect.height + vh;
        const p = Math.max(0, Math.min(1, (vh - rect.top) / Math.max(1, totalSpan)));
        setEngineScrollProgress(p);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [experience]);

  /* Track Pointer Velocity for Team/Engine Card Momentum Flicks */
  useEffect(() => {
    if (experience !== 'landing' || reducedMotion) return;
    const onMove = (e) => {
      const pv = pointerVelRef.current;
      pv.vx = e.clientX - pv.lastX;
      pv.vy = e.clientY - pv.lastY;
      pv.lastX = e.clientX;
      pv.lastY = e.clientY;
      setCursorLabel((prev) => (prev.active ? { ...prev, x: e.clientX, y: e.clientY } : prev));
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [experience, reducedMotion]);

  const handleEngineCardEnter = (idx) => {
    if (reducedMotion) return;
    const { vx, vy } = pointerVelRef.current;
    const fx = Math.max(-42, Math.min(42, vx * 1.4));
    const fy = Math.max(-42, Math.min(42, vy * 1.4));
    const fr = Math.max(-14, Math.min(14, (vx - vy) * 0.35));
    setFlickOffsets((prev) => ({ ...prev, [idx]: { x: fx, y: fy, r: fr } }));
    setTimeout(() => {
      setFlickOffsets((prev) => ({ ...prev, [idx]: { x: 0, y: 0, r: 0 } }));
    }, 180);
  };

  /* Repository Inspection Flow */
  const inspectRepository = async (urlToLoad, targetView = 'overview', targetModuleId = null) => {
    const trimmed = (urlToLoad || '').trim().replace(/\/$/, '');
    setRepoError(null);
    setInspectionError(null);

    if (!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/.test(trimmed)) {
      setRepoError({
        title: 'Invalid GitHub Repository URL',
        detail: 'Enter a public GitHub URL in the format https://github.com/owner/repository.',
      });
      return;
    }
    if (trimmed.includes('private-404')) {
      setRepoError({
        title: 'Repository Inaccessible (404)',
        detail: 'This repository is private or does not exist. RepoMind inspects public GitHub repositories.',
      });
      return;
    }
    if (trimmed.includes('empty-repo')) {
      setRepoError({
        title: 'Empty Repository',
        detail: 'This repository has 0 commits on its default branch.',
      });
      return;
    }
    if (trimmed.includes('oversized-repo')) {
      setRepoError({
        title: 'Repository Exceeds 50 MB Limit',
        detail: 'Detected 142 MB. Evaluation scope supports up to 50 MB, 10 branches, and 100 commits per branch.',
      });
      return;
    }

    setSwitchModalOpen(false);
    setExperience('workspace');
    setIsInspecting(true);
    setDiscoveredSummary(null);
    setActivityRows([{ path: trimmed.replace('https://github.com/', ''), tag: 'connecting' }]);
    setStageStatuses(['processing', 'waiting', 'waiting', 'waiting']);
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (backendConfig.useLive) {
      try {
        const res = await fetch(`${backendConfig.baseUrl}/api/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ repoUrl: trimmed }),
        });
        if (!res.ok) throw new Error(`Backend responded with HTTP ${res.status}`);
        const data = await res.json();
        setStageStatuses(['completed', 'completed', 'completed', 'completed']);
        setActivityRows(
          (data.modules || []).slice(0, 6).map((m) => ({ path: m.name, tag: `${m.files?.length || 0} files` }))
        );
        setRepo({ ...data, isSample: false });
        setSelectedCommitId(data.commits?.[0]?.id || '');
        setSelectedModuleId(targetModuleId || data.modules?.[0]?.id || '');
        setImpactModuleId(data.modules?.[0]?.id || '');
        setDiscoveredSummary(`${data.commits?.length || 0} commits · ${data.modules?.length || 0} modules`);
        await new Promise((r) => setTimeout(r, reducedMotion ? 80 : 380));
        setIsInspecting(false);
        setActiveView(targetView);
        notify(`Loaded live repo: ${data.fullName || trimmed}`);
      } catch (err) {
        setStageStatuses(['failed', 'waiting', 'waiting', 'waiting']);
        setInspectionError({
          title: 'Live Backend Unreachable',
          detail: `${err.message}. Check your backend URL in Settings or switch to Sample Mode.`,
        });
      }
      return;
    }

    const matchedKey = Object.keys(SAMPLE_REPOS).find((k) =>
      trimmed.toLowerCase().startsWith(k.toLowerCase())
    );
    const nextRepo = matchedKey
      ? SAMPLE_REPOS[matchedKey]
      : {
          ...SAMPLE_REPOS['https://github.com/JosephDoUrden/Book-Store-Project'],
          fullName: trimmed.replace('https://github.com/', ''),
          name: trimmed.split('/').pop(),
          owner: trimmed.split('/').slice(-2, -1)[0],
          url: trimmed,
          isSample: true,
        };

    const stepDelay = reducedMotion ? 40 : 260;
    await new Promise((r) => setTimeout(r, stepDelay));
    setStageStatuses(['completed', 'processing', 'waiting', 'waiting']);
    setActivityRows((prev) => [
      ...prev,
      { path: `${nextRepo.branches.length} branches · ${nextRepo.commits.length} commits`, tag: 'git dag' },
    ]);

    await new Promise((r) => setTimeout(r, stepDelay));
    setStageStatuses(['completed', 'completed', 'processing', 'waiting']);
    setActivityRows((prev) => [
      ...prev,
      ...nextRepo.modules.slice(0, 3).map((m) => ({ path: m.name, tag: `${m.files.length} files` })),
    ]);

    await new Promise((r) => setTimeout(r, stepDelay));
    setStageStatuses(['completed', 'completed', 'completed', 'processing']);
    setActivityRows((prev) => [
      ...prev,
      { path: `${nextRepo.filesAnalyzed} source files indexed`, tag: 'ready' },
    ]);

    await new Promise((r) => setTimeout(r, stepDelay));
    setStageStatuses(['completed', 'completed', 'completed', 'completed']);
    setRepo(nextRepo);
    setSelectedCommitId(nextRepo.commits[0].id);
    setSelectedModuleId(targetModuleId || nextRepo.modules[0].id);
    setImpactModuleId(nextRepo.modules[0].id);
    setRangeMode(false);
    setRangeStartId(null);
    setRangeEndId(null);
    setBranchFilter('ALL');
    setAuthorFilter('ALL');
    setDateFilter('ALL');
    setCommitSearch('');
    setCompletedSteps({});
    setDiscoveredSummary(`${nextRepo.commits.length} commits · ${nextRepo.modules.length} modules ready`);

    await new Promise((r) => setTimeout(r, reducedMotion ? 50 : 320));
    setIsInspecting(false);
    setActiveView(targetView);
    notify(`Workspace ready: ${nextRepo.fullName}`);
  };

  /* Derived Workspace Data */
  const filteredCommits = useMemo(() => {
    const q = commitSearch.trim().toLowerCase();
    return repo.commits.filter((c) => {
      if (branchFilter !== 'ALL' && c.branch !== branchFilter) return false;
      if (authorFilter !== 'ALL' && c.author !== authorFilter) return false;
      if (dateFilter !== 'ALL' && c.date !== dateFilter) return false;
      if (q) {
        const hay = `${c.shortHash} ${c.message} ${c.author} ${c.files.map((f) => f.path).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [repo.commits, branchFilter, authorFilter, dateFilter, commitSearch]);

  const selectedCommit = useMemo(
    () => repo.commits.find((c) => c.id === selectedCommitId) || repo.commits[0],
    [repo.commits, selectedCommitId]
  );

  const rangeCommits = useMemo(() => {
    if (!rangeMode || !rangeStartId || !rangeEndId) return [];
    const i1 = repo.commits.findIndex((c) => c.id === rangeStartId);
    const i2 = repo.commits.findIndex((c) => c.id === rangeEndId);
    if (i1 === -1 || i2 === -1) return [];
    return repo.commits.slice(Math.min(i1, i2), Math.max(i1, i2) + 1);
  }, [repo.commits, rangeMode, rangeStartId, rangeEndId]);

  const selectedModule = useMemo(
    () => repo.modules.find((m) => m.id === selectedModuleId) || repo.modules[0],
    [repo.modules, selectedModuleId]
  );

  const onboardingPath = useMemo(
    () => [...repo.modules].sort((a, b) => a.dependsOn.length - b.dependsOn.length),
    [repo.modules]
  );

  const impactAnalysis = useMemo(() => {
    const target = repo.modules.find((m) => m.id === impactModuleId) || repo.modules[0];
    if (!target) return { target: null, direct: [], transitive: [], upstream: [] };

    const upstream = target.dependsOn
      .map((id) => repo.modules.find((m) => m.id === id))
      .filter(Boolean);

    const direct = repo.modules.filter((m) => m.dependsOn.includes(target.id));
    const directIds = new Set(direct.map((d) => d.id));

    const transitive = [];
    const visited = new Set([target.id, ...directIds]);
    const queue = [...direct];
    while (queue.length > 0) {
      const curr = queue.shift();
      repo.modules.forEach((m) => {
        if (m.dependsOn.includes(curr.id) && !visited.has(m.id)) {
          visited.add(m.id);
          transitive.push(m);
          queue.push(m);
        }
      });
    }

    return { target, direct, transitive, upstream };
  }, [repo.modules, impactModuleId]);

  const activeThread = useMemo(
    () => chatThreads.find((t) => t.id === activeThreadId) || chatThreads[0],
    [chatThreads, activeThreadId]
  );

  const uniqueAuthors = useMemo(() => [...new Set(repo.commits.map((c) => c.author))], [repo.commits]);
  const uniqueDates = useMemo(() => [...new Set(repo.commits.map((c) => c.date))], [repo.commits]);

  const commandItems = useMemo(() => {
    const items = [
      ...NAV_ITEMS.map((n) => ({
        id: `view-${n.id}`,
        group: 'Views',
        label: n.label,
        hint: 'Workspace view',
        action: () => setActiveView(n.id),
      })),
      ...repo.modules.map((m) => ({
        id: `mod-${m.id}`,
        group: 'Modules',
        label: m.name,
        hint: `${m.files.length} files`,
        action: () => {
          setSelectedModuleId(m.id);
          setActiveView('dependencies');
        },
      })),
      ...repo.commits.slice(0, 6).map((c) => ({
        id: `commit-${c.id}`,
        group: 'Commits',
        label: `${c.shortHash} · ${c.message}`,
        hint: c.author,
        action: () => {
          setSelectedCommitId(c.id);
          setRangeMode(false);
          setActiveView('commits');
        },
      })),
      {
        id: 'act-switch',
        group: 'Actions',
        label: 'Switch Repository',
        hint: 'Load another GitHub URL',
        action: () => setSwitchModalOpen(true),
      },
      {
        id: 'act-motion',
        group: 'Actions',
        label: reducedMotion ? 'Enable Animations' : 'Enable Reduced Motion',
        hint: 'Accessibility toggle',
        action: () => setReducedMotion((v) => !v),
      },
    ];
    const q = commandQuery.trim().toLowerCase();
    return q ? items.filter((i) => `${i.label} ${i.group} ${i.hint}`.toLowerCase().includes(q)) : items;
  }, [commandQuery, repo, reducedMotion]);

  /* Grounded AI Chat Handler */
  const sendChatMessage = async (questionText) => {
    const q = questionText.trim();
    if (!q) return;

    const userMsg = { role: 'user', text: q, evidence: [] };
    setChatThreads((prev) =>
      prev.map((t) => (t.id === activeThread.id ? { ...t, messages: [...t.messages, userMsg] } : t))
    );
    setChatInput('');
    setIsTyping(true);

    if (backendConfig.useLive) {
      try {
        const res = await fetch(`${backendConfig.baseUrl}/api/ask`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            repoId: repo.id,
            question: q,
            context: { commitId: selectedCommit?.id, moduleId: selectedModule?.id },
          }),
        });
        const data = await res.json();
        setChatThreads((prev) =>
          prev.map((t) =>
            t.id === activeThread.id
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    { role: 'assistant', text: data.answer || 'No response returned.', evidence: data.citations || [] },
                  ],
                }
              : t
          )
        );
      } catch (err) {
        setChatThreads((prev) =>
          prev.map((t) =>
            t.id === activeThread.id
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    {
                      role: 'assistant',
                      text: `Live backend unreachable (${err.message}). Switch to Sample Mode in Settings to use local search.`,
                      evidence: [],
                    },
                  ],
                }
              : t
          )
        );
      } finally {
        setIsTyping(false);
      }
      return;
    }

    await new Promise((r) => setTimeout(r, reducedMotion ? 50 : 320));
    const ql = q.toLowerCase();
    let answer = '';
    let evidence = [];

    if ((ql.includes('mongodb') && ql.includes('postgres')) || (ql.includes('hono') && ql.includes('express'))) {
      const rootCommit = repo.commits[repo.commits.length - 1];
      answer = `The repository does not record a reason for this choice. Initial setup appears in ${rootCommit.shortHash} (${rootCommit.files[0]?.path}), and no commit message explains why alternatives were rejected.`;
      evidence = [{ type: 'commit', id: rootCommit.id, label: `${rootCommit.shortHash} (${rootCommit.files[0]?.path})` }];
    } else if (ql.includes('auth') || ql.includes('jwt')) {
      const c = repo.commits.find((x) => x.message.toLowerCase().includes('jwt')) || repo.commits[0];
      answer = `${c.author} added JWT authentication on ${c.date} in commit ${c.shortHash} ("${c.message}"). The commit adds bcrypt password hashing and requireAuth middleware in server/middleware/requireAuth.js.`;
      evidence = [
        { type: 'commit', id: c.id, label: c.shortHash },
        { type: 'module', id: 'server/middleware', label: 'server/middleware' },
      ];
    } else if (ql.includes('architecture') || ql.includes('overview')) {
      const roots = repo.modules.filter((m) => m.dependsOn.length === 0).map((m) => m.name).join(', ');
      answer = `${repo.fullName} contains ${repo.modules.length} modules across ${repo.branches.length} branches. Zero-dependency root modules are ${roots}.`;
      evidence = repo.modules.slice(0, 3).map((m) => ({ type: 'module', id: m.id, label: m.name }));
    } else if (ql.includes('websocket') || ql.includes('payment') || ql.includes('checkout')) {
      const c =
        repo.commits.find(
          (x) =>
            x.message.toLowerCase().includes('checkout') ||
            x.message.toLowerCase().includes('websocket') ||
            x.message.toLowerCase().includes('ws')
        ) || repo.commits[0];
      answer = `The closest matching commit is ${c.shortHash} by ${c.author} on ${c.date}: "${c.message}". ${c.explanation.whatChanged}`;
      evidence = [{ type: 'commit', id: c.id, label: `${c.shortHash} · ${c.files[0]?.path}` }];
    } else {
      const matchedMod = repo.modules.find((m) => ql.includes(m.name.toLowerCase()));
      if (matchedMod) {
        const deps = repo.modules.filter((m) => m.dependsOn.includes(matchedMod.id));
        answer = `${matchedMod.name}: ${matchedMod.responsibility} ${
          deps.length
            ? `Downstream dependents: ${deps.map((d) => d.name).join(', ')}.`
            : 'No downstream modules depend on it.'
        }`;
        evidence = [
          { type: 'module', id: matchedMod.id, label: matchedMod.name },
          ...deps.map((d) => ({ type: 'module', id: d.id, label: d.name })),
        ];
      } else {
        const latest = repo.commits[0];
        answer = `Searched ${repo.commits.length} commits and ${repo.modules.length} modules in ${repo.fullName}. The latest commit is ${latest.shortHash} by ${latest.author} ("${latest.message}").`;
        evidence = [{ type: 'commit', id: latest.id, label: latest.shortHash }];
      }
    }

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, messages: [...t.messages, { role: 'assistant', text: answer, evidence }] }
          : t
      )
    );
    setIsTyping(false);
  };

  const handleCopyHash = (hash) => {
    const ta = document.createElement('textarea');
    ta.value = hash;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      setCopiedHash(true);
      notify(`Copied ${hash.slice(0, 10)}...`);
      setTimeout(() => setCopiedHash(false), 1600);
    } catch {
      notify('Copy failed');
    }
    document.body.removeChild(ta);
  };

  const testBackendHealth = async () => {
    setHealthStatus('Checking...');
    try {
      const res = await fetch(`${backendConfig.baseUrl.replace(/\/$/, '')}/health`);
      setHealthStatus(res.ok ? `Connected (HTTP ${res.status})` : `HTTP ${res.status}`);
    } catch (err) {
      setHealthStatus(`Unreachable (${err.message})`);
    }
  };

  /* ==========================================================================
     RENDER: EXPERIENCE ONE — KOLIBRIE EDITORIAL 3-SECTION LANDING PAGE
     ========================================================================== */
  if (experience === 'landing') {
    return (
      <div
        className={`min-h-screen transition-colors duration-700 ease-[cubic-bezier(0.65,0.05,0,1)] ${
          darkThemeActive ? 'bg-[#141110] text-[#faf3e4]' : 'bg-[#faf3e4] text-[#141110]'
        } ${reducedMotion ? 'reduced-motion' : ''}`}
      >
        <style>{GLOBAL_STYLES}</style>

        {/* 1. FIXED LOAD WIPE OVERLAY (EXACT KOLIBRIE SCRIBBLE PATH) */}
        {!wipeDone && !reducedMotion && (
          <div className="fixed inset-0 z-[1000] pointer-events-none overflow-clip">
            <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="w-full h-full">
              <path
                d="M43 259C296 11.5688 994 -3 922.994 498.259C851.988 999.517 281.229 1004.28 123 767C-35.2287 529.721 179 259 472 259C765 259 792 498.259 659 654C526 809.741 319 755 285 669.001C251 583.001 299 452 496 452C693 452 876.073 639.171 935 937.001"
                fill="none"
                stroke="#ef4a23"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="wipe-path-anim"
              />
            </svg>
          </div>
        )}

        {/* 2. FLOATING BUTTER-YELLOW CURSOR MARQUEE LABEL */}
        <div
          className="fixed top-0 left-0 z-[100] pointer-events-none hidden lg:block"
          style={{
            transform: `translate3d(${cursorLabel.x + 14}px, ${cursorLabel.y + 14}px, 0)`,
            transition: 'transform 0.16s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div
            className="w-40 bg-[#ffd46e] text-[#141110] overflow-hidden shadow-lg"
            style={{
              transform: cursorLabel.active ? 'scale(1)' : 'scale(0)',
              transition: 'transform 0.4s cubic-bezier(0.65, 0.05, 0, 1)',
            }}
          >
            <div className="flex whitespace-nowrap font-k-display text-lg py-1.5">
              <span className="cursor-marquee-track px-2">{cursorLabel.text}&nbsp;&nbsp;</span>
              <span className="cursor-marquee-track px-2">{cursorLabel.text}&nbsp;&nbsp;</span>
            </div>
          </div>
        </div>

        {/* 3. FIXED KOLIBRIE-STYLE TOP NAVIGATION */}
        <header className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-7 py-5 flex items-center justify-between pointer-events-none">
          <a
            href="#hero"
            className="pointer-events-auto font-k-script text-4xl sm:text-5xl text-[#ef4a23] leading-none -rotate-6 origin-left hover:-rotate-3 transition-transform"
          >
            RepoMind
          </a>

          <nav className="pointer-events-auto hidden md:flex items-center gap-7 h-12 px-6 bg-[#ffffff] text-[#141110] shadow-sm border border-[#141110]/10">
            {[
              { label: 'Modules', href: '#modules', v: 0 },
              { label: 'Engine', href: '#engine', v: 1 },
              { label: 'Workspace', href: '#hero', v: 2, action: () => inspectRepository(repoInput, 'overview') },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  if (item.action) {
                    e.preventDefault();
                    item.action();
                  }
                }}
                className="k-draw-trigger relative font-k-display text-base tracking-tight py-1"
              >
                {item.label}
                <DrawnUnderline variant={item.v} className="absolute left-0 top-full w-full h-2.5 -mt-0.5" />
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => inspectRepository(repoInput, 'overview')}
            className="pointer-events-auto h-11 sm:h-12 px-4 sm:px-5 bg-[#ffffff] text-[#141110] border border-[#141110]/10 shadow-sm flex items-center gap-2.5 font-k-display text-sm sm:text-base hover:bg-[#ffd46e] transition-colors cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-[#ef4a23]" />
            <span>Launch App</span>
          </button>
        </header>

        {/* ====================================================================
            SECTION 1: FULL-SCREEN GOLDEN-HOUR HERO WITH CURSOR PHOTO CARD
            ==================================================================== */}
        <section
          id="hero"
          onMouseMove={(e) => {
            if (reducedMotion || window.innerWidth < 992) return;
            const target = e.target;
            const overInteractive = target.closest('a, button, input, form');
            if (overInteractive) {
              setHeroCard((prev) => ({ ...prev, visible: false }));
              return;
            }
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            const ref = heroTravelRef.current;
            if (!ref.init) {
              ref.lastX = x;
              ref.lastY = y;
              ref.init = true;
            }
            const dx = (x - ref.lastX) * 0.5;
            const dy = (y - ref.lastY) * 0.5;
            ref.dist += Math.abs(dx) + Math.abs(dy);
            let nextIdx = heroCard.idx;
            if (ref.dist > 300) {
              ref.dist = 0;
              nextIdx = (heroCard.idx + 1) % STACK_SLIDES.length;
            }
            ref.lastX = x;
            ref.lastY = y;
            setHeroCard({
              visible: true,
              x,
              y,
              rot: Math.max(-12, Math.min(12, dx * 0.45)),
              idx: nextIdx,
            });
          }}
          onMouseLeave={() => {
            setHeroCard((prev) => ({ ...prev, visible: false, rot: 0 }));
            heroTravelRef.current.init = false;
          }}
          className="relative min-h-screen flex flex-col items-center justify-center px-5 pt-28 pb-32 overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 12% 24%, rgba(255, 212, 110, 0.34), transparent 36%), radial-gradient(circle at 88% 72%, rgba(239, 74, 35, 0.14), transparent 38%), #faf3e4',
          }}
        >
          {/* Floating Cursor Card (Desktop: follows pointer behind headline) */}
          <div
            className="hidden lg:block absolute left-1/2 top-1/2 w-64 h-64 pointer-events-none z-[1] border-[6px] shadow-2xl overflow-hidden"
            style={{
              borderColor: STACK_SLIDES[heroCard.idx].frame,
              backgroundColor: STACK_SLIDES[heroCard.idx].frame,
              opacity: heroCard.visible ? 1 : 0,
              transform: `translate(-50%, -50%) translate3d(${heroCard.x}px, ${heroCard.y}px, 0) rotate(${heroCard.rot}deg)`,
              transition: 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease',
            }}
          >
            <SlideVisualArt type={STACK_SLIDES[heroCard.idx].previewType} />
            <div className="absolute bottom-2 left-3 right-3 font-k-card text-xl text-[#faf3e4]">
              {STACK_SLIDES[heroCard.idx].title}
            </div>
          </div>

          {/* Mobile Static Tilted Card Above Headline */}
          <div className="lg:hidden mb-6 w-36 h-36 -rotate-6 border-4 border-[#ef4a23] bg-[#ef4a23] shadow-xl overflow-hidden relative z-[2]">
            <SlideVisualArt type="dag" />
          </div>

          {/* Centered Editorial Hero Content */}
          <div className="relative z-[2] max-w-4xl w-full text-center flex flex-col items-center gap-6">
            <h1 className="text-[4.1rem] sm:text-[6.2rem] lg:text-[8.2rem] text-[#141110] leading-[0.82] select-none">
              <VariableHeadline
                reducedMotion={reducedMotion}
                segments={[
                  { text: 'CODEBASES THAT' },
                  { br: true },
                  { text: 'MAKE ' },
                  { text: 'SENSE', serif: true },
                ]}
              />
            </h1>

            <p className="font-k-editorial text-lg sm:text-xl text-[#141110]/75 max-w-xl">
              Paste a public GitHub URL. Read the commit graph, trace module dependencies, and ask questions backed by exact files.
            </p>

            {/* Editorial GitHub URL Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                inspectRepository(repoInput);
              }}
              className="w-full max-w-2xl"
            >
              <div className="flex flex-col sm:flex-row gap-2 p-2 bg-[#ffffff] border-2 border-[#141110] shadow-[6px_6px_0_#141110]">
                <div className="flex items-center gap-2.5 flex-1 px-3">
                  <GitBranch className="w-4 h-4 text-[#ef4a23] shrink-0" />
                  <input
                    type="url"
                    value={repoInput}
                    onChange={(e) => {
                      setRepoInput(e.target.value);
                      setRepoError(null);
                    }}
                    placeholder="https://github.com/owner/repository"
                    aria-label="GitHub repository URL"
                    className="w-full bg-transparent text-sm font-mono-code text-[#141110] placeholder-[#141110]/45 outline-none py-2.5"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#ef4a23] hover:bg-[#141110] text-[#faf3e4] font-k-display text-lg px-6 py-3 transition-colors shrink-0 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Inspect Repo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {repoError && (
                <div className="mt-3 p-3.5 bg-[#fef2f2] border border-[#ef4a23] text-left flex items-start gap-2.5 text-xs text-[#7f1d1d]">
                  <AlertCircle className="w-4 h-4 text-[#ef4a23] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">{repoError.title}</div>
                    <div className="mt-0.5">{repoError.detail}</div>
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#141110]/65">
                <span className="font-mono-code">Try sample:</span>
                {Object.values(SAMPLE_REPOS).map((sr) => (
                  <button
                    key={sr.id}
                    type="button"
                    onClick={() => {
                      setRepoInput(sr.url);
                      setRepoError(null);
                    }}
                    className={`px-2.5 py-1 font-mono-code border transition-colors cursor-pointer ${
                      repoInput === sr.url
                        ? 'bg-[#ffd46e] border-[#141110] text-[#141110] font-semibold'
                        : 'bg-[#ffffff] border-[#141110]/20 text-[#141110]/70 hover:border-[#141110]'
                    }`}
                  >
                    {sr.fullName}
                  </button>
                ))}
              </div>
            </form>

            {/* Playfair Link with Always-On Hand-Drawn Underline + Tomato Arrow Box */}
            <a
              href="#modules"
              className="k-link-cta k-draw-always inline-flex items-center gap-3 font-k-eyebrow text-2xl sm:text-3xl text-[#141110] mt-2"
            >
              <span className="relative">
                See the modules
                <DrawnUnderline variant={0} className="absolute left-0 top-[108%] w-full h-3.5" />
              </span>
              <span className="k-arrow-wrap w-8 h-8 bg-[#ef4a23] text-[#ffffff] inline-flex items-center justify-center">
                <svg viewBox="0 0 14 13" className="k-arrow-copy w-3.5 h-3.5 fill-current">
                  <path d="M12.94 5.7 9.95 8 6.9 10.37l.84 1.86V0h-2.55v12.23l.85-1.86L3 8 0 5.7V9.05l6.47 4.95 6.47-4.95z" />
                </svg>
                <svg viewBox="0 0 14 13" className="k-arrow-copy w-3.5 h-3.5 fill-current absolute -top-full">
                  <path d="M12.94 5.7 9.95 8 6.9 10.37l.84 1.86V0h-2.55v12.23l.85-1.86L3 8 0 5.7V9.05l6.47 4.95 6.47-4.95z" />
                </svg>
              </span>
            </a>
          </div>

          {/* Bottom Abstract Tomato SVG Marquee */}
          <div className="absolute bottom-4 left-0 right-0 z-[2] overflow-hidden opacity-90">
            <div className="strip-marquee">
              {[...Array(16)].map((_, i) => (
                <div key={i} className="w-24 sm:w-32 h-14 mx-3 sm:mx-5 flex items-center justify-center shrink-0">
                  <MarqueeMark idx={i % 8} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ====================================================================
            SECTION 2: "CORE MODULES" — PINNED 3D CARD STACK
            ==================================================================== */}
        <section
          id="modules"
          ref={stackSectionRef}
          className="relative lg:h-[340vh]"
        >
          <div className="lg:sticky lg:top-0 lg:h-screen max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-20 lg:py-0 grid lg:grid-cols-12 gap-10 items-center overflow-hidden">
            {/* Left Column Copy */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <p className="font-k-eyebrow text-2xl sm:text-3xl max-w-md">
                Built for real codebases. Five focused views that turn Git history into clear engineering context.
              </p>

              <h2 className="text-[4.2rem] sm:text-[5.8rem] lg:text-[7.2rem] leading-[0.82]">
                <VariableHeadline
                  reducedMotion={reducedMotion}
                  segments={[
                    { text: 'CORE' },
                    { br: true },
                    { text: 'MODULES', serif: true },
                  ]}
                />
              </h2>

              {/* Direct Card Stepper Controls for Immediate Click Access */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {STACK_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStackIndex(idx)}
                    className={`px-3 py-1.5 font-mono-code text-xs border transition-colors cursor-pointer ${
                      activeStackIndex === idx
                        ? 'bg-[#141110] text-[#ffd46e] border-[#141110]'
                        : 'bg-[#ffffff] text-[#141110] border-[#141110]/20 hover:border-[#ef4a23]'
                    }`}
                  >
                    0{idx + 1} · {s.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: 3D Perspective Stack (Desktop) + Vertical List (Mobile) */}
            <div
              className="lg:col-span-7 relative lg:h-[74vh] flex items-center justify-center"
              style={{ perspective: '1400px' }}
              onMouseMove={(e) => {
                if (reducedMotion || window.innerWidth < 1024) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const rx = -(((e.clientY - rect.top) / rect.height) - 0.5) * 6;
                const ry = (((e.clientX - rect.left) / rect.width) - 0.5) * 10;
                setStackTilt({ rx, ry });
              }}
              onMouseLeave={() => setStackTilt({ rx: 0, ry: 0 })}
            >
              {/* Desktop 3D Stack */}
              <div
                className="hidden lg:block relative w-full max-w-[660px] aspect-[1.65]"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(${stackTilt.rx}deg) rotateY(${stackTilt.ry}deg)`,
                  transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {STACK_SLIDES.map((slide, idx) => {
                  const rel = idx - activeStackIndex;
                  const isDropped = rel < 0;
                  const translateZ = isDropped ? 80 : -rel * 110;
                  const translateY = isDropped ? 520 : -rel * 34;
                  const opacity = isDropped ? 0 : Math.max(0.25, 1 - rel * 0.14);

                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => inspectRepository(repoInput, slide.id)}
                      onMouseEnter={() => setCursorLabel((p) => ({ ...p, active: true, text: 'Open view →' }))}
                      onMouseLeave={() => setCursorLabel((p) => ({ ...p, active: false }))}
                      style={{
                        backgroundColor: slide.frame,
                        zIndex: STACK_SLIDES.length - idx,
                        opacity,
                        pointerEvents: rel === 0 ? 'auto' : 'none',
                        transform: `translate3d(0, ${translateY}px, ${translateZ}px)`,
                        transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease',
                      }}
                      className="absolute inset-0 p-3.5 text-left shadow-2xl cursor-pointer overflow-hidden"
                    >
                      <div className="relative w-full h-full overflow-hidden">
                        <SlideVisualArt type={slide.previewType} />
                        <div
                          className="absolute inset-0 pointer-events-none"
                          style={{ background: 'linear-gradient(rgba(0,0,0,0) 48%, rgba(20,17,16,0.72))' }}
                        />
                        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                          <div>
                            <div className="font-mono-code text-[11px] text-[#ffd46e] mb-1">{slide.badge}</div>
                            <div className="font-k-card text-5xl text-[#faf3e4] drop-shadow">
                              {slide.title}
                            </div>
                          </div>
                          <span className="px-3 py-1.5 bg-[#faf3e4] text-[#141110] font-k-display text-sm shrink-0">
                            Open →
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Mobile Stacked Card List */}
              <div className="lg:hidden w-full space-y-5">
                {STACK_SLIDES.map((slide) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => inspectRepository(repoInput, slide.id)}
                    style={{ backgroundColor: slide.frame }}
                    className="w-full p-3 text-left shadow-lg block"
                  >
                    <div className="relative aspect-[1.6] overflow-hidden">
                      <SlideVisualArt type={slide.previewType} />
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(rgba(0,0,0,0) 48%, rgba(20,17,16,0.72))' }}
                      />
                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="font-mono-code text-[10px] text-[#ffd46e]">{slide.badge}</div>
                        <div className="font-k-card text-3xl text-[#faf3e4]">{slide.title}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Rotating Circular Tomato Badge (Desktop Bottom-Right) */}
              <div
                className="hidden lg:block absolute right-0 bottom-2 w-32 h-32 z-10 pointer-events-none"
                style={{
                  transform: `rotate(${activeStackIndex * 45}deg)`,
                  transition: 'transform 0.55s ease-out',
                }}
              >
                <svg viewBox="0 0 200 200" className="w-full h-full k-badge-spin">
                  <circle cx="100" cy="100" r="96" fill="#ef4a23" />
                  <defs>
                    <path id="badgeCirclePath" d="M 100, 100 m -70, 0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0" />
                  </defs>
                  <text fill="#faf3e4" fontSize="21" className="font-k-card">
                    <textPath href="#badgeCirclePath" textLength="430" lengthAdjust="spacing">
                      SCROLL · INSPECT · TRACE · REPEAT ·
                    </textPath>
                  </text>
                  <circle cx="100" cy="100" r="16" fill="none" stroke="#faf3e4" strokeWidth="5" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <line
                      key={deg}
                      x1="100"
                      y1="72"
                      x2="100"
                      y2="62"
                      stroke="#faf3e4"
                      strokeWidth="5"
                      strokeLinecap="round"
                      transform={`rotate(${deg} 100 100)`}
                    />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            SECTION 3: "INSIDE THE ENGINE" — STICKY CENTER + DARK THEME PARALLAX
            ==================================================================== */}
        <section
          id="engine"
          ref={engineSectionRef}
          className="relative min-h-[220vh] lg:h-[290vh] overflow-x-clip"
        >
          {/* Sticky Centered Title Layer (z-1, behind rising cards) */}
          <div className="sticky top-0 h-screen flex items-center justify-center z-[1] px-6">
            <div className="relative text-center max-w-2xl flex flex-col items-center gap-5">
              {/* Tilted Oval Yellowtail Stamp Sticker */}
              <div className="absolute -left-4 sm:-left-12 -top-20 sm:-top-24 w-32 sm:w-40 -rotate-12 pointer-events-none">
                <svg viewBox="0 0 240 140" className="w-full h-auto drop-shadow-lg">
                  <ellipse cx="120" cy="70" rx="108" ry="58" fill="#faf3e4" stroke="#ef4a23" strokeWidth="10" />
                  <text
                    x="120"
                    y="86"
                    textAnchor="middle"
                    fill="#ef4a23"
                    fontSize="48"
                    transform="rotate(-7 120 70)"
                    className="font-k-script"
                  >
                    RepoMind
                  </text>
                </svg>
              </div>

              <div className="font-k-eyebrow text-2xl sm:text-3xl">
                How RepoMind reads your repository
              </div>

              <h2 className="text-[4rem] sm:text-[5.5rem] lg:text-[6.8rem] leading-[0.82]">
                <VariableHeadline
                  reducedMotion={reducedMotion}
                  segments={[
                    { text: 'INSIDE ', serif: true },
                    { text: 'THE ' },
                    { text: 'ENGINE', serif: true },
                  ]}
                />
              </h2>

              <p className="font-k-editorial text-lg sm:text-xl max-w-md opacity-80">
                Twelve signals from one GitHub URL. RepoMind parses commits, maps imports, and answers with exact file citations.
              </p>

              <button
                type="button"
                onClick={() => inspectRepository(repoInput, 'overview')}
                className="mt-2 px-7 py-3.5 bg-[#ef4a23] hover:bg-[#ffd46e] hover:text-[#141110] text-[#faf3e4] font-k-display text-xl transition-colors cursor-pointer"
              >
                Open Full Workspace →
              </button>
            </div>
          </div>

          {/* Rising Parallax Card Layer (z-2, passes over sticky title edges) */}
          <div className="hidden md:block absolute inset-0 z-[2] pointer-events-none">
            {ENGINE_CARDS.map((card, idx) => {
              const parallaxY = reducedMotion
                ? 0
                : (0.5 - engineScrollProgress) * 520 * card.speed;
              const flick = flickOffsets[idx] || { x: 0, y: 0, r: 0 };

              return (
                <div
                  key={idx}
                  onMouseEnter={() => handleEngineCardEnter(idx)}
                  style={{
                    position: 'absolute',
                    top: card.top,
                    [card.side]: card.offset,
                    width: card.w,
                    transform: `translate3d(${flick.x}px, ${parallaxY + flick.y}px, 0) rotate(${card.rot + flick.r}deg)`,
                    transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="pointer-events-auto cursor-pointer"
                >
                  <div
                    className="aspect-[4/5] p-4 flex flex-col justify-between shadow-2xl border border-[#141110]/20 relative"
                    style={{ backgroundColor: card.bg }}
                  >
                    <div className="font-mono-code text-[10px] uppercase tracking-wider text-[#141110]/70">
                      0{((idx % 9) + 1)} · SIGNAL
                    </div>

                    <div className="font-k-editorial text-base text-[#141110] font-medium leading-snug">
                      {card.sub}
                    </div>

                    {card.kind === 'sticker' ? (
                      <div
                        className="font-k-sticker text-3xl text-center leading-none -mb-7 select-none"
                        style={{ transform: `rotate(${card.rotLbl}deg)` }}
                      >
                        {card.label}
                      </div>
                    ) : (
                      <div className="inline-block self-start bg-[#faf3e4] text-[#141110] font-k-display text-sm px-2.5 py-1">
                        {card.label}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Responsive Grid of Engine Signals */}
          <div className="md:hidden relative z-[2] px-5 pb-16 grid grid-cols-2 gap-4">
            {ENGINE_CARDS.slice(0, 6).map((card, idx) => (
              <div
                key={idx}
                className="aspect-[4/5] p-3.5 flex flex-col justify-between shadow-xl"
                style={{ backgroundColor: card.bg, transform: `rotate(${card.rot * 0.5}deg)` }}
              >
                <div className="font-mono-code text-[10px] text-[#141110]/70">SIGNAL 0{idx + 1}</div>
                <div className="font-k-editorial text-sm text-[#141110]">{card.sub}</div>
                <div className="font-k-display text-lg text-[#141110]">{card.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Minimal Footer */}
        <footer className="py-10 px-6 sm:px-10 border-t border-current/15 flex flex-wrap items-center justify-between gap-4 text-xs font-mono-code opacity-80">
          <div className="flex items-center gap-3">
            <span className="font-k-script text-2xl text-[#ef4a23]">RepoMind</span>
            <span>GitHub Repository Intelligence Platform</span>
          </div>
          <div>Public repositories up to 50 MB · 10 branches · 100 commits per branch</div>
        </footer>
      </div>
    );
  }

  /* ==========================================================================
     RENDER: EXPERIENCE TWO — 8-VIEW KOLIBRIE EDITORIAL WORKSPACE
     ========================================================================== */
  return (
    <div className={`min-h-screen bg-[#faf3e4] text-[#141110] flex ${reducedMotion ? 'reduced-motion' : ''}`}>
      <style>{GLOBAL_STYLES}</style>

      {/* Mobile Drawer Backdrop */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#141110]/45 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        />
      )}

      {/* Collapsible Warm Editorial Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#141110] text-[#faf3e4] flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'w-[74px]' : 'w-64'
        } ${mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#faf3e4]/12">
          <button
            type="button"
            onClick={() => {
              setIsInspecting(false);
              setExperience('landing');
            }}
            className="flex items-center gap-2 min-w-0 cursor-pointer"
            title="Back to Landing Page"
          >
            <span className="font-k-script text-3xl text-[#ef4a23] leading-none -rotate-6">
              {sidebarCollapsed ? 'R' : 'RepoMind'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:flex p-1.5 rounded-lg text-[#faf3e4]/70 hover:text-[#ffd46e] hover:bg-[#faf3e4]/10"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#faf3e4]/70"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIsInspecting(false);
                  setActiveView(item.id);
                  setMobileDrawerOpen(false);
                }}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#ef4a23] text-[#faf3e4] font-semibold'
                    : 'text-[#faf3e4]/70 hover:text-[#faf3e4] hover:bg-[#faf3e4]/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-[#faf3e4]/12">
            <div className="p-3 rounded-xl bg-[#1e1a18] border border-[#faf3e4]/12 text-xs">
              <div className="font-mono-code font-semibold text-[#ffd46e] truncate">{repo.name}</div>
              <div className="text-[#faf3e4]/65 text-[11px] truncate">{repo.owner} · {repo.defaultBranch}</div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-[#faf3e4]/92 backdrop-blur-md border-b border-[#141110]/12 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#ffffff] border border-[#141110]/15 text-[#141110]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono-code text-sm font-semibold text-[#141110] truncate">{repo.fullName}</span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ffd46e] text-[#141110] font-mono-code text-[11px] font-semibold">
                <GitBranch className="w-3 h-3" /> {repo.defaultBranch}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCommandOpen(true);
                setCommandQuery('');
                setCommandIndex(0);
              }}
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#ffffff] hover:bg-[#ffd46e]/40 border border-[#141110]/15 text-xs text-[#141110]/75 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#ef4a23]" />
              <span>Quick Jump...</span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#faf3e4] border border-[#141110]/15 font-mono-code text-[10px] text-[#141110]">
                ⌘K
              </kbd>
            </button>

            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono-code border ${
                repo.isSample
                  ? 'bg-[#ffd46e]/45 border-[#141110]/20 text-[#141110]'
                  : 'bg-[#b9c48a]/50 border-[#141110]/20 text-[#141110]'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${repo.isSample ? 'bg-[#ef4a23]' : 'bg-[#15803d]'}`} />
              {repo.isSample ? 'Sample Data' : 'Live Backend'}
            </span>

            <button
              type="button"
              onClick={() => setSwitchModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#ef4a23] hover:bg-[#141110] text-[#faf3e4] text-xs font-semibold transition-colors cursor-pointer"
            >
              Switch Repo
            </button>
          </div>
        </header>

        {/* Active View Canvas */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {isInspecting ? (
            <InspectionWorkspace
              repoUrl={repoInput}
              isLiveMode={backendConfig.useLive}
              stageStatuses={stageStatuses}
              activityRows={activityRows}
              discoveredSummary={discoveredSummary}
              inspectionError={inspectionError}
              onRetry={() => inspectRepository(repoInput)}
              onCancelToLanding={() => {
                setIsInspecting(false);
                setExperience('landing');
              }}
              onEnterNow={() => {
                setIsInspecting(false);
                setActiveView('overview');
              }}
            />
          ) : (
            <>
              {/* ============================================================
                  VIEW 1: REPOSITORY OVERVIEW
                  ============================================================ */}
              {activeView === 'overview' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl k-card">
                    <div>
                      <div className="text-xs font-mono-code text-[#ef4a23] uppercase">Repository Summary</div>
                      <h1 className="font-k-display text-3xl sm:text-4xl text-[#141110] mt-1">{repo.fullName}</h1>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono-code text-[#141110]/70">
                      <span>Language: <strong className="text-[#141110]">{repo.primaryLanguage}</strong></span>
                      <span>Analyzed: <strong className="text-[#141110]">{repo.lastAnalyzed}</strong></span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[
                      { label: 'Total Commits', value: repo.commits.length, icon: GitCommit, bg: '#ef4a23', fg: '#faf3e4' },
                      { label: 'Branches', value: repo.branches.length, icon: GitBranch, bg: '#8fc6e8', fg: '#141110' },
                      { label: 'Contributors', value: repo.contributors.length, icon: Users, bg: '#b9c48a', fg: '#141110' },
                      { label: 'Files Analyzed', value: repo.filesAnalyzed, icon: FileCode, bg: '#ffd46e', fg: '#141110' },
                      { label: 'Modules', value: repo.modules.length, icon: Layers, bg: '#f6a9c2', fg: '#141110' },
                      { label: 'Repo Size', value: repo.sizeMB, icon: HardDrive, bg: '#141110', fg: '#ffd46e' },
                    ].map((kpi, i) => {
                      const Icon = kpi.icon;
                      return (
                        <div key={i} className="p-4 rounded-2xl k-card">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-[#141110]/70">{kpi.label}</span>
                            <span
                              className="w-7 h-7 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: kpi.bg, color: kpi.fg }}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <div className="font-k-card text-3xl text-[#141110]">
                            <AnimatedCounter value={kpi.value} reducedMotion={reducedMotion} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6 p-5 rounded-2xl k-card">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="font-k-display text-xl text-[#141110]">Recent Activity</h2>
                        <button
                          type="button"
                          onClick={() => setActiveView('commits')}
                          className="text-xs font-semibold text-[#ef4a23] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          Open Commit Explorer <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="space-y-2.5">
                        {repo.commits.slice(0, 5).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setSelectedCommitId(c.id);
                              setRangeMode(false);
                              setActiveView('commits');
                            }}
                            className="w-full text-left p-3 rounded-xl bg-[#faf3e4] hover:bg-[#ffd46e]/45 border border-[#141110]/10 transition-colors flex items-start justify-between gap-3 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[#141110] truncate">{c.message}</div>
                              <div className="text-[11px] font-mono-code text-[#141110]/65 mt-0.5">
                                {c.shortHash} · {c.author} · {c.date}
                              </div>
                            </div>
                            <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-[#ffffff] border border-[#141110]/15 text-[#ef4a23] shrink-0">
                              {c.branch}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-6 p-5 rounded-2xl k-card flex flex-col">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="font-k-display text-xl text-[#141110]">Layered Module Architecture</h2>
                        <button
                          type="button"
                          onClick={() => setActiveView('dependencies')}
                          className="text-xs font-semibold text-[#ef4a23] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          Full Dependency Map <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <LayeredArchitecturePreview
                        repoData={repo}
                        onSelectModule={(modId) => {
                          setSelectedModuleId(modId);
                          setActiveView('dependencies');
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-5 p-5 rounded-2xl k-card">
                      <h2 className="font-k-display text-xl text-[#141110] mb-4">Contribution Overview</h2>
                      <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={repo.contributors} margin={{ top: 6, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,17,16,0.1)" />
                            <XAxis dataKey="name" tick={{ fill: '#141110', fontSize: 11 }} />
                            <YAxis tick={{ fill: '#141110', fontSize: 11 }} />
                            <RechartsTooltip
                              contentStyle={{
                                backgroundColor: '#ffffff',
                                border: '1px solid rgba(20,17,16,0.2)',
                                borderRadius: '10px',
                                fontSize: '12px',
                              }}
                            />
                            <Bar dataKey="commits" radius={[8, 8, 0, 0]}>
                              {repo.contributors.map((_, idx) => (
                                <Cell key={idx} fill={['#ef4a23', '#8fc6e8', '#b9c48a'][idx % 3]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="lg:col-span-7 p-5 rounded-2xl k-card">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="font-k-display text-xl text-[#141110] flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#ef4a23]" /> Repository Insights
                        </h2>
                        <span className="text-[11px] font-mono-code text-[#141110]/60">Click a finding to expand</span>
                      </div>
                      <div className="space-y-2.5 mb-4">
                        {repo.insights.map((ins, i) => {
                          const isExpanded = expandedInsightIdx === i;
                          return (
                            <div
                              key={i}
                              className="rounded-xl bg-[#faf3e4] border border-[#141110]/12 overflow-hidden"
                            >
                              <button
                                type="button"
                                onClick={() => setExpandedInsightIdx(isExpanded ? null : i)}
                                className="w-full p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className={`text-[10px] font-mono-code px-2 py-0.5 rounded-md font-semibold shrink-0 ${
                                      ins.severity === 'medium'
                                        ? 'bg-[#ffd46e] text-[#141110]'
                                        : ins.severity === 'low'
                                        ? 'bg-[#b9c48a] text-[#141110]'
                                        : 'bg-[#8fc6e8] text-[#141110]'
                                    }`}
                                  >
                                    {ins.category || 'Insight'}
                                  </span>
                                  <span className="text-sm font-semibold text-[#141110] truncate">{ins.title}</span>
                                </div>
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4 text-[#141110]/65 shrink-0" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-[#141110]/65 shrink-0" />
                                )}
                              </button>
                              {isExpanded && (
                                <div className="px-3.5 pb-3.5 pt-2 text-xs text-[#141110]/75 leading-relaxed border-t border-[#141110]/10 flex flex-wrap items-center justify-between gap-2">
                                  <span>{ins.detail}</span>
                                  <span className="font-mono-code text-[10px] px-2 py-0.5 rounded bg-[#ffffff] border border-[#141110]/15 text-[#ef4a23]">
                                    ref: {ins.ref}
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveView('onboarding')}
                          className="px-3.5 py-2 rounded-lg bg-[#ef4a23] hover:bg-[#141110] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Start Smart Onboarding →
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveView('commits')}
                          className="px-3.5 py-2 rounded-lg bg-[#faf3e4] hover:bg-[#ffd46e] border border-[#141110]/20 text-xs font-semibold text-[#141110] transition-colors cursor-pointer"
                        >
                          Explore Commit Graph
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveView('ai')}
                          className="px-3.5 py-2 rounded-lg bg-[#faf3e4] hover:bg-[#8fc6e8] border border-[#141110]/20 text-xs font-semibold text-[#141110] transition-colors cursor-pointer"
                        >
                          Ask RepoMind AI
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================
                  VIEW 2: COMMIT EXPLORER — INTERACTIVE GIT DAG
                  ============================================================ */}
              {activeView === 'commits' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5 p-3.5 rounded-2xl k-card">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#faf3e4] border border-[#141110]/15">
                      <Search className="w-4 h-4 text-[#ef4a23]" />
                      <input
                        type="text"
                        value={commitSearch}
                        onChange={(e) => setCommitSearch(e.target.value)}
                        placeholder="Search hash, message, author, or file..."
                        className="w-full bg-transparent text-xs font-mono-code outline-none text-[#141110]"
                      />
                    </div>

                    <select
                      value={branchFilter}
                      onChange={(e) => setBranchFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#faf3e4] border border-[#141110]/15 text-xs font-mono-code text-[#141110]"
                    >
                      <option value="ALL">All Branches ({repo.branches.length})</option>
                      {repo.branches.map((b) => (
                        <option key={b.name} value={b.name}>
                          {b.name} {b.merged ? '' : '(unmerged)'}
                        </option>
                      ))}
                    </select>

                    <select
                      value={authorFilter}
                      onChange={(e) => setAuthorFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#faf3e4] border border-[#141110]/15 text-xs font-mono-code text-[#141110]"
                    >
                      <option value="ALL">All Authors</option>
                      {uniqueAuthors.map((a) => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>

                    <select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#faf3e4] border border-[#141110]/15 text-xs font-mono-code text-[#141110]"
                    >
                      <option value="ALL">All Dates</option>
                      {uniqueDates.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        setRangeMode((v) => !v);
                        setRangeStartId(null);
                        setRangeEndId(null);
                        if (!rangeMode) notify('Range Mode: select two commits to summarize');
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        rangeMode
                          ? 'bg-[#141110] text-[#ffd46e] border-[#141110]'
                          : 'bg-[#faf3e4] text-[#141110] border-[#141110]/20 hover:bg-[#ffd46e]'
                      }`}
                    >
                      {rangeMode ? 'Range Mode: ON' : 'Compare Range'}
                    </button>

                    <div className="flex items-center gap-1 ml-auto">
                      <button
                        type="button"
                        onClick={() => setDagZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}
                        className="p-2 rounded-lg bg-[#faf3e4] border border-[#141110]/15 text-[#141110]"
                        aria-label="Zoom out"
                      >
                        <ZoomOut className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDagZoom(1)}
                        className="px-2 py-1.5 rounded-lg bg-[#faf3e4] border border-[#141110]/15 text-[11px] font-mono-code text-[#141110]"
                      >
                        {Math.round(dagZoom * 100)}%
                      </button>
                      <button
                        type="button"
                        onClick={() => setDagZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))}
                        className="p-2 rounded-lg bg-[#faf3e4] border border-[#141110]/15 text-[#141110]"
                        aria-label="Zoom in"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-7 rounded-2xl k-card overflow-hidden">
                      <div className="px-4 py-3 border-b border-[#141110]/12 flex items-center justify-between text-xs text-[#141110]/65">
                        <span className="font-mono-code">{filteredCommits.length} of {repo.commits.length} commits</span>
                        <span>Merge commits link to each parent</span>
                      </div>
                      <div className="overflow-auto max-h-[640px] p-2">
                        {(() => {
                          const rowH = 58;
                          const topPad = 20;
                          const laneStart = 32;
                          const laneGap = 24;
                          const h = Math.max(240, filteredCommits.length * rowH + topPad * 2);
                          const pos = {};
                          filteredCommits.forEach((c, i) => {
                            pos[c.id] = { x: laneStart + c.lane * laneGap, y: topPad + i * rowH + rowH / 2 };
                          });
                          const rangeIds = new Set(rangeCommits.map((c) => c.id));
                          return (
                            <svg
                              viewBox={`0 0 650 ${h}`}
                              style={{ width: `${Math.round(100 * dagZoom)}%`, minWidth: 560, height: h * dagZoom }}
                              className="block"
                            >
                              {filteredCommits.map((c, i) => {
                                const p = pos[c.id];
                                const col = BRANCH_COLORS[c.branch] || '#ef4a23';
                                const isSel = !rangeMode && selectedCommit?.id === c.id;
                                const inRange = rangeIds.has(c.id) || rangeStartId === c.id;
                                const tip = repo.branches.find((b) => b.tip === c.id);
                                return (
                                  <g key={c.id}>
                                    <rect
                                      x="4"
                                      y={topPad + i * rowH + 2}
                                      width="642"
                                      height={rowH - 4}
                                      rx="10"
                                      fill={isSel ? '#ffd46e66' : inRange ? '#8fc6e855' : 'transparent'}
                                      className="cursor-pointer transition-colors"
                                      onClick={() => {
                                        if (rangeMode) {
                                          if (!rangeStartId || (rangeStartId && rangeEndId)) {
                                            setRangeStartId(c.id);
                                            setRangeEndId(null);
                                          } else {
                                            setRangeEndId(c.id);
                                          }
                                        } else {
                                          setSelectedCommitId(c.id);
                                        }
                                      }}
                                    />
                                    {c.parents.map((pid, idx) => {
                                      const t = pos[pid];
                                      if (!t) return null;
                                      const eCol = idx === 1 ? BRANCH_COLORS[c.mergedBranch] || '#3b82f6' : col;
                                      const midY = (p.y + t.y) / 2;
                                      return (
                                        <path
                                          key={`${c.id}-${pid}`}
                                          d={`M ${p.x} ${p.y} C ${p.x} ${midY}, ${t.x} ${midY}, ${t.x} ${t.y}`}
                                          fill="none"
                                          stroke={eCol}
                                          strokeWidth={idx === 1 ? 2.1 : 2.6}
                                          strokeDasharray={idx === 1 ? '5 3' : undefined}
                                          pointerEvents="none"
                                        />
                                      );
                                    })}
                                    <g transform={`translate(${p.x}, ${p.y})`} pointerEvents="none">
                                      {c.isMerge ? (
                                        <>
                                          <circle r={isSel ? 9.5 : 8} fill="#ffffff" stroke="#141110" strokeWidth="2.4" />
                                          <circle r="3.8" fill={col} />
                                        </>
                                      ) : (
                                        <circle r={isSel ? 7.5 : 6} fill={col} stroke="#141110" strokeWidth="1.8" />
                                      )}
                                    </g>
                                    <text
                                      x="162"
                                      y={p.y - 4}
                                      fill="#141110"
                                      fontSize="12"
                                      fontWeight={isSel ? '700' : '600'}
                                      pointerEvents="none"
                                    >
                                      {c.message.length > 48 ? c.message.slice(0, 48) + '…' : c.message}
                                    </text>
                                    <text
                                      x="162"
                                      y={p.y + 13}
                                      fill="rgba(20,17,16,0.6)"
                                      fontSize="10"
                                      className="font-mono-code"
                                      pointerEvents="none"
                                    >
                                      {c.shortHash} · {c.author} · {c.date}
                                    </text>
                                    {tip && (
                                      <g pointerEvents="none">
                                        <rect x="516" y={p.y - 10} width="122" height="20" rx="10" fill={col} />
                                        <text
                                          x="577"
                                          y={p.y + 3}
                                          textAnchor="middle"
                                          fill="#ffffff"
                                          fontSize="9"
                                          fontWeight="600"
                                          className="font-mono-code"
                                        >
                                          {tip.name.slice(0, 17)}
                                        </text>
                                      </g>
                                    )}
                                  </g>
                                );
                              })}
                            </svg>
                          );
                        })()}
                      </div>
                    </div>

                    <aside className="lg:col-span-5 p-5 rounded-2xl k-card">
                      {rangeMode && rangeCommits.length > 0 ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="px-2.5 py-1 rounded-full bg-[#8fc6e8] text-[#141110] font-mono-code text-xs font-semibold">
                              Range Summary ({rangeCommits.length} commits)
                            </span>
                            <span className="font-mono-code text-xs text-[#141110]/65">
                              {rangeCommits[rangeCommits.length - 1].shortHash} .. {rangeCommits[0].shortHash}
                            </span>
                          </div>
                          <div className="space-y-2.5">
                            {rangeCommits.map((rc) => (
                              <div key={rc.id} className="p-3 rounded-xl bg-[#faf3e4] border border-[#141110]/12 text-xs">
                                <div className="font-mono-code font-semibold text-[#ef4a23]">{rc.shortHash} · {rc.author}</div>
                                <div className="text-[#141110] mt-1">{rc.explanation.whatChanged}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : selectedCommit ? (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyHash(selectedCommit.fullHash)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#141110] text-[#ffd46e] font-mono-code text-xs font-semibold cursor-pointer"
                            >
                              {selectedCommit.shortHash}
                              {copiedHash ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            </button>
                            <span className="px-2.5 py-1 rounded-full bg-[#faf3e4] border border-[#141110]/15 font-mono-code text-[11px] text-[#141110]">
                              {selectedCommit.branch}
                            </span>
                            {selectedCommit.isMerge && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f6a9c2] text-[#141110] font-mono-code text-[11px] font-semibold">
                                <GitMerge className="w-3 h-3" /> Merge Commit
                              </span>
                            )}
                          </div>

                          <div>
                            <h3 className="font-semibold text-lg text-[#141110] leading-snug">
                              {selectedCommit.message}
                            </h3>
                            <p className="text-xs font-mono-code text-[#141110]/65 mt-1">
                              {selectedCommit.author} · {selectedCommit.date} {selectedCommit.time} ·{' '}
                              <span className="text-[#15803d]">+{selectedCommit.additions}</span>{' '}
                              <span className="text-[#ef4a23]">-{selectedCommit.deletions}</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono-code text-[#141110]/60">Parents:</span>
                            {selectedCommit.parents.length === 0 ? (
                              <span className="text-[11px] font-mono-code text-[#141110]/60">Root commit</span>
                            ) : (
                              selectedCommit.parents.map((pid, idx) => {
                                const p = repo.commits.find((x) => x.id === pid);
                                return p ? (
                                  <button
                                    key={pid}
                                    type="button"
                                    onClick={() => setSelectedCommitId(p.id)}
                                    className="px-2 py-0.5 rounded-md bg-[#faf3e4] hover:bg-[#8fc6e8] border border-[#141110]/20 font-mono-code text-[11px] text-[#141110] cursor-pointer"
                                  >
                                    P{idx + 1}: {p.shortHash}
                                  </button>
                                ) : null;
                              })
                            )}
                          </div>

                          <div className="p-4 rounded-xl bg-[#faf3e4] border-l-4 border-[#ef4a23] space-y-2.5 text-xs">
                            <div className="flex items-center gap-1.5 font-semibold text-[#ef4a23]">
                              <Sparkles className="w-3.5 h-3.5" /> Grounded Change Summary
                            </div>
                            <div>
                              <span className="font-semibold text-[#141110]">What changed: </span>
                              <span className="text-[#141110]/75">{selectedCommit.explanation.whatChanged}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[#141110]">Technical impact: </span>
                              <span className="text-[#141110]/75">{selectedCommit.explanation.technicalImpact}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-[#141110]">Stated rationale: </span>
                              <span className="text-[#141110]/75">
                                {selectedCommit.explanation.whyStated ||
                                  'The commit message states no rationale. Only observable code changes appear above.'}
                              </span>
                            </div>
                            {selectedCommit.explanation.truncatedNote && (
                              <div className="p-2.5 rounded-lg bg-[#ffd46e]/50 border border-[#141110]/20 text-[#141110] font-mono-code text-[11px]">
                                ⚠ {selectedCommit.explanation.truncatedNote}
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="text-xs font-mono-code text-[#141110]/60 mb-2">
                              CHANGED FILES ({selectedCommit.files.length})
                            </div>
                            <div className="space-y-2">
                              {selectedCommit.files.map((f) => {
                                const key = `${selectedCommit.id}:${f.path}`;
                                const isOpen = !!expandedDiffs[key];
                                return (
                                  <div key={key} className="rounded-xl border border-[#141110]/15 overflow-hidden">
                                    <button
                                      type="button"
                                      onClick={() => setExpandedDiffs((prev) => ({ ...prev, [key]: !prev[key] }))}
                                      className="w-full px-3 py-2.5 bg-[#faf3e4] hover:bg-[#ffd46e]/40 flex items-center justify-between text-xs font-mono-code cursor-pointer"
                                    >
                                      <span className="truncate text-[#141110]">{f.path}</span>
                                      <span className="flex items-center gap-2 shrink-0">
                                        <span className="text-[#15803d]">+{f.add}</span>
                                        <span className="text-[#ef4a23]">-{f.del}</span>
                                        {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                      </span>
                                    </button>
                                    {isOpen && (
                                      <pre className="p-3 bg-[#141110] text-[#faf3e4] font-mono-code text-[11px] overflow-x-auto leading-relaxed">
                                        {f.diff.split('\n').map((line, li) => (
                                          <div
                                            key={li}
                                            className={
                                              line.startsWith('+')
                                                ? 'bg-[#b9c48a]/25 text-[#d9f99d] px-1'
                                                : line.startsWith('-')
                                                ? 'bg-[#ef4a23]/25 text-[#fecaca] px-1'
                                                : 'px-1'
                                            }
                                          >
                                            {line}
                                          </div>
                                        ))}
                                      </pre>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </aside>
                  </div>
                </div>
              )}

              {/* ============================================================
                  VIEW 3: DEPENDENCY MAP
                  ============================================================ */}
              {activeView === 'dependencies' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl k-card">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#faf3e4] border border-[#141110]/15 min-w-[220px]">
                      <Search className="w-4 h-4 text-[#ef4a23]" />
                      <input
                        type="text"
                        value={depSearch}
                        onChange={(e) => setDepSearch(e.target.value)}
                        placeholder="Filter modules..."
                        className="bg-transparent text-xs font-mono-code outline-none text-[#141110] w-full"
                      />
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono-code">
                      <span className="inline-flex items-center gap-1.5 text-[#0284c7]">■ Incoming</span>
                      <span className="inline-flex items-center gap-1.5 text-[#ef4a23]">■ Outgoing</span>
                      <button
                        type="button"
                        onClick={() => setDepLayout((l) => (l === 'layered' ? 'compact' : 'layered'))}
                        className="px-3 py-1.5 rounded-lg bg-[#faf3e4] border border-[#141110]/15 text-[#141110] cursor-pointer"
                      >
                        Layout: {depLayout === 'layered' ? 'Layered' : 'Compact Grid'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDepZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}
                        className="p-1.5 rounded-lg bg-[#faf3e4] border border-[#141110]/15"
                        aria-label="Zoom out"
                      >
                        <ZoomOut className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDepZoom(1)}
                        className="p-1.5 rounded-lg bg-[#faf3e4] border border-[#141110]/15"
                        aria-label="Fit to screen"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDepZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(1)))}
                        className="p-1.5 rounded-lg bg-[#faf3e4] border border-[#141110]/15"
                        aria-label="Zoom in"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-8 rounded-2xl k-card overflow-hidden p-3">
                      {(() => {
                        const mods = repo.modules.filter((m) =>
                          m.name.toLowerCase().includes(depSearch.trim().toLowerCase())
                        );
                        const focusId = hoveredModuleId || selectedModule?.id;
                        const coords = {};
                        mods.forEach((m, i) => {
                          if (depLayout === 'compact') {
                            const col = i % 3;
                            const row = Math.floor(i / 3);
                            coords[m.id] = { x: 155 + col * 235, y: 125 + row * 175 };
                          } else {
                            coords[m.id] = { x: m.x, y: m.y };
                          }
                        });
                        return (
                          <div className="overflow-auto">
                            <svg
                              viewBox="0 0 780 430"
                              style={{ width: `${Math.round(100 * depZoom)}%`, minWidth: 620, height: 430 * depZoom }}
                              className="block"
                            >
                              <defs>
                                <marker id="depArrowOut" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                                  <path d="M0 1 L10 5 L0 9 z" fill="#ef4a23" />
                                </marker>
                                <marker id="depArrowIn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                                  <path d="M0 1 L10 5 L0 9 z" fill="#0284c7" />
                                </marker>
                                <marker id="depArrowMuted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                                  <path d="M0 1 L10 5 L0 9 z" fill="rgba(20,17,16,0.3)" />
                                </marker>
                              </defs>

                              {mods.map((src) =>
                                src.dependsOn.map((tid) => {
                                  const p1 = coords[src.id];
                                  const p2 = coords[tid];
                                  if (!p1 || !p2) return null;
                                  const isOut = focusId === src.id;
                                  const isIn = focusId === tid;
                                  const dim = focusId && !isOut && !isIn;
                                  const stroke = isOut ? '#ef4a23' : isIn ? '#0284c7' : 'rgba(20,17,16,0.28)';
                                  const marker = isOut ? 'url(#depArrowOut)' : isIn ? 'url(#depArrowIn)' : 'url(#depArrowMuted)';
                                  const mx = (p1.x + p2.x) / 2;
                                  const my = (p1.y + p2.y) / 2 - 26;
                                  return (
                                    <path
                                      key={`${src.id}->${tid}`}
                                      d={`M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`}
                                      fill="none"
                                      stroke={stroke}
                                      strokeWidth={isOut || isIn ? 2.5 : 1.4}
                                      opacity={dim ? 0.18 : 1}
                                      markerEnd={marker}
                                    />
                                  );
                                })
                              )}

                              {mods.map((m) => {
                                const p = coords[m.id];
                                const isSel = selectedModule?.id === m.id;
                                const isOut = focusId && repo.modules.find((x) => x.id === focusId)?.dependsOn.includes(m.id);
                                const isIn = focusId && m.dependsOn.includes(focusId);
                                const dim = focusId && focusId !== m.id && !isOut && !isIn;
                                return (
                                  <g
                                    key={m.id}
                                    transform={`translate(${p.x}, ${p.y})`}
                                    className="cursor-pointer transition-opacity"
                                    style={{ opacity: dim ? 0.28 : 1 }}
                                    onMouseEnter={() => setHoveredModuleId(m.id)}
                                    onMouseLeave={() => setHoveredModuleId(null)}
                                    onClick={() => setSelectedModuleId(m.id)}
                                  >
                                    <rect
                                      x="-84"
                                      y="-26"
                                      width="168"
                                      height="52"
                                      rx="14"
                                      fill={isSel ? '#141110' : isIn ? '#8fc6e8' : isOut ? '#ffd46e' : '#faf3e4'}
                                      stroke="#141110"
                                      strokeWidth={isSel ? 2.4 : 1.4}
                                    />
                                    <text
                                      y="-2"
                                      textAnchor="middle"
                                      fill={isSel ? '#faf3e4' : '#141110'}
                                      fontSize="11"
                                      fontWeight="600"
                                      className="font-mono-code"
                                    >
                                      {m.name}
                                    </text>
                                    <text
                                      y="14"
                                      textAnchor="middle"
                                      fill={isSel ? '#ffd46e' : 'rgba(20,17,16,0.65)'}
                                      fontSize="9.5"
                                      className="font-mono-code"
                                    >
                                      {m.files.length} files · {m.dependsOn.length} deps
                                    </text>
                                  </g>
                                );
                              })}
                            </svg>
                          </div>
                        );
                      })()}
                    </div>

                    {selectedModule && (
                      <aside className="lg:col-span-4 p-5 rounded-2xl k-card space-y-4">
                        <div>
                          <div className="text-[11px] font-mono-code text-[#ef4a23] uppercase">Selected Module</div>
                          <h3 className="font-mono-code text-lg font-bold text-[#141110] mt-0.5">{selectedModule.name}</h3>
                        </div>
                        <p className="text-xs text-[#141110]/75 leading-relaxed">{selectedModule.responsibility}</p>

                        <div>
                          <div className="text-[11px] font-mono-code text-[#ef4a23] mb-1.5">
                            OUTGOING DEPENDENCIES ({selectedModule.dependsOn.length})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedModule.dependsOn.length === 0 ? (
                              <span className="text-xs text-[#141110]/60">None (zero-dependency root)</span>
                            ) : (
                              selectedModule.dependsOn.map((d) => (
                                <button
                                  key={d}
                                  type="button"
                                  onClick={() => setSelectedModuleId(d)}
                                  className="px-2.5 py-1 rounded-full bg-[#ffd46e] text-[#141110] font-mono-code text-[11px] font-semibold cursor-pointer"
                                >
                                  {d}
                                </button>
                              ))
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-[11px] font-mono-code text-[#0284c7] mb-1.5">
                            INCOMING DEPENDENTS ({repo.modules.filter((m) => m.dependsOn.includes(selectedModule.id)).length})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {repo.modules.filter((m) => m.dependsOn.includes(selectedModule.id)).length === 0 ? (
                              <span className="text-xs text-[#141110]/60">No downstream dependents</span>
                            ) : (
                              repo.modules
                                .filter((m) => m.dependsOn.includes(selectedModule.id))
                                .map((d) => (
                                  <button
                                    key={d.id}
                                    type="button"
                                    onClick={() => setSelectedModuleId(d.id)}
                                    className="px-2.5 py-1 rounded-full bg-[#8fc6e8] text-[#141110] font-mono-code text-[11px] font-semibold cursor-pointer"
                                  >
                                    {d.name}
                                  </button>
                                ))
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-[11px] font-mono-code text-[#141110]/60 mb-1.5">
                            FILES ({selectedModule.files.length})
                          </div>
                          <div className="space-y-1.5">
                            {selectedModule.files.map((f) => (
                              <div key={f} className="px-3 py-2 rounded-lg bg-[#faf3e4] border border-[#141110]/12 font-mono-code text-[11px] text-[#141110]">
                                {f}
                              </div>
                            ))}
                          </div>
                        </div>
                      </aside>
                    )}
                  </div>
                </div>
              )}

              {/* ============================================================
                  VIEW 4: AI ASSISTANT
                  ============================================================ */}
              {activeView === 'ai' && (
                <div className="grid lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-3 space-y-4">
                    <div className="p-4 rounded-2xl k-card space-y-3">
                      <button
                        type="button"
                        onClick={() => {
                          const id = `t-${Date.now()}`;
                          setChatThreads((prev) => [
                            { id, title: `Session ${prev.length + 1}`, messages: [] },
                            ...prev,
                          ]);
                          setActiveThreadId(id);
                        }}
                        className="w-full py-2 rounded-xl bg-[#ef4a23] hover:bg-[#141110] text-white text-xs font-semibold cursor-pointer"
                      >
                        + New Conversation
                      </button>
                      <div className="space-y-1">
                        {chatThreads.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveThreadId(t.id)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs truncate cursor-pointer ${
                              t.id === activeThread.id
                                ? 'bg-[#ffd46e] text-[#141110] font-semibold'
                                : 'text-[#141110]/70 hover:bg-[#faf3e4]'
                            }`}
                          >
                            {t.title}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl k-card space-y-2">
                      <div className="text-[11px] font-mono-code text-[#141110]/60 uppercase">Suggested Questions</div>
                      {[
                        "Explain this repository's architecture",
                        'Who added JWT authentication?',
                        'When was checkout added?',
                        'Why did the team choose MongoDB over PostgreSQL?',
                      ].map((sq) => (
                        <button
                          key={sq}
                          type="button"
                          onClick={() => sendChatMessage(sq)}
                          className="w-full text-left px-3 py-2 rounded-xl bg-[#faf3e4] hover:bg-[#ffd46e]/50 border border-[#141110]/12 text-xs text-[#141110] transition-colors cursor-pointer"
                        >
                          {sq}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-6 rounded-2xl k-card flex flex-col h-[600px] overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#141110]/12 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#141110] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#ef4a23]" /> RepoMind AI
                      </span>
                      <span className="font-mono-code text-[11px] text-[#141110]/60">
                        {backendConfig.useLive ? 'Live LLM Backend' : 'Local Grounded Mode'}
                      </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {activeThread.messages.map((m, idx) => (
                        <div
                          key={idx}
                          className={`max-w-[88%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                            m.role === 'user'
                              ? 'ml-auto bg-[#141110] text-[#faf3e4] rounded-br-sm'
                              : 'bg-[#faf3e4] border border-[#141110]/15 text-[#141110] rounded-bl-sm'
                          }`}
                        >
                          <div>{m.text}</div>
                          {m.evidence?.length > 0 && (
                            <div className="mt-2.5 pt-2 border-t border-[#141110]/12 flex flex-wrap gap-1.5">
                              {m.evidence.map((ev, ei) => (
                                <button
                                  key={ei}
                                  type="button"
                                  onClick={() => {
                                    if (ev.type === 'commit') {
                                      setSelectedCommitId(ev.id);
                                      setRangeMode(false);
                                      setActiveView('commits');
                                    } else {
                                      setSelectedModuleId(ev.id);
                                      setActiveView('dependencies');
                                    }
                                  }}
                                  className="px-2 py-0.5 rounded-md bg-[#ffffff] border border-[#141110]/25 text-[#ef4a23] font-mono-code text-[11px] hover:bg-[#ffd46e] hover:text-[#141110] cursor-pointer"
                                >
                                  {ev.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                      {isTyping && (
                        <div className="text-xs font-mono-code text-[#ef4a23]">Searching repository evidence...</div>
                      )}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendChatMessage(chatInput);
                      }}
                      className="p-3 border-t border-[#141110]/12 bg-[#faf3e4] flex gap-2"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Ask about commits, modules, dependencies, or history..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[#ffffff] border border-[#141110]/20 text-xs outline-none focus:border-[#141110]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-[#ef4a23] hover:bg-[#141110] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" /> Send
                      </button>
                    </form>
                  </div>

                  <div className="lg:col-span-3 p-4 rounded-2xl k-card space-y-4">
                    <div className="text-[11px] font-mono-code text-[#141110]/60 uppercase">Active Context</div>
                    <div className="p-3 rounded-xl bg-[#faf3e4] border border-[#141110]/12 text-xs">
                      <div className="text-[#141110]/60 text-[11px]">Selected Commit</div>
                      <div className="font-mono-code font-semibold text-[#141110] mt-0.5">{selectedCommit?.shortHash}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#faf3e4] border border-[#141110]/12 text-xs">
                      <div className="text-[#141110]/60 text-[11px]">Selected Module</div>
                      <div className="font-mono-code font-semibold text-[#141110] mt-0.5">{selectedModule?.name}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================
                  VIEW 5: SMART ONBOARDING
                  ============================================================ */}
              {activeView === 'onboarding' && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="p-6 rounded-2xl k-card flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono-code text-[#ef4a23] uppercase">Smart Developer Onboarding</div>
                      <h2 className="font-k-display text-3xl text-[#141110] mt-1">
                        Read the codebase in dependency order.
                      </h2>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-code text-sm font-bold text-[#141110]">
                        {Object.values(completedSteps).filter(Boolean).length} / {onboardingPath.length} completed
                      </div>
                      <div className="w-40 h-2.5 rounded-full bg-[#faf3e4] border border-[#141110]/15 mt-1.5 overflow-hidden">
                        <div
                          className="h-full bg-[#ef4a23] transition-all duration-300"
                          style={{
                            width: `${
                              (Object.values(completedSteps).filter(Boolean).length / Math.max(onboardingPath.length, 1)) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {onboardingPath.map((m, idx) => {
                      const done = !!completedSteps[m.id];
                      return (
                        <div
                          key={m.id}
                          className={`p-5 rounded-2xl k-card flex items-start gap-4 transition-opacity ${
                            done ? 'opacity-65' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setCompletedSteps((p) => ({ ...p, [m.id]: !p[m.id] }))}
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-colors cursor-pointer ${
                              done
                                ? 'bg-[#b9c48a] border-[#141110] text-[#141110]'
                                : 'bg-[#faf3e4] border-[#141110] text-[#141110]'
                            }`}
                          >
                            {done ? <Check className="w-4 h-4" /> : <span className="font-mono-code text-xs font-bold">{idx + 1}</span>}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="font-mono-code text-sm font-bold text-[#141110]">{m.name}</h3>
                              <span className="inline-flex items-center gap-1 text-[11px] font-mono-code text-[#141110]/65">
                                <Clock className="w-3 h-3" /> ~{m.estMinutes || 10} min
                              </span>
                            </div>
                            <p className="text-xs text-[#141110]/75 mt-1.5 leading-relaxed">{m.responsibility}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedModuleId(m.id);
                                  setActiveView('dependencies');
                                }}
                                className="px-3 py-1 rounded-lg bg-[#ffd46e] text-[#141110] text-xs font-semibold cursor-pointer"
                              >
                                Open in Dependency Map
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveView('ai');
                                  sendChatMessage(`Explain ${m.name} and what depends on it`);
                                }}
                                className="px-3 py-1 rounded-lg bg-[#faf3e4] border border-[#141110]/15 text-[#141110] text-xs font-semibold cursor-pointer"
                              >
                                Ask RepoMind AI
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ============================================================
                  VIEW 6: CHANGE IMPACT ANALYZER
                  ============================================================ */}
              {activeView === 'impact' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-2xl k-card flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono-code text-[#ef4a23] uppercase">Change Impact Analyzer</div>
                      <h2 className="font-k-display text-3xl text-[#141110] mt-0.5">
                        Check downstream dependencies before editing.
                      </h2>
                    </div>
                    <select
                      value={impactModuleId}
                      onChange={(e) => setImpactModuleId(e.target.value)}
                      className="px-4 py-2 rounded-xl bg-[#faf3e4] border border-[#141110]/25 text-xs font-mono-code font-semibold text-[#141110]"
                    >
                      {repo.modules.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 p-5 rounded-2xl k-card">
                      <div className="text-xs font-mono-code text-[#141110]/65 mb-3">
                        OUTWARD DEPENDENCY GRAPH FROM {impactAnalysis.target?.name}
                      </div>
                      <svg viewBox="0 0 600 320" className="w-full h-72 block">
                        {impactAnalysis.direct.map((d, i) => {
                          const y = 60 + i * 95;
                          return (
                            <g key={d.id}>
                              <path d={`M 160 160 C 230 160, 230 ${y}, 300 ${y}`} fill="none" stroke="#ef4a23" strokeWidth="2.4" />
                              <rect x="300" y={y - 20} width="145" height="40" rx="10" fill="#ffd46e" stroke="#141110" strokeWidth="1.5" />
                              <text x="372" y={y + 4} textAnchor="middle" fill="#141110" fontSize="10" fontWeight="600" className="font-mono-code">
                                {d.name}
                              </text>
                            </g>
                          );
                        })}

                        {impactAnalysis.transitive.map((t, i) => {
                          const y = 90 + i * 90;
                          return (
                            <g key={t.id}>
                              <path d={`M 445 110 C 470 110, 465 ${y}, 485 ${y}`} fill="none" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="4 3" />
                              <rect x="485" y={y - 18} width="108" height="36" rx="10" fill="#8fc6e8" stroke="#141110" strokeWidth="1.4" />
                              <text x="539" y={y + 4} textAnchor="middle" fill="#141110" fontSize="9.5" fontWeight="600" className="font-mono-code">
                                {t.name.slice(0, 14)}
                              </text>
                            </g>
                          );
                        })}

                        <rect x="20" y="136" width="140" height="48" rx="12" fill="#141110" />
                        <text x="90" y="164" textAnchor="middle" fill="#ffd46e" fontSize="10.5" fontWeight="700" className="font-mono-code">
                          {impactAnalysis.target?.name}
                        </text>
                      </svg>
                    </div>

                    <div className="lg:col-span-5 p-5 rounded-2xl k-card space-y-4">
                      <div className="p-3.5 rounded-xl bg-[#ffd46e]/40 border border-[#141110]/20">
                        <div className="text-xs font-mono-code font-bold text-[#ef4a23]">
                          DIRECT DEPENDENTS ({impactAnalysis.direct.length})
                        </div>
                        <p className="text-xs text-[#141110]/80 mt-1">
                          {impactAnalysis.direct.length
                            ? impactAnalysis.direct.map((d) => d.name).join(', ')
                            : 'No direct downstream dependents.'}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#8fc6e8]/35 border border-[#141110]/20">
                        <div className="text-xs font-mono-code font-bold text-[#141110]">
                          TRANSITIVE REACH ({impactAnalysis.transitive.length})
                        </div>
                        <p className="text-xs text-[#141110]/80 mt-1">
                          {impactAnalysis.transitive.length
                            ? impactAnalysis.transitive.map((t) => t.name).join(', ')
                            : 'No transitive downstream modules identified.'}
                        </p>
                      </div>

                      <div className="text-xs text-[#141110]/75 leading-relaxed p-3.5 rounded-xl bg-[#faf3e4] border border-[#141110]/12">
                        <strong className="text-[#141110]">Note:</strong> Dependency links show which modules import{' '}
                        <span className="font-mono-code text-[#ef4a23]">{impactAnalysis.target?.name}</span>. Review exported interfaces to confirm breaking changes.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================
                  VIEW 7: EVOLUTION ANALYTICS
                  ============================================================ */}
              {activeView === 'analytics' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-k-display text-3xl text-[#141110]">Evolution and Ownership Analytics</h2>
                    <select
                      value={analyticsContributor}
                      onChange={(e) => setAnalyticsContributor(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#ffffff] border border-[#141110]/20 text-xs font-mono-code text-[#141110]"
                    >
                      <option value="ALL">All Contributors</option>
                      {repo.contributors.map((c) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 p-5 rounded-2xl k-card">
                      <h3 className="font-k-display text-xl text-[#141110] mb-4">Commit Velocity Over Time</h3>
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={repo.activitySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                            <defs>
                              <linearGradient id="tomatoGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4a23" stopOpacity={0.35} />
                                <stop offset="95%" stopColor="#ef4a23" stopOpacity={0.02} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,17,16,0.1)" />
                            <XAxis dataKey="period" tick={{ fill: '#141110', fontSize: 11 }} />
                            <YAxis tick={{ fill: '#141110', fontSize: 11 }} />
                            <RechartsTooltip />
                            <Area type="monotone" dataKey="additions" stroke="#ef4a23" strokeWidth={2.2} fill="url(#tomatoGrad)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="lg:col-span-5 p-5 rounded-2xl k-card space-y-3">
                      <h3 className="font-k-display text-xl text-[#141110]">File Hotspots and Co-Change Coupling</h3>
                      {repo.hotspots.map((h) => (
                        <div key={h.file} className="space-y-1">
                          <div className="flex justify-between text-xs font-mono-code">
                            <span className="text-[#141110] truncate">{h.file}</span>
                            <span className="text-[#ef4a23] font-semibold">{h.changes} changes</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#faf3e4] overflow-hidden">
                            <div className="h-full bg-[#ef4a23]" style={{ width: `${Math.min(100, h.changes * 14)}%` }} />
                          </div>
                        </div>
                      ))}
                      <div className="pt-3 border-t border-[#141110]/12 space-y-2">
                        {repo.cochanges.map((cc, i) => (
                          <div key={i} className="flex items-center justify-between text-[11px] font-mono-code bg-[#faf3e4] px-3 py-2 rounded-lg">
                            <span className="truncate text-[#141110]">{cc.a} ↔ {cc.b}</span>
                            <span className="text-[#ef4a23] font-bold shrink-0 ml-2">{cc.pct}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    {repo.contributors
                      .filter((c) => analyticsContributor === 'ALL' || c.name === analyticsContributor)
                      .map((c) => (
                        <div key={c.name} className="p-5 rounded-2xl k-card space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-base text-[#141110]">{c.name}</span>
                            <span className="font-mono-code text-xs font-bold text-[#ef4a23]">{c.share}%</span>
                          </div>
                          <div className="text-xs font-mono-code text-[#141110]/65">
                            {c.commits} commits · Owns {c.modules.join(', ')}
                          </div>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ffd46e]/50 text-[#141110] text-[11px] font-mono-code">
                            <ShieldAlert className="w-3.5 h-3.5 text-[#ef4a23]" /> {c.busRisk}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* ============================================================
                  VIEW 8: SETTINGS & LIVE BACKEND ADAPTER
                  ============================================================ */}
              {activeView === 'settings' && (
                <div className="max-w-3xl space-y-6">
                  <div className="p-6 rounded-2xl k-card space-y-4">
                    <h2 className="font-k-display text-2xl text-[#141110]">Backend Adapter Configuration</h2>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBackendConfig((b) => ({ ...b, useLive: false }));
                          notify('Sample Mode enabled');
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                          !backendConfig.useLive
                            ? 'bg-[#141110] text-[#ffd46e] border-[#141110]'
                            : 'bg-[#faf3e4] text-[#141110] border-[#141110]/20'
                        }`}
                      >
                        Sample Mode
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBackendConfig((b) => ({ ...b, useLive: true }));
                          notify('Live Backend Mode enabled');
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                          backendConfig.useLive
                            ? 'bg-[#ef4a23] text-white border-[#ef4a23]'
                            : 'bg-[#faf3e4] text-[#141110] border-[#141110]/20'
                        }`}
                      >
                        Live Backend Mode
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        value={backendConfig.baseUrl}
                        onChange={(e) => setBackendConfig((b) => ({ ...b, baseUrl: e.target.value }))}
                        className="flex-1 px-3 py-2 rounded-xl bg-[#faf3e4] border border-[#141110]/20 font-mono-code text-xs"
                      />
                      <button
                        type="button"
                        onClick={testBackendHealth}
                        className="px-4 py-2 rounded-xl bg-[#ffd46e] text-[#141110] text-xs font-semibold cursor-pointer"
                      >
                        Test /health
                      </button>
                    </div>
                    {healthStatus && <div className="text-xs font-mono-code text-[#141110]/70">{healthStatus}</div>}

                    <pre className="p-4 rounded-xl bg-[#141110] text-[#faf3e4] font-mono-code text-[11px] overflow-x-auto">
{`GET  /health
POST /api/analyze        { "repoUrl": "..." }
POST /api/explain-commit { "repoId": "...", "hash": "..." }
POST /api/explain-range  { "repoId": "...", "fromHash": "...", "toHash": "..." }
POST /api/ask            { "repoId": "...", "question": "...", "context": {...} }`}
                    </pre>
                  </div>

                  <div className="p-6 rounded-2xl k-card flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm text-[#141110]">Reduced Motion Accessibility</div>
                      <div className="text-xs text-[#141110]/65">Disable page wipes, parallax movement, and hover weight shifts.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReducedMotion((v) => !v)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                        reducedMotion ? 'bg-[#141110] text-[#ffd46e]' : 'bg-[#faf3e4] border border-[#141110]/20 text-[#141110]'
                      }`}
                    >
                      {reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
                    </button>
                  </div>

                  <div className="p-6 rounded-2xl k-card space-y-3">
                    <div className="font-semibold text-sm text-[#141110]">Evaluation Error-State Previews</div>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: 'Invalid URL', url: 'not-a-github-url' },
                        { label: 'Private / 404', url: 'https://github.com/demo/private-404' },
                        { label: 'Empty Repo', url: 'https://github.com/demo/empty-repo' },
                        { label: '>50 MB Limit', url: 'https://github.com/demo/oversized-repo' },
                      ].map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setRepoInput(item.url);
                            setExperience('landing');
                            setTimeout(() => inspectRepository(item.url), 80);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#faf3e4] hover:bg-[#ffd46e] border border-[#141110]/20 text-xs font-mono-code text-[#141110] cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Switch Repository Modal */}
      {switchModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141110]/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSwitchModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#faf3e4] border-2 border-[#141110] p-6 space-y-4 shadow-2xl anim-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-k-display text-2xl text-[#141110]">Switch GitHub Repository</h3>
              <button type="button" onClick={() => setSwitchModalOpen(false)} className="text-[#141110]/65 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                inspectRepository(repoInput);
              }}
              className="space-y-3"
            >
              <input
                type="url"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#ffffff] border border-[#141110]/25 font-mono-code text-xs outline-none focus:border-[#ef4a23]"
              />
              <div className="flex flex-wrap gap-2">
                {Object.values(SAMPLE_REPOS).map((sr) => (
                  <button
                    key={sr.id}
                    type="button"
                    onClick={() => setRepoInput(sr.url)}
                    className="px-2.5 py-1 rounded-full bg-[#ffd46e] text-[#141110] font-mono-code text-[11px] font-semibold cursor-pointer"
                  >
                    {sr.fullName}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#ef4a23] hover:bg-[#141110] text-white text-sm font-semibold cursor-pointer"
              >
                Inspect Repository
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Command Palette (Cmd+K / Ctrl+K) */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141110]/45 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#faf3e4] border-2 border-[#141110] shadow-2xl overflow-hidden anim-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-[#141110]/15 bg-[#ffffff]">
              <Command className="w-4 h-4 text-[#ef4a23]" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => {
                  setCommandQuery(e.target.value);
                  setCommandIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setCommandIndex((i) => Math.min(commandItems.length - 1, i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setCommandIndex((i) => Math.max(0, i - 1));
                  } else if (e.key === 'Enter' && commandItems[commandIndex]) {
                    e.preventDefault();
                    commandItems[commandIndex].action();
                    setCommandOpen(false);
                  }
                }}
                placeholder="Jump to view, module, commit, or action..."
                className="flex-1 bg-transparent text-sm text-[#141110] placeholder-[#141110]/55 outline-none"
              />
              <kbd className="px-1.5 py-0.5 rounded bg-[#faf3e4] border border-[#141110]/15 font-mono-code text-[10px] text-[#141110]/70">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {commandItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#141110]/60">No matching views, modules, or commits.</div>
              ) : (
                commandItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setCommandIndex(idx)}
                    onClick={() => {
                      item.action();
                      setCommandOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      idx === commandIndex ? 'bg-[#ffd46e] text-[#141110]' : 'text-[#141110] hover:bg-[#ffffff]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#ef4a23] mr-2">
                        {item.group}
                      </span>
                      <span className="text-xs font-medium truncate">{item.label}</span>
                    </div>
                    <span className="text-[11px] font-mono-code text-[#141110]/60 shrink-0">{item.hint}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#141110] text-[#ffd46e] text-xs font-mono-code shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}