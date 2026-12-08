import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  GitBranch, GitCommit, GitMerge, Search, Sparkles, Layers,
  MessageSquare, Compass, Zap, BarChart3, Settings,
  ChevronLeft, ChevronRight, Menu, X, Copy, Check,
  AlertCircle, RefreshCw, ZoomIn, ZoomOut, Maximize2,
  FileCode, Users, ArrowRight, Play, ShieldAlert,
  Send, ChevronDown, ChevronUp, Activity, HardDrive,
  Command, Clock, CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip as RechartsTooltip, CartesianGrid, Cell
} from 'recharts';

/* ============================================================================
   0. CENTRALIZED ANIME.JS 3.2.2 MOTION SYSTEM & QUALITY CONTROL
   ============================================================================ */
const MOTION = {
  ease: {
    expoOut: 'easeOutExpo',
    silk: 'cubicBezier(0.22, 1, 0.36, 1)',
    snap: 'cubicBezier(0.16, 1, 0.3, 1)',
  },
  dur: {
    micro: 200,
    ui: 340,
    panel: 520,
    draw: 800,
    morph: 900,
  },
};

function useAnimeLoader() {
  const [ready, setReady] = useState(
    () => typeof window !== 'undefined' && typeof window.anime === 'function'
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (typeof window.anime === 'function') {
      setReady(true);
      return;
    }
    const existing = document.querySelector('script[data-animejs="3.2.2"]');
    if (existing) {
      const onLoad = () => setReady(true);
      existing.addEventListener('load', onLoad);
      return () => existing.removeEventListener('load', onLoad);
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js';
    script.async = true;
    script.dataset.animejs = '3.2.2';
    script.onload = () => setReady(true);
    document.head.appendChild(script);
  }, []);

  return ready && typeof window !== 'undefined' ? window.anime : null;
}

/* ============================================================================
   1. LIGHT PINK DESIGN SYSTEM & MOTION KEYFRAMES
   ============================================================================ */
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap');

  :root {
    --bg-main: #FFF7F9;
    --bg-secondary: #FDF0F4;
    --bg-surface: #FFFFFF;
    --bg-petal: #FCE4EC;
    --ink-primary: #1F161B;
    --ink-secondary: #6B5460;
    --accent-rose: #DB2777;
    --accent-violet: #7C3AED;
    --accent-sky: #0284C7;
    --border-rose: rgba(190, 24, 93, 0.12);
  }

  body {
    background-color: #FFF7F9;
    color: #1F161B;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    overflow-x: clip;
  }

  .font-display {
    font-family: 'Space Grotesk', 'Inter', sans-serif;
    letter-spacing: -0.025em;
  }

  .font-mono-code {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }

  .rm-card {
    background: #FFFFFF;
    border: 1px solid rgba(190, 24, 93, 0.12);
    box-shadow: 0 8px 24px -10px rgba(190, 24, 93, 0.08);
    transition: border-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .rm-card:hover {
    border-color: rgba(219, 39, 119, 0.26);
    box-shadow: 0 14px 32px -12px rgba(190, 24, 93, 0.14);
  }

  .rm-card-elevate:hover {
    transform: translateY(-2px);
  }

  /* Animated underline on navigation links */
  .nav-link-underline {
    position: relative;
    padding-bottom: 3px;
  }

  .nav-link-underline::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1.5px;
    background: #DB2777;
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .nav-link-underline:hover::after {
    transform: scaleX(1);
  }

  @keyframes maskedRevealUp {
    0% { opacity: 0; transform: translateY(105%); }
    100% { opacity: 1; transform: translateY(0%); }
  }

  @keyframes fadeSlideUp {
    0% { opacity: 0; transform: translateY(14px); }
    100% { opacity: 1; transform: translateY(0); }
  }

  @keyframes slideInRight {
    0% { opacity: 0; transform: translateX(18px); }
    100% { opacity: 1; transform: translateX(0); }
  }

  @keyframes sheenSweep {
    0% { transform: translateX(-140%) skewX(-22deg); }
    100% { transform: translateX(260%) skewX(-22deg); }
  }

  @keyframes horizontalIndeterminate {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(260%); }
  }

  @keyframes panelClipReveal {
    0% { opacity: 0; clip-path: inset(0 0 12% 0 round 16px); transform: translateY(12px); }
    100% { opacity: 1; clip-path: inset(0 0 0% 0 round 16px); transform: translateY(0); }
  }

  @keyframes modalPop {
    0% { opacity: 0; transform: scale(0.97) translateY(6px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
  }

  .anim-mask-line {
    display: inline-block;
    animation: maskedRevealUp 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .anim-fade-up {
    animation: fadeSlideUp 0.54s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .anim-slide-right {
    animation: slideInRight 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .anim-clip-panel {
    animation: panelClipReveal 0.56s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .anim-modal-pop {
    animation: modalPop 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .progress-indeterminate {
    width: 42%;
    animation: horizontalIndeterminate 1.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }

  .btn-sheen {
    position: relative;
    overflow: hidden;
  }

  .btn-sheen::after {
    content: '';
    position: absolute;
    inset: 0;
    width: 42%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.38), transparent);
    transform: translateX(-140%) skewX(-22deg);
    pointer-events: none;
  }

  .btn-sheen:hover::after,
  .btn-sheen-active::after {
    animation: sheenSweep 0.68s cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* Stage 2: Hero Transformation states */
  .hero-copy-exit {
    opacity: 0 !important;
    transform: translateY(-28px);
    transition: opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
    pointer-events: none;
  }

  .hero-preview-expand {
    transform: scale(1.045) translateY(-8px);
    box-shadow: 0 28px 70px -16px rgba(190, 24, 93, 0.24) !important;
    transition: transform 0.48s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.48s ease;
  }

  .reduced-motion *,
  .reduced-motion *::before,
  .reduced-motion *::after {
    animation: none !important;
    transition: none !important;
  }
`;

/* ============================================================================
   2. SAMPLE REPOSITORIES (LABELED CLEARLY AS SAMPLE DATA)
   ============================================================================ */
const BRANCH_COLORS = {
  main: '#DB2777',
  'feature/auth-jwt': '#7C3AED',
  'feature/cart-checkout': '#0284C7',
  'fix/book-search-pagination': '#D97706',
  'experiment/recommendations': '#059669',
  'feat/edge-websockets': '#7C3AED',
  'fix/type-inference': '#0284C7',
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
          whatChanged: 'Added an experimental recommendation endpoint in server/routes/recommendations.js returning scored book matches.',
          technicalImpact: 'Isolated on unmerged branch experiment/recommendations; does not alter main API routes.',
          potentialImpact: 'Requires integration with Book model indexes before merging into main.',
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
          whatChanged: 'Merged deterministic catalog sorting and search-page reset into main, uniting commits c16 and c17.',
          technicalImpact: 'Stabilizes pagination queries in server/routes/books.js and resets CatalogPage pagination when search terms change.',
          potentialImpact: 'Any client calling GET /books now receives consistent ordering across page boundaries.',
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
          whatChanged: 'Added secondary _id tie-breaker sort to MongoDB catalog queries and page-state reset in CatalogPage.jsx.',
          technicalImpact: 'Eliminates non-deterministic skip/limit pagination drift.',
          potentialImpact: 'Improves catalog browsing reliability without changing response schema.',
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
          whatChanged: 'Integrated Order schema, protected POST /orders/checkout endpoint, and CartPage checkout UI into main.',
          technicalImpact: 'Adds end-to-end order creation protected by requireAuth middleware.',
          potentialImpact: 'Client checkout now depends on valid JWT tokens from server/middleware/requireAuth.js.',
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
          whatChanged: 'Connected CartPage checkout action to orderApi.js and added client-side quantity validation.',
          technicalImpact: 'Creates explicit API wrapper in client/src/services/orderApi.js.',
          potentialImpact: 'CartPage now requires authenticated sessions before submitting orders.',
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
          whatChanged: 'Created server/models/Order.js schema and added POST /orders/checkout route.',
          technicalImpact: 'Links User and Book references inside MongoDB orders collection.',
          potentialImpact: 'Requires server/models and server/middleware to be initialized first.',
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
          whatChanged: 'Merged JWT login, registration, and requireAuth verification middleware into main.',
          technicalImpact: 'Secures write endpoints with stateless Bearer token authentication.',
          potentialImpact: 'Client API helpers must forward Authorization headers for protected routes.',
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
          whatChanged: 'Added LoginPage component and injected Bearer JWT header inside client/src/services/bookApi.js.',
          technicalImpact: 'Centralizes auth header handling for client HTTP requests.',
          potentialImpact: 'Unauthenticated tokens now trigger 401 handling on protected calls.',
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
          whatChanged: 'Created User model with bcrypt pre-save password hashing and requireAuth Express middleware.',
          technicalImpact: 'Introduces JWT_SECRET environment requirement for server startup.',
          potentialImpact: 'Foundation for all authenticated routes in server/routes.',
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
          whatChanged: 'Added formatted price badges to BookCard and client-side category filtering in CatalogPage.',
          technicalImpact: 'Improves storefront discoverability without backend schema changes.',
          potentialImpact: 'UI-only change confined to client/src/components and client/src/pages.',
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
          whatChanged: 'Bootstrapped Express API server, MongoDB connection helper in server/config/db.js, Book schema, and Vite React client.',
          technicalImpact: 'Establishes the client/server folder architecture for the repository.',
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
        responsibility: 'Defines MongoDB Mongoose schemas (Book, User, Order). Zero internal dependencies—the foundational data layer to read first.',
        estMinutes: 10,
      },
      {
        id: 'server/middleware', name: 'server/middleware', layer: 1, x: 300, y: 95,
        files: ['server/middleware/requireAuth.js', 'server/middleware/errorHandler.js'],
        dependsOn: ['server/models'],
        imports: ['jsonwebtoken', '../models/User'],
        responsibility: 'Verifies JWT Bearer tokens on protected routes and formats Express error payloads consistently.',
        estMinutes: 8,
      },
      {
        id: 'server/routes', name: 'server/routes', layer: 1, x: 310, y: 315,
        files: ['server/routes/books.js', 'server/routes/auth.js', 'server/routes/orders.js'],
        dependsOn: ['server/models', 'server/middleware'],
        imports: ['express', '../models/Book', '../middleware/requireAuth'],
        responsibility: 'Exposes REST API endpoints for paginated catalog queries, user login, and authenticated order checkout.',
        estMinutes: 15,
      },
      {
        id: 'client/src/services', name: 'client/src/services', layer: 2, x: 515, y: 210,
        files: ['client/src/services/bookApi.js', 'client/src/services/orderApi.js'],
        dependsOn: ['server/routes'],
        imports: ['axios', 'API_BASE_URL'],
        responsibility: 'HTTP client wrappers communicating with Express routes and attaching JWT Authorization headers.',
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
      { name: 'Joseph DoUrden', commits: 5, share: 45, modules: ['server/routes', 'server/models'], busRisk: 'Primary reviewer on all main merges' },
      { name: 'Bilal Ahmed', commits: 3, share: 27, modules: ['server/middleware', 'client/src/services'], busRisk: 'Sole author of JWT middleware' },
      { name: 'Amina Tariq', commits: 3, share: 28, modules: ['client/src/pages', 'server/routes/orders.js'], busRisk: 'Sole author of checkout & recommendations' },
    ],
    insights: [
      { title: 'High Coupling in Catalog', detail: 'server/routes/books.js and CatalogPage.jsx changed together in 86% of catalog commits.', ref: 'f4b8c10', category: 'Hotspot', severity: 'medium' },
      { title: 'Unmerged Experiment', detail: 'experiment/recommendations has 1 unmerged commit (e91f4a2) waiting for review.', ref: 'e91f4a2', category: 'Ownership', severity: 'low' },
      { title: 'Zero-Dependency Entry Point', detail: 'Start onboarding with server/models and client/src/components before reading routes.', ref: 'server/models', category: 'Onboarding', severity: 'info' },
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
          whatChanged: 'Merged Upstash Redis-backed edge WebSocket pub/sub adapter into core packages/jstack.',
          technicalImpact: 'Enables serverless real-time room broadcasts via packages/jstack/src/io.ts.',
          potentialImpact: 'CLI templates and docs can now scaffold real-time WebSocket procedures.',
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
          whatChanged: 'Implemented EdgeSocketAdapter and room subscription helpers in packages/jstack/src/io.ts.',
          technicalImpact: 'Uses Redis pub/sub channels for stateless fan-out.',
          potentialImpact: 'Requires UPSTASH_REDIS_REST_URL when WebSocket procedures are enabled.',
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
          whatChanged: 'Merged strict Zod output type inference improvements for nested RPC procedures.',
          technicalImpact: 'Preserves literal union types across InferRouterOutputs.',
          potentialImpact: 'Improves IDE autocomplete for downstream CLI and app consumers.',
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
          whatChanged: 'Refined conditional type unwrapping in packages/jstack-shared/src/types.ts.',
          technicalImpact: 'Type-level change only; zero runtime overhead.',
          potentialImpact: 'Tighter compile-time checks for nested procedure outputs.',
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
          whatChanged: 'Initialized JStack monorepo containing packages/jstack, packages/jstack-shared, cli, and docs.',
          technicalImpact: 'Establishes Hono-powered RPC core and shared type utilities.',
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
        responsibility: 'Shared TypeScript utility types and serialization helpers consumed across the monorepo.',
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
      { name: 'Josh Tried Coding', commits: 3, share: 60, modules: ['packages/jstack', 'cli'], busRisk: 'Primary maintainer across core & CLI' },
      { name: 'Enes Tufekci', commits: 2, share: 40, modules: ['packages/jstack-shared'], busRisk: 'Sole owner of type inference utilities' },
    ],
    insights: [
      { title: 'Clean Monorepo Spine', detail: 'packages/jstack-shared is the sole zero-dependency root consumed by core, CLI, and docs.', ref: 'packages/jstack-shared', category: 'Architecture', severity: 'info' },
      { title: 'Edge WebSocket Launch', detail: 'PR #42 (a91d20f) introduced Redis-backed edge pub/sub in packages/jstack/src/io.ts.', ref: 'a91d20f', category: 'Hotspot', severity: 'low' },
    ],
  },
};

/* ============================================================================
   3. REUSABLE UI & MOTION PRIMITIVES (RECTANGULAR, LIGHT PINK THEME)
   ============================================================================ */
function MagneticButton({ children, className = '', reducedMotion = false, isActivating = false, onClick, ...props }) {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [pressed, setPressed] = useState(false);

  const handleMove = (e) => {
    if (reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
    setOffset({
      x: Math.max(-5, Math.min(5, dx)),
      y: Math.max(-4, Math.min(4, dy)),
    });
  };

  return (
    <button
      ref={btnRef}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setOffset({ x: 0, y: 0 });
        setPressed(false);
      }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onClick={onClick}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${pressed || isActivating ? 0.97 : 1})`,
        transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease',
      }}
      className={`btn-sheen ${isActivating ? 'btn-sheen-active bg-[#BE185D]' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function RepoMindLogo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="9" fill="#FCE4EC" stroke="#DB2777" strokeWidth="1.5" />
      <rect x="8" y="9" width="9" height="7" rx="2" fill="#DB2777" />
      <rect x="19" y="9" width="9" height="7" rx="2" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.4" />
      <rect x="8" y="20" width="20" height="7" rx="2" fill="#FFFFFF" stroke="#DB2777" strokeWidth="1.4" />
      <path d="M12.5 16 V20 M23.5 16 V20" stroke="#7C3AED" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

function MaskedLine({ children, delay = 0, className = '' }) {
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span
        className={`anim-mask-line ${className}`}
        style={{ animationDelay: `${delay}ms` }}
      >
        {children}
      </span>
    </span>
  );
}

function AnimatedCounter({ value, reducedMotion = false }) {
  const numeric = typeof value === 'number' ? value : parseFloat(value);
  const isNumber = !Number.isNaN(numeric) && typeof value === 'number';
  const [display, setDisplay] = useState(isNumber ? 0 : value);

  useEffect(() => {
    if (!isNumber) {
      setDisplay(value);
      return;
    }
    if (reducedMotion) {
      setDisplay(numeric);
      return;
    }
    let frame;
    const start = performance.now();
    const duration = 680;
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
   4. HERO RECTANGULAR REPOSITORY PREVIEW (3-PANEL LAYERED IDE COMPOSITION)
   ============================================================================ */
const SAMPLE_CODE_SNIPPETS = {
  'server/models': {
    file: 'server/models/Book.js',
    commitRef: '1a2b3c4',
    highlightLines: [3, 4],
    insight: 'Zero internal dependencies. Safe foundational schema layer to read first.',
    lines: [
      'import mongoose from "mongoose";',
      '',
      'const BookSchema = new mongoose.Schema({',
      '  title: { type: String, required: true, index: true },',
      '  price: { type: Number, required: true },',
      '  category: { type: String, default: "General" }',
      '}, { timestamps: true });',
      'export default mongoose.model("Book", BookSchema);',
    ],
  },
  'server/middleware': {
    file: 'server/middleware/requireAuth.js',
    commitRef: '73ed1a8',
    highlightLines: [4, 5],
    insight: 'Introduced in PR #9 (95ab3c2). Protects checkout and admin mutations.',
    lines: [
      'import jwt from "jsonwebtoken";',
      '',
      'export function requireAuth(req, res, next) {',
      '  const token = req.headers.authorization?.split(" ")[1];',
      '  const payload = jwt.verify(token, process.env.JWT_SECRET);',
      '  req.user = payload;',
      '  return next();',
      '}',
    ],
  },
  'server/routes': {
    file: 'server/routes/books.js',
    commitRef: 'f4b8c10',
    highlightLines: [4, 5],
    insight: 'Hotspot: modified in 7 commits; co-changes with CatalogPage.jsx (86%).',
    lines: [
      'router.get("/books", async (req, res) => {',
      '  const { page = 1, limit = 12, q } = req.query;',
      '  const skip = (page - 1) * limit;',
      '  const books = await Book.find(buildQuery(q))',
      '    .sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit);',
      '  res.json({ items: books, page: Number(page) });',
      '});',
    ],
  },
  'client/src/services': {
    file: 'client/src/services/bookApi.js',
    commitRef: '84fe2b0',
    highlightLines: [3, 4],
    insight: 'Central HTTP wrapper injecting Bearer tokens for protected routes.',
    lines: [
      'export const api = axios.create({ baseURL: API_BASE });',
      'api.interceptors.request.use((config) => {',
      '  const token = localStorage.getItem("jwt");',
      '  if (token) config.headers.Authorization = `Bearer ${token}`;',
      '  return config;',
      '});',
    ],
  },
  'packages/jstack': {
    file: 'packages/jstack/src/io.ts',
    commitRef: 'a91d20f',
    highlightLines: [3, 4],
    insight: 'Merged in PR #42. Enables stateless edge WebSocket room broadcasts.',
    lines: [
      'export class EdgeSocketAdapter {',
      '  constructor(private redis: RedisClient) {}',
      '  async emit(room: string, data: unknown) {',
      '    await this.redis.publish(room, JSON.stringify(data));',
      '  }',
      '}',
    ],
  },
};

function HeroRepoPreview({ repoData, expanding = false, reducedMotion = false, animeLib = null, onOpenModule }) {
  const previewRef = useRef(null);
  const [activeModId, setActiveModId] = useState(repoData?.modules?.[2]?.id || repoData?.modules?.[0]?.id || 'server/routes');

  useEffect(() => {
    const fallback = repoData?.modules?.[2]?.id || repoData?.modules?.[0]?.id;
    if (fallback && !repoData?.modules?.some((m) => m.id === activeModId)) {
      setActiveModId(fallback);
    }
  }, [repoData, activeModId]);

  const activeMod = useMemo(
    () => repoData?.modules?.find((m) => m.id === activeModId) || repoData?.modules?.[0],
    [repoData, activeModId]
  );

  const snippet = useMemo(() => {
    if (activeMod && SAMPLE_CODE_SNIPPETS[activeMod.id]) return SAMPLE_CODE_SNIPPETS[activeMod.id];
    const firstFile = activeMod?.files?.[0] || 'src/index.js';
    return {
      file: firstFile,
      commitRef: repoData?.commits?.[0]?.shortHash || 'main',
      highlightLines: [2, 3],
      insight: activeMod?.responsibility || 'Real module structure derived from repository imports.',
      lines: [
        `// Module: ${activeMod?.name || 'root'}`,
        `import { init } from "${activeMod?.dependsOn?.[0] || './core'}";`,
        'export function executeModule(context) {',
        '  return init(context);',
        '}',
      ],
    };
  }, [activeMod, repoData]);

  // Coordinated Anime.js entrance for the layered rectangular panels
  useEffect(() => {
    if (reducedMotion || !animeLib || !previewRef.current) return;
    const root = previewRef.current;
    const explorer = root.querySelector('.hp-explorer');
    const codeLines = root.querySelectorAll('.hp-code-line');
    const insightCard = root.querySelector('.hp-insight-card');
    const connector = root.querySelector('.hp-connector');

    animeLib.remove([explorer, codeLines, insightCard, connector]);

    const tl = animeLib.timeline({ autoplay: true });
    tl.add({
      targets: explorer,
      translateX: [-12, 0],
      opacity: [0.3, 1],
      duration: MOTION.dur.panel,
      easing: MOTION.ease.silk,
    })
      .add(
        {
          targets: codeLines,
          translateX: [-8, 0],
          opacity: [0.2, 1],
          duration: MOTION.dur.ui,
          delay: animeLib.stagger(36),
          easing: MOTION.ease.snap,
        },
        '-=340'
      )
      .add(
        {
          targets: connector,
          strokeDashoffset: [animeLib.setDashoffset, 0],
          duration: MOTION.dur.panel,
          easing: MOTION.ease.silk,
        },
        '-=240'
      )
      .add(
        {
          targets: insightCard,
          translateY: [14, 0],
          opacity: [0.2, 1],
          duration: MOTION.dur.panel,
          easing: MOTION.ease.silk,
        },
        '-=320'
      );

    return () => {
      animeLib.remove([explorer, codeLines, insightCard, connector]);
    };
  }, [animeLib, reducedMotion, activeModId, repoData?.id]);

  const incomingCount = useMemo(
    () => (repoData?.modules || []).filter((m) => m.dependsOn.includes(activeMod?.id)).length,
    [repoData, activeMod]
  );

  return (
    <div
      ref={previewRef}
      className={`relative w-full rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/18 shadow-[0_22px_54px_-18px_rgba(190,24,93,0.18)] overflow-visible ${
        expanding ? 'hero-preview-expand' : ''
      }`}
    >
      {/* Top IDE Window Chrome */}
      <div className="px-4 py-3 border-b border-[#BE185D]/12 bg-[#FDF0F4]/90 rounded-t-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#DB2777]" />
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#F472B6]" />
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#C4B5FD]" />
          </div>
          <span className="font-mono-code text-xs font-semibold text-[#1F161B] truncate ml-1">
            {repoData?.fullName}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-[#FFFFFF] border border-[#BE185D]/15 font-mono-code text-[10px] text-[#DB2777] shrink-0">
          {repoData?.defaultBranch} · {repoData?.commits?.length} commits
        </span>
      </div>

      {/* Main Rectangular Two-Pane Composition: File Explorer + Code Editor */}
      <div className="grid sm:grid-cols-12 min-h-[330px]">
        {/* Left: File Explorer Panel */}
        <div className="hp-explorer sm:col-span-5 border-b sm:border-b-0 sm:border-r border-[#BE185D]/12 bg-[#FFF7F9]/75 p-3 space-y-1">
          <div className="px-2 py-1 text-[10px] font-mono-code uppercase tracking-wider text-[#6B5460]">
            Repository Modules
          </div>
          {(repoData?.modules || []).map((mod) => {
            const isSelected = mod.id === activeMod?.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModId(mod.id)}
                className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors flex items-center justify-between gap-2 relative ${
                  isSelected
                    ? 'bg-[#FCE4EC] text-[#DB2777] font-semibold'
                    : 'text-[#1F161B] hover:bg-[#FFFFFF]'
                }`}
              >
                {isSelected && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#DB2777]" />
                )}
                <span className="font-mono-code text-[11px] truncate pl-1">{mod.name}</span>
                <span className="font-mono-code text-[10px] text-[#6B5460] shrink-0">
                  {mod.files.length}f
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Code Editor Panel */}
        <div className="sm:col-span-7 bg-[#FFFFFF] p-4 flex flex-col justify-between relative rounded-br-2xl">
          <div>
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#BE185D]/10">
              <span className="font-mono-code text-[11px] font-semibold text-[#1F161B] truncate">
                {snippet.file}
              </span>
              <span className="font-mono-code text-[10px] px-2 py-0.5 rounded bg-[#FDF0F4] text-[#DB2777] shrink-0">
                commit {snippet.commitRef}
              </span>
            </div>

            <div className="font-mono-code text-[11px] leading-6 space-y-0.5 overflow-x-auto pb-16 sm:pb-20">
              {snippet.lines.map((line, idx) => {
                const lineNum = idx + 1;
                const isHighlighted = snippet.highlightLines.includes(lineNum);
                return (
                  <div
                    key={`${activeMod?.id}-${idx}`}
                    className={`hp-code-line flex items-start gap-3 px-2 rounded-md ${
                      isHighlighted
                        ? 'bg-[#FCE4EC]/75 border-l-2 border-[#DB2777] text-[#1F161B] font-medium'
                        : 'text-[#6B5460]'
                    }`}
                  >
                    <span className="w-4 text-right select-none text-[10px] opacity-55 shrink-0">
                      {lineNum}
                    </span>
                    <span className="whitespace-pre">{line || ' '}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delicate Orthogonal Connector Line linking highlighted code to the overlapping Analysis Panel */}
          <svg
            viewBox="0 0 120 44"
            className="hidden sm:block absolute right-10 bottom-[106px] w-28 h-10 pointer-events-none"
            aria-hidden="true"
          >
            <path
              className="hp-connector"
              d="M 8 4 H 86 V 40"
              fill="none"
              stroke="#DB2777"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <rect x="83" y="37" width="6" height="6" rx="1" fill="#DB2777" />
          </svg>
        </div>
      </div>

      {/* Layered Overlapping Rectangular Analysis Insights Panel */}
      <div className="hp-insight-card sm:absolute sm:-bottom-6 sm:right-5 sm:w-[320px] m-3 sm:m-0 p-4 rounded-xl bg-[#FFFFFF] border border-[#DB2777]/28 shadow-[0_18px_40px_-14px_rgba(190,24,93,0.22)] z-20">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[10px] font-mono-code uppercase tracking-wider font-semibold text-[#DB2777]">
            Live Module Analysis
          </span>
          <span className="font-mono-code text-[10px] text-[#6B5460]">
            {incomingCount} in · {activeMod?.dependsOn?.length || 0} out
          </span>
        </div>
        <p className="text-xs text-[#1F161B] leading-relaxed mb-3">{snippet.insight}</p>
        <div className="flex items-center justify-between pt-2 border-t border-[#BE185D]/10">
          <span className="font-mono-code text-[10px] text-[#6B5460]">Sample preview</span>
          <button
            type="button"
            onClick={() => onOpenModule?.(activeMod?.id)}
            className="text-[11px] font-semibold text-[#DB2777] hover:text-[#BE185D] inline-flex items-center gap-1"
          >
            Inspect module <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4B. OVERVIEW RECTANGULAR LAYERED ARCHITECTURE PREVIEW (ZERO CIRCLES)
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
          className="rounded-xl bg-[#FFF7F9] border border-[#BE185D]/12 p-3 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between pb-1.5 border-b border-[#BE185D]/10">
            <span className="font-mono-code text-[10px] uppercase tracking-wider font-semibold text-[#DB2777]">
              L{layerIdx} · {layerNames[colIdx] || `Layer ${layerIdx}`}
            </span>
            <span className="font-mono-code text-[10px] text-[#6B5460]">{mods.length}</span>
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
                    ? 'bg-[#FCE4EC] border-[#DB2777] shadow-sm'
                    : 'bg-[#FFFFFF] border-[#BE185D]/15 hover:border-[#DB2777]/45'
                }`}
              >
                <div className="font-mono-code text-[11px] font-semibold text-[#1F161B] truncate">
                  {m.name}
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] font-mono-code text-[#6B5460]">
                  <span>{m.files.length} files</span>
                  <span className="text-[#7C3AED]">{m.dependsOn.length} deps →</span>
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
   5. RECTANGULAR INSPECTION WORKSPACE (STAGE 4 — INSIDE ASSEMBLED APP SHELL)
   ============================================================================ */
const INSPECTION_STAGE_DEFS = [
  { id: 'connect', label: 'Connecting to GitHub repository', detail: 'Validating public URL and repository limits' },
  { id: 'history', label: 'Parsing Git commit history & branches', detail: 'Extracting parent-child DAG and merge commits' },
  { id: 'deps', label: 'Mapping module & import dependencies', detail: 'Analyzing package boundaries and folder structure' },
  { id: 'insights', label: 'Preparing repository intelligence', detail: 'Indexing files, hotspots, and onboarding order' },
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
    <div className="max-w-5xl mx-auto space-y-5 anim-clip-panel">
      {/* Top Rectangular Repository Status Header */}
      <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/18 shadow-[0_14px_38px_-14px_rgba(190,24,93,0.14)]">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono-code uppercase tracking-wider text-[#DB2777] mb-1">
              <span className="w-2 h-2 rounded-[2px] bg-[#DB2777]" />
              {isLiveMode ? 'Live Backend Inspection' : 'Repository Inspection Pipeline'}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F161B] truncate">
              {repoUrl.replace('https://github.com/', '')}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`px-3 py-1 rounded-lg font-mono-code text-xs font-semibold border ${
                hasFailed
                  ? 'bg-[#FFF1F2] text-[#E11D48] border-[#E11D48]/30'
                  : completedCount === INSPECTION_STAGE_DEFS.length
                  ? 'bg-[#ECFDF5] text-[#059669] border-[#059669]/30'
                  : 'bg-[#FCE4EC] text-[#DB2777] border-[#DB2777]/25'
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
        </div>

        {/* Prominent Horizontal Gradient Progress Bar (Honest indeterminate bar in Live Mode) */}
        <div className="h-2 w-full rounded-full bg-[#FCE4EC] overflow-hidden relative">
          {isLiveMode && !hasFailed && completedCount < INSPECTION_STAGE_DEFS.length ? (
            <div
              className="h-full rounded-full progress-indeterminate"
              style={{ background: 'linear-gradient(90deg, #DB2777 0%, #7C3AED 100%)' }}
            />
          ) : (
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${hasFailed ? 100 : progressPct}%`,
                background: hasFailed
                  ? '#E11D48'
                  : 'linear-gradient(90deg, #DB2777 0%, #7C3AED 100%)',
              }}
            />
          )}
        </div>

        {inspectionError && (
          <div className="mt-4 p-4 rounded-xl bg-[#FFF1F2] border border-[#E11D48]/30 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#9F1239]">
              <div className="font-semibold">{inspectionError.title}</div>
              <div className="mt-0.5 opacity-90">{inspectionError.detail}</div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCancelToLanding}
                className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#BE185D]/20 text-xs font-semibold text-[#1F161B]"
              >
                Back to Landing
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="px-3 py-1.5 rounded-lg bg-[#DB2777] text-white text-xs font-semibold"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Two-Column Rectangular Inspection Body */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left: Stage Checklist & Status Transitions */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/14 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#BE185D]/10">
            <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#6B5460]">
              Inspection Stages
            </span>
            <span className="font-mono-code text-[11px] text-[#6B5460]">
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
                      ? 'bg-[#FDF0F4] border-[#DB2777]/35'
                      : status === 'completed'
                      ? 'bg-[#FFFFFF] border-[#059669]/25'
                      : status === 'failed'
                      ? 'bg-[#FFF1F2] border-[#E11D48]/35'
                      : 'bg-[#FFF7F9]/55 border-[#BE185D]/10 opacity-70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 border ${
                        status === 'completed'
                          ? 'bg-[#059669] border-[#059669] text-white'
                          : status === 'processing'
                          ? 'bg-[#FCE4EC] border-[#DB2777] text-[#DB2777]'
                          : status === 'failed'
                          ? 'bg-[#E11D48] border-[#E11D48] text-white'
                          : 'bg-[#FFFFFF] border-[#BE185D]/20 text-[#6B5460]'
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
                      <div className="text-sm font-semibold text-[#1F161B] truncate">{stage.label}</div>
                      <div className="text-xs text-[#6B5460] truncate">{stage.detail}</div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-md font-mono-code text-[10px] uppercase font-semibold shrink-0 ${
                      status === 'completed'
                        ? 'bg-[#ECFDF5] text-[#059669]'
                        : status === 'processing'
                        ? 'bg-[#FCE4EC] text-[#DB2777]'
                        : status === 'failed'
                        ? 'bg-[#FFF1F2] text-[#E11D48]'
                        : 'bg-[#FFF7F9] text-[#6B5460]'
                    }`}
                  >
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: File-Processing Activity & Live Findings */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/14 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#BE185D]/10">
              <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#6B5460]">
                Activity &amp; Discovered Structure
              </span>
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto">
              {activityRows.map((row, i) => (
                <div
                  key={`${row.path}-${i}`}
                  className="px-3 py-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/12 flex items-center justify-between gap-2 text-xs font-mono-code anim-fade-up"
                >
                  <span className="text-[#1F161B] truncate">{row.path}</span>
                  <span className="text-[#DB2777] text-[10px] shrink-0">{row.tag}</span>
                </div>
              ))}
              {activityRows.length === 0 && (
                <div className="text-xs font-mono-code text-[#6B5460] py-4">
                  Waiting for repository stream...
                </div>
              )}
            </div>
          </div>

          {discoveredSummary && (
            <div className="p-3.5 rounded-xl bg-[#FDF0F4] border border-[#DB2777]/20 flex items-center justify-between gap-3">
              <div className="text-xs font-mono-code text-[#1F161B]">
                {discoveredSummary}
              </div>
              <button
                type="button"
                onClick={onEnterNow}
                className="px-3 py-1.5 rounded-lg bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-semibold shrink-0"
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
   6. MAIN APPLICATION COMPONENT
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
  const animeLib = useAnimeLoader();
  const [experience, setExperience] = useState('landing');
  const [heroStage, setHeroStage] = useState('idle'); // 'idle' | 'button' | 'transform'
  const [isInspecting, setIsInspecting] = useState(false);
  const [stageStatuses, setStageStatuses] = useState(['waiting', 'waiting', 'waiting', 'waiting']);
  const [activityRows, setActivityRows] = useState([]);
  const [discoveredSummary, setDiscoveredSummary] = useState(null);
  const [inspectionError, setInspectionError] = useState(null);
  const [scrolled, setScrolled] = useState(false);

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
  const [overviewRevealKey, setOverviewRevealKey] = useState(0);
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
          text: 'RepoMind AI is connected to JosephDoUrden/Book-Store-Project (Sample Deterministic Mode). Ask about commits, modules, dependencies, or history—every answer cites repository evidence.',
          evidence: [{ type: 'module', id: 'server/models', label: 'server/models' }],
        },
      ],
    },
  ]);
  const [activeThreadId, setActiveThreadId] = useState('t1');
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Onboarding State
  const [completedSteps, setCompletedSteps] = useState({});

  // Impact Analyzer State
  const [impactModuleId, setImpactModuleId] = useState('server/models');

  // Analytics Filters
  const [analyticsContributor, setAnalyticsContributor] = useState('ALL');
  const [expandedInsightIdx, setExpandedInsightIdx] = useState(null);

  const sidebarRef = useRef(null);
  const headerRef = useRef(null);
  const overviewRef = useRef(null);
  const navRefs = useRef({});
  const [indicatorStyle, setIndicatorStyle] = useState({ top: 8, height: 26 });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2400);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  useEffect(() => {
    if (experience !== 'workspace') return;
    const btn = navRefs.current[activeView];
    if (btn) {
      setIndicatorStyle({ top: btn.offsetTop + 8, height: btn.offsetHeight - 16 });
    }
  }, [activeView, experience, sidebarCollapsed]);

  useEffect(() => {
    if (experience !== 'workspace' || reducedMotion || !animeLib) return;
    if (sidebarRef.current) {
      animeLib.remove(sidebarRef.current);
      animeLib({
        targets: sidebarRef.current,
        translateX: [-28, 0],
        opacity: [0, 1],
        duration: MOTION.dur.panel,
        easing: MOTION.ease.silk,
      });
    }
    if (headerRef.current) {
      animeLib.remove(headerRef.current);
      animeLib({
        targets: headerRef.current,
        translateY: [-16, 0],
        opacity: [0, 1],
        duration: MOTION.dur.panel,
        easing: MOTION.ease.silk,
      });
    }
  }, [experience, reducedMotion, animeLib]);

  useEffect(() => {
    if (experience !== 'workspace' || activeView !== 'overview' || reducedMotion || !animeLib || !overviewRef.current) return;
    const root = overviewRef.current;
    const identity = root.querySelector('.ov-identity');
    const kpis = root.querySelectorAll('.ov-kpi');
    const panels = root.querySelectorAll('.ov-panel');
    const insights = root.querySelectorAll('.ov-insight');

    animeLib.remove([identity, kpis, panels, insights]);
    const tl = animeLib.timeline({ autoplay: true });
    tl.add({
      targets: identity,
      translateY: [12, 0],
      opacity: [0, 1],
      duration: MOTION.dur.ui,
      easing: MOTION.ease.silk,
    })
      .add(
        {
          targets: kpis,
          translateY: [14, 0],
          opacity: [0, 1],
          duration: MOTION.dur.ui,
          delay: animeLib.stagger(45),
          easing: MOTION.ease.snap,
        },
        '-=160'
      )
      .add(
        {
          targets: panels,
          translateY: [16, 0],
          opacity: [0, 1],
          duration: MOTION.dur.panel,
          delay: animeLib.stagger(80),
          easing: MOTION.ease.silk,
        },
        '-=180'
      )
      .add(
        {
          targets: insights,
          translateY: [10, 0],
          opacity: [0, 1],
          duration: MOTION.dur.ui,
          delay: animeLib.stagger(55),
          easing: MOTION.ease.snap,
        },
        '-=240'
      );

    return () => {
      animeLib.remove([identity, kpis, panels, insights]);
    };
  }, [experience, activeView, overviewRevealKey, reducedMotion, animeLib]);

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
        detail: 'This repository is private or does not exist. Only public GitHub repositories can be inspected.',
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

    // Stage 1 & 2: Button response -> Hero transformation (when coming from landing)
    if (experience === 'landing' && !reducedMotion) {
      setHeroStage('button');
      await new Promise((r) => setTimeout(r, 170));
      setHeroStage('transform');
      await new Promise((r) => setTimeout(r, 380));
    }

    // Stage 3: Workspace assembly + Stage 4: Rectangular Inspection Panel
    setSwitchModalOpen(false);
    setExperience('workspace');
    setIsInspecting(true);
    setHeroStage('idle');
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
        await new Promise((r) => setTimeout(r, reducedMotion ? 80 : 420));
        setIsInspecting(false);
        setActiveView(targetView);
        setOverviewRevealKey((k) => k + 1);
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

    const stepDelay = reducedMotion ? 50 : 320;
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

    await new Promise((r) => setTimeout(r, reducedMotion ? 60 : 380));
    setIsInspecting(false);
    setActiveView(targetView);
    setOverviewRevealKey((k) => k + 1);
    notify(`Workspace ready: ${nextRepo.fullName}`);
  };

  /* Derived Data */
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

  // Impact Analysis computation (real graph BFS)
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
        id: 'act-replay',
        group: 'Actions',
        label: 'Replay Inspection Sequence',
        hint: 'Re-run transition',
        action: () => inspectRepository(repo.url, 'overview'),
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
                      text: `Live backend unreachable (${err.message}). Switch to Sample Mode in Settings to use deterministic local search.`,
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

    await new Promise((r) => setTimeout(r, reducedMotion ? 60 : 380));
    const ql = q.toLowerCase();
    let answer = '';
    let evidence = [];

    if ((ql.includes('mongodb') && ql.includes('postgres')) || (ql.includes('hono') && ql.includes('express'))) {
      const rootCommit = repo.commits[repo.commits.length - 1];
      answer = `The repository does not record a rationale for this technology choice. Initial setup appears in ${rootCommit.shortHash} (${rootCommit.files[0]?.path}), and no commit message explains why alternatives were rejected.`;
      evidence = [{ type: 'commit', id: rootCommit.id, label: `${rootCommit.shortHash} (${rootCommit.files[0]?.path})` }];
    } else if (ql.includes('auth') || ql.includes('jwt')) {
      const c = repo.commits.find((x) => x.message.toLowerCase().includes('jwt')) || repo.commits[0];
      answer = `JWT authentication was introduced by ${c.author} on ${c.date} in commit ${c.shortHash} ("${c.message}"). It adds bcrypt password hashing and requireAuth middleware in server/middleware/requireAuth.js.`;
      evidence = [
        { type: 'commit', id: c.id, label: c.shortHash },
        { type: 'module', id: 'server/middleware', label: 'server/middleware' },
      ];
    } else if (ql.includes('architecture') || ql.includes('overview')) {
      const roots = repo.modules.filter((m) => m.dependsOn.length === 0).map((m) => m.name).join(', ');
      answer = `${repo.fullName} is organized into ${repo.modules.length} modules across ${repo.branches.length} branches. Foundational zero-dependency modules are ${roots}.`;
      evidence = repo.modules.slice(0, 3).map((m) => ({ type: 'module', id: m.id, label: m.name }));
    } else if (ql.includes('websocket') || ql.includes('payment') || ql.includes('checkout')) {
      const c =
        repo.commits.find(
          (x) =>
            x.message.toLowerCase().includes('checkout') ||
            x.message.toLowerCase().includes('websocket') ||
            x.message.toLowerCase().includes('ws')
        ) || repo.commits[0];
      answer = `The closest matching feature commit is ${c.shortHash} by ${c.author} on ${c.date}: "${c.message}". ${c.explanation.whatChanged}`;
      evidence = [{ type: 'commit', id: c.id, label: `${c.shortHash} · ${c.files[0]?.path}` }];
    } else {
      const matchedMod = repo.modules.find((m) => ql.includes(m.name.toLowerCase()));
      if (matchedMod) {
        const deps = repo.modules.filter((m) => m.dependsOn.includes(matchedMod.id));
        answer = `${matchedMod.name}: ${matchedMod.responsibility} ${
          deps.length
            ? `Directly depended on by ${deps.map((d) => d.name).join(', ')}.`
            : 'No downstream modules depend on it.'
        }`;
        evidence = [
          { type: 'module', id: matchedMod.id, label: matchedMod.name },
          ...deps.map((d) => ({ type: 'module', id: d.id, label: d.name })),
        ];
      } else {
        const latest = repo.commits[0];
        answer = `Searched ${repo.commits.length} commits and ${repo.modules.length} modules in ${repo.fullName}. Most recent activity is ${latest.shortHash} by ${latest.author} ("${latest.message}").`;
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
     RENDER: EXPERIENCE ONE — IMMERSIVE LIGHT-PINK LANDING PAGE
     ========================================================================== */
  if (experience === 'landing') {
    const matchedPreview =
      SAMPLE_REPOS[
        Object.keys(SAMPLE_REPOS).find((k) => repoInput.toLowerCase().startsWith(k.toLowerCase()))
      ] || SAMPLE_REPOS['https://github.com/JosephDoUrden/Book-Store-Project'];

    return (
      <div
        className={`min-h-screen bg-[#FFF7F9] text-[#1F161B] relative ${reducedMotion ? 'reduced-motion' : ''}`}
        style={{
          backgroundImage:
            'linear-gradient(180deg, #FFF7F9 0%, #FDF0F4 100%)',
        }}
      >
        <style>{GLOBAL_STYLES}</style>

        {/* Minimal Floating Navigation Bar */}
        <header
          className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
            scrolled
              ? 'bg-[#FFF7F9]/90 backdrop-blur-md border-b border-[#BE185D]/12 py-3'
              : 'bg-transparent py-5'
          } ${heroStage === 'transform' ? 'hero-copy-exit' : ''}`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">
            <a href="#product" className="flex items-center gap-2.5 group">
              <RepoMindLogo size={32} />
              <span className="font-display font-bold text-lg tracking-tight text-[#1F161B]">RepoMind</span>
            </a>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B5460]">
              <a href="#product" className="nav-link-underline hover:text-[#1F161B] transition-colors">Product</a>
              <a href="#features" className="nav-link-underline hover:text-[#1F161B] transition-colors">Features</a>
              <a href="#how-it-works" className="nav-link-underline hover:text-[#1F161B] transition-colors">How It Works</a>
              <a href="#technology" className="nav-link-underline hover:text-[#1F161B] transition-colors">Technology</a>
            </nav>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => inspectRepository(repoInput, 'overview')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Launch RepoMind
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section id="product" className="relative pt-28 pb-24 lg:pt-36 lg:pb-32 px-5 sm:px-8 max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className={`lg:col-span-6 ${heroStage === 'transform' ? 'hero-copy-exit' : ''}`}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#FFFFFF] border border-[#BE185D]/15 text-xs font-mono-code text-[#DB2777] mb-6 shadow-sm anim-fade-up">
                <Sparkles className="w-3.5 h-3.5" />
                Understand Every Commit. Explore Every Connection.
              </div>

              <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-[64px] leading-[1.04] tracking-tight text-[#1F161B] mb-6">
                <MaskedLine delay={40}>Your Codebase.</MaskedLine>
                <br />
                <MaskedLine delay={170} className="text-[#DB2777]">Understood.</MaskedLine>
              </h1>

              <p
                className="text-base sm:text-lg text-[#6B5460] leading-relaxed max-w-xl mb-8 anim-fade-up"
                style={{ animationDelay: '220ms' }}
              >
                Explore Git history, visualize architecture, understand code changes, and ask AI anything about your repository—grounded in real commits and files.
              </p>

              {/* Interactive GitHub Repository Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  inspectRepository(repoInput);
                }}
                className="anim-fade-up"
                style={{ animationDelay: '290ms' }}
              >
                <div className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/20 shadow-[0_14px_34px_-12px_rgba(190,24,93,0.16)] focus-within:border-[#DB2777] focus-within:shadow-[0_16px_38px_-12px_rgba(219,39,119,0.25)] transition-all">
                  <div className="flex items-center gap-2.5 flex-1 px-3">
                    <GitBranch className="w-4 h-4 text-[#DB2777] shrink-0" />
                    <input
                      type="url"
                      value={repoInput}
                      onChange={(e) => {
                        setRepoInput(e.target.value);
                        setRepoError(null);
                      }}
                      placeholder="https://github.com/username/repository"
                      aria-label="GitHub repository URL"
                      className="w-full bg-transparent text-sm font-mono-code text-[#1F161B] placeholder-[#6B5460]/60 outline-none py-2.5"
                    />
                  </div>
                  <MagneticButton
                    type="submit"
                    disabled={heroStage !== 'idle'}
                    isActivating={heroStage !== 'idle'}
                    reducedMotion={reducedMotion}
                    className="group inline-flex items-center justify-center gap-2 bg-[#DB2777] hover:bg-[#BE185D] text-white font-semibold text-sm px-5 py-3 rounded-xl shrink-0 cursor-pointer shadow-sm"
                  >
                    <span>Inspect Repository</span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform duration-200 ${
                        heroStage !== 'idle' ? 'translate-x-1.5' : 'group-hover:translate-x-1'
                      }`}
                    />
                  </MagneticButton>
                </div>

                {repoError && (
                  <div className="mt-3 p-3.5 rounded-xl bg-[#FFF1F2] border border-[#E11D48]/30 flex items-start gap-2.5 text-xs text-[#9F1239]">
                    <AlertCircle className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold">{repoError.title}</div>
                      <div className="opacity-90 mt-0.5">{repoError.detail}</div>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#6B5460]">
                  <span className="font-mono-code">Sample repos:</span>
                  {Object.values(SAMPLE_REPOS).map((sr) => (
                    <button
                      key={sr.id}
                      type="button"
                      onClick={() => {
                        setRepoInput(sr.url);
                        setRepoError(null);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-mono-code border transition-colors ${
                        repoInput === sr.url
                          ? 'bg-[#FCE4EC] border-[#DB2777]/35 text-[#DB2777] font-semibold'
                          : 'bg-[#FFFFFF] border-[#BE185D]/15 text-[#6B5460] hover:text-[#1F161B]'
                      }`}
                    >
                      {sr.fullName}
                    </button>
                  ))}
                </div>
              </form>
            </div>

            <div className="lg:col-span-6 anim-clip-panel" style={{ animationDelay: '180ms' }}>
              <HeroRepoPreview
                repoData={matchedPreview}
                expanding={heroStage === 'transform'}
                reducedMotion={reducedMotion}
                animeLib={animeLib}
                onOpenModule={(modId) => inspectRepository(matchedPreview.url, 'dependencies', modId)}
              />
            </div>
          </div>
        </section>

        {/* Features Showcase */}
        <section id="features" className="py-20 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#BE185D]/10">
          <div className="max-w-2xl mb-12">
            <div className="text-xs font-mono-code uppercase tracking-wider text-[#DB2777] mb-2">
              Eight Intelligence Modules
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F161B]">
              Built for real engineering onboarding.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: GitBranch, title: 'Interactive Commit DAG', desc: 'True parent-child lanes, merge commits, range diffs, and branch filtering from real Git data.' },
              { icon: Layers, title: 'Live Dependency Map', desc: 'Explore module imports, incoming consumers, and downstream blast radius interactively.' },
              { icon: MessageSquare, title: 'Grounded Repo AI', desc: 'Every answer cites real commit hashes or files and states honestly when rationale is missing.' },
              { icon: Compass, title: 'Smart Onboarding', desc: 'Topologically ordered learning path from zero-dependency roots up to top-level views.' },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="p-6 rounded-2xl rm-card">
                  <div className="w-10 h-10 rounded-xl bg-[#FCE4EC] text-[#DB2777] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-semibold text-base text-[#1F161B] mb-2">{f.title}</h3>
                  <p className="text-sm text-[#6B5460] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#BE185D]/10">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Paste any public GitHub URL', desc: 'RepoMind validates limits, clones history, and parses branches and merges.' },
              { step: '02', title: 'Explore Graph & Dependencies', desc: 'Inspect commits, compare ranges, and trace module imports visually.' },
              { step: '03', title: 'Ask Grounded Questions', desc: 'Query the codebase with clickable commit and file evidence citations.' },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-2xl bg-[#FDF0F4] border border-[#BE185D]/12">
                <span className="font-mono-code text-xs font-bold text-[#DB2777]">{item.step}</span>
                <h3 className="font-display font-semibold text-lg text-[#1F161B] mt-2 mb-1.5">{item.title}</h3>
                <p className="text-sm text-[#6B5460] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Technology Footer */}
        <footer id="technology" className="py-12 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#BE185D]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B5460] font-mono-code">
          <div className="flex items-center gap-2">
            <RepoMindLogo size={22} animated={false} />
            <span>RepoMind · GitHub Repository Intelligence Platform</span>
          </div>
          <div>Supports public repos up to 50 MB · 10 branches · 100 commits/branch</div>
        </footer>
      </div>
    );
  }

  /* ==========================================================================
     RENDER: EXPERIENCE TWO — 8-VIEW LIGHT-PINK WORKSPACE
     ========================================================================== */
  return (
    <div className={`min-h-screen bg-[#FFF7F9] text-[#1F161B] flex ${reducedMotion ? 'reduced-motion' : ''}`}>
      <style>{GLOBAL_STYLES}</style>

      {/* Mobile Drawer Backdrop */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#1F161B]/30 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        />
      )}

      {/* Collapsible Pale-Rose Left Sidebar */}
      <aside
        ref={sidebarRef}
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#FDF0F4] border-r border-[#BE185D]/12 flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        } ${mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#BE185D]/12">
          <button
            type="button"
            onClick={() => {
              setIsInspecting(false);
              setExperience('landing');
            }}
            className="flex items-center gap-2.5 min-w-0"
            title="Back to Landing Page"
          >
            <RepoMindLogo size={28} />
            {!sidebarCollapsed && (
              <span className="font-display font-bold text-base text-[#1F161B] truncate">RepoMind</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:flex p-1.5 rounded-lg text-[#6B5460] hover:text-[#1F161B] hover:bg-[#FCE4EC]"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#6B5460]"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto relative">
          <span
            aria-hidden="true"
            className="absolute left-3 w-1 rounded-r-full bg-[#DB2777] transition-all duration-300 ease-out pointer-events-none z-10"
            style={{ top: indicatorStyle.top, height: indicatorStyle.height }}
          />
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  navRefs.current[item.id] = el;
                }}
                type="button"
                onClick={() => {
                  setIsInspecting(false);
                  setActiveView(item.id);
                  setMobileDrawerOpen(false);
                }}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${
                  active
                    ? 'bg-[#FCE4EC] text-[#DB2777] font-semibold'
                    : 'text-[#6B5460] hover:text-[#1F161B] hover:bg-[#FFFFFF]/70'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#DB2777]' : ''}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-[#BE185D]/12">
            <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#BE185D]/12 text-xs">
              <div className="font-mono-code font-semibold text-[#1F161B] truncate">{repo.name}</div>
              <div className="text-[#6B5460] text-[11px] truncate">{repo.owner} · {repo.defaultBranch}</div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header
          ref={headerRef}
          className="sticky top-0 z-30 h-16 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#BE185D]/12 px-4 sm:px-6 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#FDF0F4] text-[#1F161B]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-sm font-semibold text-[#1F161B] truncate">{repo.fullName}</span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FCE4EC] text-[#DB2777] font-mono-code text-[11px]">
                  <GitBranch className="w-3 h-3" /> {repo.defaultBranch}
                </span>
              </div>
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
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/15 text-xs text-[#6B5460] transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-[#DB2777]" />
              <span>Quick Jump...</span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#FFFFFF] border border-[#BE185D]/15 font-mono-code text-[10px] text-[#1F161B]">
                ⌘K
              </kbd>
            </button>

            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono-code border ${
                repo.isSample
                  ? 'bg-[#FFFBEB] border-[#D97706]/30 text-[#B45309]'
                  : 'bg-[#ECFDF5] border-[#059669]/30 text-[#047857]'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${repo.isSample ? 'bg-[#D97706]' : 'bg-[#059669]'}`} />
              {repo.isSample ? 'Sample Data' : 'Live Backend'}
            </span>

            <button
              type="button"
              onClick={() => setSwitchModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-semibold transition-colors"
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
                setOverviewRevealKey((k) => k + 1);
              }}
            />
          ) : (
            <>
          {/* ================================================================
              VIEW 1: REPOSITORY OVERVIEW (WITH ANALYSIS REVEAL CHOREOGRAPHY)
              ================================================================ */}
          {activeView === 'overview' && (
            <div ref={overviewRef} className="space-y-6">
              <div className="ov-identity flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl rm-card">
                <div>
                  <div className="text-xs font-mono-code text-[#DB2777] uppercase">Repository Intelligence Summary</div>
                  <h1 className="font-display text-2xl font-bold text-[#1F161B] mt-0.5">{repo.fullName}</h1>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono-code text-[#6B5460]">
                  <span>Language: <strong className="text-[#1F161B]">{repo.primaryLanguage}</strong></span>
                  <span>Analyzed: <strong className="text-[#1F161B]">{repo.lastAnalyzed}</strong></span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Total Commits', value: repo.commits.length, icon: GitCommit, color: 'text-[#DB2777]' },
                  { label: 'Branches', value: repo.branches.length, icon: GitBranch, color: 'text-[#7C3AED]' },
                  { label: 'Contributors', value: repo.contributors.length, icon: Users, color: 'text-[#059669]' },
                  { label: 'Files Analyzed', value: repo.filesAnalyzed, icon: FileCode, color: 'text-[#0284C7]' },
                  { label: 'Modules', value: repo.modules.length, icon: Layers, color: 'text-[#D97706]' },
                  { label: 'Repo Size', value: repo.sizeMB, icon: HardDrive, color: 'text-[#E11D48]' },
                ].map((kpi, i) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={i} className="ov-kpi p-4 rounded-2xl rm-card">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-[#6B5460]">{kpi.label}</span>
                        <Icon className={`w-4 h-4 ${kpi.color}`} />
                      </div>
                      <div className="font-display text-2xl font-bold text-[#1F161B]">
                        <AnimatedCounter value={kpi.value} reducedMotion={reducedMotion} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                <div className="ov-panel lg:col-span-6 p-5 rounded-2xl rm-card">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-semibold text-base text-[#1F161B]">Recent Activity</h2>
                    <button
                      type="button"
                      onClick={() => setActiveView('commits')}
                      className="text-xs font-semibold text-[#DB2777] hover:underline flex items-center gap-1"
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
                        className="w-full text-left p-3 rounded-xl bg-[#FFF7F9] hover:bg-[#FCE4EC]/70 border border-[#BE185D]/10 transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#1F161B] truncate">{c.message}</div>
                          <div className="text-[11px] font-mono-code text-[#6B5460] mt-0.5">
                            {c.shortHash} · {c.author} · {c.date}
                          </div>
                        </div>
                        <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#BE185D]/15 text-[#DB2777] shrink-0">
                          {c.branch}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="ov-panel lg:col-span-6 p-5 rounded-2xl rm-card flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-semibold text-base text-[#1F161B]">Layered Module Architecture</h2>
                    <button
                      type="button"
                      onClick={() => setActiveView('dependencies')}
                      className="text-xs font-semibold text-[#0284C7] hover:underline flex items-center gap-1"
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
                <div className="ov-panel lg:col-span-5 p-5 rounded-2xl rm-card">
                  <h2 className="font-display font-semibold text-base text-[#1F161B] mb-4">Contribution Overview</h2>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={repo.contributors} margin={{ top: 6, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(190,24,93,0.1)" />
                        <XAxis dataKey="name" tick={{ fill: '#6B5460', fontSize: 11 }} />
                        <YAxis tick={{ fill: '#6B5460', fontSize: 11 }} />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid rgba(190,24,93,0.2)',
                            borderRadius: '10px',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="commits" radius={[8, 8, 0, 0]}>
                          {repo.contributors.map((_, idx) => (
                            <Cell key={idx} fill={['#DB2777', '#7C3AED', '#0284C7'][idx % 3]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="ov-panel lg:col-span-7 p-5 rounded-2xl rm-card">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-semibold text-base text-[#1F161B] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#DB2777]" /> AI Repository Insights
                    </h2>
                    <span className="text-[11px] font-mono-code text-[#6B5460]">Click any finding to expand</span>
                  </div>
                  <div className="space-y-2.5 mb-4">
                    {repo.insights.map((ins, i) => {
                      const isExpanded = expandedInsightIdx === i;
                      return (
                        <div
                          key={i}
                          className="ov-insight rounded-xl bg-[#FDF0F4] border border-[#BE185D]/14 overflow-hidden transition-colors hover:border-[#DB2777]/35"
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedInsightIdx(isExpanded ? null : i)}
                            className="w-full p-3.5 text-left flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`text-[10px] font-mono-code px-2 py-0.5 rounded-md font-semibold shrink-0 ${
                                  ins.severity === 'medium'
                                    ? 'bg-[#FFFBEB] text-[#D97706] border border-[#D97706]/30'
                                    : ins.severity === 'low'
                                    ? 'bg-[#ECFDF5] text-[#059669] border border-[#059669]/30'
                                    : 'bg-[#E0F2FE] text-[#0284C7] border border-[#0284C7]/25'
                                }`}
                              >
                                {ins.category || 'Insight'}
                              </span>
                              <span className="text-sm font-semibold text-[#1F161B] truncate">{ins.title}</span>
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#6B5460] shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#6B5460] shrink-0" />
                            )}
                          </button>
                          <div
                            className="grid transition-all duration-300 ease-out"
                            style={{ gridTemplateRows: isExpanded ? '1fr' : '0fr', opacity: isExpanded ? 1 : 0 }}
                          >
                            <div className="overflow-hidden">
                              <div className="px-3.5 pb-3.5 pt-1 text-xs text-[#6B5460] leading-relaxed border-t border-[#BE185D]/10 flex flex-wrap items-center justify-between gap-2">
                                <span>{ins.detail}</span>
                                <span className="font-mono-code text-[10px] px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#BE185D]/15 text-[#DB2777]">
                                  ref: {ins.ref}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveView('onboarding')}
                      className="px-3 py-1.5 rounded-lg bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-semibold transition-colors"
                    >
                      Start Smart Onboarding →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('commits')}
                      className="px-3 py-1.5 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/20 text-xs font-semibold text-[#1F161B] transition-colors"
                    >
                      Explore Commit Graph
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('ai')}
                      className="px-3 py-1.5 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/20 text-xs font-semibold text-[#7C3AED] transition-colors"
                    >
                      Ask RepoMind AI
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 2: COMMIT EXPLORER — INTERACTIVE GIT DAG
              ================================================================ */}
          {activeView === 'commits' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 p-3.5 rounded-2xl rm-card">
                <div className="flex items-center gap-2 flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15">
                  <Search className="w-4 h-4 text-[#DB2777]" />
                  <input
                    type="text"
                    value={commitSearch}
                    onChange={(e) => setCommitSearch(e.target.value)}
                    placeholder="Search hash, message, author, or file..."
                    className="w-full bg-transparent text-xs font-mono-code outline-none text-[#1F161B]"
                  />
                </div>

                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B]"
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
                  className="px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B]"
                >
                  <option value="ALL">All Authors</option>
                  {uniqueAuthors.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>

                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B]"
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
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    rangeMode
                      ? 'bg-[#DB2777] text-white border-[#DB2777]'
                      : 'bg-[#FFF7F9] text-[#1F161B] border-[#BE185D]/20 hover:bg-[#FCE4EC]'
                  }`}
                >
                  {rangeMode ? 'Range Mode: ON' : 'Compare Range'}
                </button>

                <div className="flex items-center gap-1 ml-auto">
                  <button
                    type="button"
                    onClick={() => setDagZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}
                    className="p-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[#6B5460] hover:text-[#1F161B]"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDagZoom(1)}
                    className="px-2 py-1.5 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[11px] font-mono-code text-[#6B5460]"
                  >
                    {Math.round(dagZoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setDagZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))}
                    className="p-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[#6B5460] hover:text-[#1F161B]"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-5 items-start">
                {/* Interactive Commit SVG Graph */}
                <div className="lg:col-span-7 rounded-2xl rm-card overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#BE185D]/12 flex items-center justify-between text-xs text-[#6B5460]">
                    <span className="font-mono-code">{filteredCommits.length} of {repo.commits.length} commits</span>
                    <span>Merge commits connect to all parents</span>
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
                            const col = BRANCH_COLORS[c.branch] || '#DB2777';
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
                                  fill={isSel ? '#FCE4EC' : inRange ? '#E0F2FE' : 'transparent'}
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
                                  const eCol = idx === 1 ? BRANCH_COLORS[c.mergedBranch] || '#7C3AED' : col;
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
                                      <circle r={isSel ? 9.5 : 8} fill="#FFFFFF" stroke={col} strokeWidth="2.5" />
                                      <circle r="3.8" fill={col} />
                                    </>
                                  ) : (
                                    <circle r={isSel ? 7.5 : 6} fill={col} stroke="#FFFFFF" strokeWidth="2" />
                                  )}
                                </g>
                                <text
                                  x="162"
                                  y={p.y - 4}
                                  fill="#1F161B"
                                  fontSize="12"
                                  fontWeight={isSel ? '700' : '600'}
                                  pointerEvents="none"
                                >
                                  {c.message.length > 48 ? c.message.slice(0, 48) + '…' : c.message}
                                </text>
                                <text
                                  x="162"
                                  y={p.y + 13}
                                  fill="#6B5460"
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
                                      fill="#FFFFFF"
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

                {/* Right Commit / Range Details Panel */}
                <aside className="lg:col-span-5 p-5 rounded-2xl rm-card anim-slide-right">
                  {rangeMode && rangeCommits.length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] font-mono-code text-xs font-semibold">
                          Range Summary ({rangeCommits.length} commits)
                        </span>
                        <span className="font-mono-code text-xs text-[#6B5460]">
                          {rangeCommits[rangeCommits.length - 1].shortHash} .. {rangeCommits[0].shortHash}
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {rangeCommits.map((rc) => (
                          <div key={rc.id} className="p-3 rounded-xl bg-[#FDF0F4] border border-[#BE185D]/12 text-xs">
                            <div className="font-mono-code font-semibold text-[#DB2777]">{rc.shortHash} · {rc.author}</div>
                            <div className="text-[#1F161B] mt-1">{rc.explanation.whatChanged}</div>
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
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FCE4EC] text-[#DB2777] font-mono-code text-xs font-semibold"
                        >
                          {selectedCommit.shortHash}
                          {copiedHash ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        </button>
                        <span className="px-2.5 py-1 rounded-full bg-[#FFF7F9] border border-[#BE185D]/15 font-mono-code text-[11px] text-[#6B5460]">
                          {selectedCommit.branch}
                        </span>
                        {selectedCommit.isMerge && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#7C3AED] font-mono-code text-[11px] font-semibold">
                            <GitMerge className="w-3 h-3" /> Merge Commit
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-display text-lg font-bold text-[#1F161B] leading-snug">
                          {selectedCommit.message}
                        </h3>
                        <p className="text-xs font-mono-code text-[#6B5460] mt-1">
                          {selectedCommit.author} · {selectedCommit.date} {selectedCommit.time} ·{' '}
                          <span className="text-[#059669]">+{selectedCommit.additions}</span>{' '}
                          <span className="text-[#E11D48]">-{selectedCommit.deletions}</span>
                        </p>
                      </div>

                      {/* Parents */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono-code text-[#6B5460]">Parents:</span>
                        {selectedCommit.parents.length === 0 ? (
                          <span className="text-[11px] font-mono-code text-[#6B5460]">Root commit</span>
                        ) : (
                          selectedCommit.parents.map((pid, idx) => {
                            const p = repo.commits.find((x) => x.id === pid);
                            return p ? (
                              <button
                                key={pid}
                                type="button"
                                onClick={() => setSelectedCommitId(p.id)}
                                className="px-2 py-0.5 rounded-md bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/20 font-mono-code text-[11px] text-[#1F161B]"
                              >
                                P{idx + 1}: {p.shortHash}
                              </button>
                            ) : null;
                          })
                        )}
                      </div>

                      {/* Grounded AI Explanation Card */}
                      <div className="p-4 rounded-xl bg-[#FDF0F4] border border-[#BE185D]/15 space-y-2.5 text-xs">
                        <div className="flex items-center gap-1.5 font-semibold text-[#DB2777]">
                          <Sparkles className="w-3.5 h-3.5" /> Grounded Change Explanation
                        </div>
                        <div>
                          <span className="font-semibold text-[#1F161B]">What changed: </span>
                          <span className="text-[#6B5460]">{selectedCommit.explanation.whatChanged}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-[#1F161B]">Technical impact: </span>
                          <span className="text-[#6B5460]">{selectedCommit.explanation.technicalImpact}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-[#1F161B]">Stated rationale ("Why"): </span>
                          <span className="text-[#6B5460]">
                            {selectedCommit.explanation.whyStated ||
                              'Not stated in the commit message; only observable code changes are reported.'}
                          </span>
                        </div>
                        {selectedCommit.explanation.truncatedNote && (
                          <div className="p-2.5 rounded-lg bg-[#FFFBEB] border border-[#D97706]/30 text-[#B45309] font-mono-code text-[11px]">
                            ⚠ {selectedCommit.explanation.truncatedNote}
                          </div>
                        )}
                      </div>

                      {/* Changed Files & Expandable Inline Diffs */}
                      <div>
                        <div className="text-xs font-mono-code text-[#6B5460] mb-2">
                          CHANGED FILES ({selectedCommit.files.length})
                        </div>
                        <div className="space-y-2">
                          {selectedCommit.files.map((f) => {
                            const key = `${selectedCommit.id}:${f.path}`;
                            const isOpen = !!expandedDiffs[key];
                            return (
                              <div key={key} className="rounded-xl border border-[#BE185D]/15 overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => setExpandedDiffs((prev) => ({ ...prev, [key]: !prev[key] }))}
                                  className="w-full px-3 py-2.5 bg-[#FFF7F9] hover:bg-[#FCE4EC]/60 flex items-center justify-between text-xs font-mono-code"
                                >
                                  <span className="truncate text-[#1F161B]">{f.path}</span>
                                  <span className="flex items-center gap-2 shrink-0">
                                    <span className="text-[#059669]">+{f.add}</span>
                                    <span className="text-[#E11D48]">-{f.del}</span>
                                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                  </span>
                                </button>
                                {isOpen && (
                                  <pre className="p-3 bg-[#1F161B] text-[#FFF7F9] font-mono-code text-[11px] overflow-x-auto leading-relaxed">
                                    {f.diff.split('\n').map((line, li) => (
                                      <div
                                        key={li}
                                        className={
                                          line.startsWith('+')
                                            ? 'bg-[#059669]/20 text-[#A7F3D0] px-1'
                                            : line.startsWith('-')
                                            ? 'bg-[#E11D48]/25 text-[#FECDD3] px-1'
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

          {/* ================================================================
              VIEW 3: DEPENDENCY MAP — INTERACTIVE ARCHITECTURE
              ================================================================ */}
          {activeView === 'dependencies' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl rm-card">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15 min-w-[220px]">
                  <Search className="w-4 h-4 text-[#DB2777]" />
                  <input
                    type="text"
                    value={depSearch}
                    onChange={(e) => setDepSearch(e.target.value)}
                    placeholder="Filter modules..."
                    className="bg-transparent text-xs font-mono-code outline-none text-[#1F161B] w-full"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs font-mono-code">
                  <span className="inline-flex items-center gap-1.5 text-[#0284C7]">■ Incoming</span>
                  <span className="inline-flex items-center gap-1.5 text-[#7C3AED]">■ Outgoing</span>
                  <button
                    type="button"
                    onClick={() => setDepLayout((l) => (l === 'layered' ? 'compact' : 'layered'))}
                    className="px-3 py-1.5 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[#1F161B]"
                  >
                    Layout: {depLayout === 'layered' ? 'Layered' : 'Compact Grid'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}
                    className="p-1.5 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepZoom(1)}
                    className="p-1.5 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15"
                    aria-label="Fit to screen"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDepZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(1)))}
                    className="p-1.5 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-8 rounded-2xl rm-card overflow-hidden p-3">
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
                              <path d="M0 1 L10 5 L0 9 z" fill="#7C3AED" />
                            </marker>
                            <marker id="depArrowIn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                              <path d="M0 1 L10 5 L0 9 z" fill="#0284C7" />
                            </marker>
                            <marker id="depArrowMuted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                              <path d="M0 1 L10 5 L0 9 z" fill="rgba(190,24,93,0.3)" />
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
                              const stroke = isOut ? '#7C3AED' : isIn ? '#0284C7' : 'rgba(190,24,93,0.28)';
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
                                  fill={isSel ? '#DB2777' : isIn ? '#E0F2FE' : isOut ? '#EDE9FE' : '#FFFFFF'}
                                  stroke={isSel ? '#DB2777' : isIn ? '#0284C7' : isOut ? '#7C3AED' : 'rgba(190,24,93,0.26)'}
                                  strokeWidth={isSel ? 2.4 : 1.5}
                                />
                                <text
                                  y="-2"
                                  textAnchor="middle"
                                  fill={isSel ? '#FFFFFF' : '#1F161B'}
                                  fontSize="11"
                                  fontWeight="600"
                                  className="font-mono-code"
                                >
                                  {m.name}
                                </text>
                                <text
                                  y="14"
                                  textAnchor="middle"
                                  fill={isSel ? '#FCE4EC' : '#6B5460'}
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
                  <aside className="lg:col-span-4 p-5 rounded-2xl rm-card space-y-4 anim-slide-right">
                    <div>
                      <div className="text-[11px] font-mono-code text-[#DB2777] uppercase">Selected Module</div>
                      <h3 className="font-mono-code text-lg font-bold text-[#1F161B] mt-0.5">{selectedModule.name}</h3>
                    </div>
                    <p className="text-xs text-[#6B5460] leading-relaxed">{selectedModule.responsibility}</p>

                    <div>
                      <div className="text-[11px] font-mono-code text-[#7C3AED] mb-1.5">
                        OUTGOING DEPENDENCIES ({selectedModule.dependsOn.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedModule.dependsOn.length === 0 ? (
                          <span className="text-xs text-[#6B5460]">None (zero-dependency root)</span>
                        ) : (
                          selectedModule.dependsOn.map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setSelectedModuleId(d)}
                              className="px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#7C3AED] font-mono-code text-[11px] font-semibold"
                            >
                              {d}
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono-code text-[#0284C7] mb-1.5">
                        INCOMING DEPENDENTS ({repo.modules.filter((m) => m.dependsOn.includes(selectedModule.id)).length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {repo.modules.filter((m) => m.dependsOn.includes(selectedModule.id)).length === 0 ? (
                          <span className="text-xs text-[#6B5460]">No downstream dependents</span>
                        ) : (
                          repo.modules
                            .filter((m) => m.dependsOn.includes(selectedModule.id))
                            .map((d) => (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => setSelectedModuleId(d.id)}
                                className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0284C7] font-mono-code text-[11px] font-semibold"
                              >
                                {d.name}
                              </button>
                            ))
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono-code text-[#6B5460] mb-1.5">
                        FILES ({selectedModule.files.length})
                      </div>
                      <div className="space-y-1.5">
                        {selectedModule.files.map((f) => (
                          <div key={f} className="px-3 py-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/12 font-mono-code text-[11px] text-[#1F161B]">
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

          {/* ================================================================
              VIEW 4: REPOMIND AI — 3-COLUMN CHAT INTERFACE
              ================================================================ */}
          {activeView === 'ai' && (
            <div className="grid lg:grid-cols-12 gap-5 items-start">
              {/* Left: History & Suggested Questions */}
              <div className="lg:col-span-3 space-y-4">
                <div className="p-4 rounded-2xl rm-card space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      const id = `t-${Date.now()}`;
                      setChatThreads((prev) => [
                        { id, title: `New Session ${prev.length + 1}`, messages: [] },
                        ...prev,
                      ]);
                      setActiveThreadId(id);
                    }}
                    className="w-full py-2 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-semibold"
                  >
                    + New Conversation
                  </button>
                  <div className="space-y-1">
                    {chatThreads.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveThreadId(t.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs truncate ${
                          t.id === activeThread.id
                            ? 'bg-[#FCE4EC] text-[#DB2777] font-semibold'
                            : 'text-[#6B5460] hover:bg-[#FFF7F9]'
                        }`}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl rm-card space-y-2">
                  <div className="text-[11px] font-mono-code text-[#6B5460] uppercase">Suggested Questions</div>
                  {[
                    "Explain this repository's architecture",
                    'Who introduced JWT authentication?',
                    'When was checkout added?',
                    'Why did the team choose MongoDB over PostgreSQL?',
                  ].map((sq) => (
                    <button
                      key={sq}
                      type="button"
                      onClick={() => sendChatMessage(sq)}
                      className="w-full text-left px-3 py-2 rounded-xl bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/12 text-xs text-[#1F161B] transition-colors"
                    >
                      {sq}
                    </button>
                  ))}
                </div>
              </div>

              {/* Center: Chat Stream */}
              <div className="lg:col-span-6 rounded-2xl rm-card flex flex-col h-[600px] overflow-hidden">
                <div className="px-4 py-3 border-b border-[#BE185D]/12 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1F161B] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#DB2777]" /> RepoMind AI
                  </span>
                  <span className="font-mono-code text-[11px] text-[#6B5460]">
                    {backendConfig.useLive ? 'Live LLM Backend' : 'Deterministic Fallback Mode'}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {activeThread.messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`max-w-[88%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                        m.role === 'user'
                          ? 'ml-auto bg-[#DB2777] text-white rounded-br-sm'
                          : 'bg-[#FDF0F4] border border-[#BE185D]/15 text-[#1F161B] rounded-bl-sm'
                      }`}
                    >
                      <div>{m.text}</div>
                      {m.evidence?.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-[#BE185D]/15 flex flex-wrap gap-1.5">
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
                              className="px-2 py-0.5 rounded-md bg-[#FFFFFF] border border-[#0284C7]/30 text-[#0284C7] font-mono-code text-[11px] hover:bg-[#E0F2FE]"
                            >
                              {ev.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {isTyping && (
                    <div className="text-xs font-mono-code text-[#DB2777]">Searching repository evidence...</div>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChatMessage(chatInput);
                  }}
                  className="p-3 border-t border-[#BE185D]/12 bg-[#FFF7F9] flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask about commits, modules, dependencies, or history..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#BE185D]/20 text-xs outline-none focus:border-[#DB2777]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </form>
              </div>

              {/* Right: Repository Context Panel */}
              <div className="lg:col-span-3 p-4 rounded-2xl rm-card space-y-4">
                <div className="text-[11px] font-mono-code text-[#6B5460] uppercase">Active Context</div>
                <div className="p-3 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/12 text-xs">
                  <div className="text-[#6B5460] text-[11px]">Selected Commit</div>
                  <div className="font-mono-code font-semibold text-[#1F161B] mt-0.5">{selectedCommit?.shortHash}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/12 text-xs">
                  <div className="text-[#6B5460] text-[11px]">Selected Module</div>
                  <div className="font-mono-code font-semibold text-[#1F161B] mt-0.5">{selectedModule?.name}</div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 5: SMART DEVELOPER ONBOARDING
              ================================================================ */}
          {activeView === 'onboarding' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="p-6 rounded-2xl rm-card flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code text-[#DB2777] uppercase">Smart Developer Onboarding</div>
                  <h2 className="font-display text-2xl font-bold text-[#1F161B] mt-1">
                    Understand this repository, step by step.
                  </h2>
                </div>
                <div className="text-right">
                  <div className="font-mono-code text-sm font-bold text-[#DB2777]">
                    {Object.values(completedSteps).filter(Boolean).length} / {onboardingPath.length} completed
                  </div>
                  <div className="w-40 h-2 rounded-full bg-[#FCE4EC] mt-1.5 overflow-hidden">
                    <div
                      className="h-full bg-[#DB2777] transition-all duration-300"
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
                      className={`p-5 rounded-2xl rm-card flex items-start gap-4 transition-opacity ${
                        done ? 'opacity-70' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setCompletedSteps((p) => ({ ...p, [m.id]: !p[m.id] }))}
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
                          done
                            ? 'bg-[#059669] border-[#059669] text-white'
                            : 'bg-[#FFF7F9] border-[#DB2777] text-[#DB2777]'
                        }`}
                      >
                        {done ? <Check className="w-4 h-4" /> : <span className="font-mono-code text-xs font-bold">{idx + 1}</span>}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-mono-code text-sm font-bold text-[#1F161B]">{m.name}</h3>
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono-code text-[#6B5460]">
                            <Clock className="w-3 h-3" /> ~{m.estMinutes || 10} min
                          </span>
                        </div>
                        <p className="text-xs text-[#6B5460] mt-1.5 leading-relaxed">{m.responsibility}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedModuleId(m.id);
                              setActiveView('dependencies');
                            }}
                            className="px-3 py-1 rounded-lg bg-[#FCE4EC] text-[#DB2777] text-xs font-semibold"
                          >
                            Open in Dependency Map
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveView('ai');
                              sendChatMessage(`Explain ${m.name} and what depends on it`);
                            }}
                            className="px-3 py-1 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[#7C3AED] text-xs font-semibold"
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

          {/* ================================================================
              VIEW 6: CHANGE IMPACT ANALYZER
              ================================================================ */}
          {activeView === 'impact' && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl rm-card flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code text-[#DB2777] uppercase">Change Impact Analyzer</div>
                  <h2 className="font-display text-2xl font-bold text-[#1F161B] mt-0.5">
                    Before you change it, understand what it touches.
                  </h2>
                </div>
                <select
                  value={impactModuleId}
                  onChange={(e) => setImpactModuleId(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-[#FFF7F9] border border-[#DB2777]/30 text-xs font-mono-code font-semibold text-[#1F161B]"
                >
                  {repo.modules.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 p-5 rounded-2xl rm-card">
                  <div className="text-xs font-mono-code text-[#6B5460] mb-3">
                    OUTWARD DEPENDENCY GRAPH FROM {impactAnalysis.target?.name}
                  </div>
                  <svg viewBox="0 0 600 320" className="w-full h-72 block">
                    {/* Direct edges */}
                    {impactAnalysis.direct.map((d, i) => {
                      const y = 60 + i * 95;
                      return (
                        <g key={d.id}>
                          <path d={`M 160 160 C 230 160, 230 ${y}, 300 ${y}`} fill="none" stroke="#E11D48" strokeWidth="2.4" />
                          <rect x="300" y={y - 20} width="145" height="40" rx="10" fill="#FFF1F2" stroke="#E11D48" strokeWidth="1.6" />
                          <text x="372" y={y + 4} textAnchor="middle" fill="#9F1239" fontSize="10" fontWeight="600" className="font-mono-code">
                            {d.name}
                          </text>
                        </g>
                      );
                    })}

                    {/* Transitive edges */}
                    {impactAnalysis.transitive.map((t, i) => {
                      const y = 90 + i * 90;
                      return (
                        <g key={t.id}>
                          <path d={`M 445 110 C 470 110, 465 ${y}, 485 ${y}`} fill="none" stroke="#D97706" strokeWidth="1.8" strokeDasharray="4 3" />
                          <rect x="485" y={y - 18} width="108" height="36" rx="10" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.4" />
                          <text x="539" y={y + 4} textAnchor="middle" fill="#B45309" fontSize="9.5" fontWeight="600" className="font-mono-code">
                            {t.name.slice(0, 14)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Selected root */}
                    <rect x="20" y="136" width="140" height="48" rx="12" fill="#DB2777" />
                    <text x="90" y="164" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700" className="font-mono-code">
                      {impactAnalysis.target?.name}
                    </text>
                  </svg>
                </div>

                <div className="lg:col-span-5 p-5 rounded-2xl rm-card space-y-4">
                  <div className="p-3.5 rounded-xl bg-[#FFF1F2] border border-[#E11D48]/25">
                    <div className="text-xs font-mono-code font-bold text-[#E11D48]">
                      DIRECT DEPENDENTS ({impactAnalysis.direct.length})
                    </div>
                    <p className="text-xs text-[#6B5460] mt-1">
                      {impactAnalysis.direct.length
                        ? impactAnalysis.direct.map((d) => d.name).join(', ')
                        : 'No direct downstream dependents.'}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#D97706]/25">
                    <div className="text-xs font-mono-code font-bold text-[#D97706]">
                      TRANSITIVE REACH ({impactAnalysis.transitive.length})
                    </div>
                    <p className="text-xs text-[#6B5460] mt-1">
                      {impactAnalysis.transitive.length
                        ? impactAnalysis.transitive.map((t) => t.name).join(', ')
                        : 'No transitive downstream modules identified.'}
                    </p>
                  </div>

                  <div className="text-xs text-[#6B5460] leading-relaxed p-3.5 rounded-xl bg-[#FDF0F4] border border-[#BE185D]/12">
                    <strong className="text-[#1F161B]">Note:</strong> Dependency links show which modules import{' '}
                    <span className="font-mono-code text-[#DB2777]">{impactAnalysis.target?.name}</span>; review exported interfaces to verify whether a specific edit is breaking.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 7: EVOLUTION ANALYTICS
              ================================================================ */}
          {activeView === 'analytics' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#1F161B]">Evolution &amp; Ownership Analytics</h2>
                <select
                  value={analyticsContributor}
                  onChange={(e) => setAnalyticsContributor(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#BE185D]/20 text-xs font-mono-code text-[#1F161B]"
                >
                  <option value="ALL">All Contributors</option>
                  {repo.contributors.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 p-5 rounded-2xl rm-card">
                  <h3 className="font-display font-semibold text-base text-[#1F161B] mb-4">Commit Velocity Over Time</h3>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={repo.activitySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <defs>
                          <linearGradient id="roseGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#DB2777" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#DB2777" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(190,24,93,0.1)" />
                        <XAxis dataKey="period" tick={{ fill: '#6B5460', fontSize: 11 }} />
                        <YAxis tick={{ fill: '#6B5460', fontSize: 11 }} />
                        <RechartsTooltip />
                        <Area type="monotone" dataKey="additions" stroke="#DB2777" strokeWidth={2.2} fill="url(#roseGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 p-5 rounded-2xl rm-card space-y-3">
                  <h3 className="font-display font-semibold text-base text-[#1F161B]">File Hotspots &amp; Co-Change Coupling</h3>
                  {repo.hotspots.map((h) => (
                    <div key={h.file} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono-code">
                        <span className="text-[#1F161B] truncate">{h.file}</span>
                        <span className="text-[#DB2777] font-semibold">{h.changes} changes</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#FCE4EC] overflow-hidden">
                        <div className="h-full bg-[#DB2777]" style={{ width: `${Math.min(100, h.changes * 14)}%` }} />
                      </div>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-[#BE185D]/12 space-y-2">
                    {repo.cochanges.map((cc, i) => (
                      <div key={i} className="flex items-center justify-between text-[11px] font-mono-code bg-[#FFF7F9] px-3 py-2 rounded-lg">
                        <span className="truncate text-[#1F161B]">{cc.a} ↔ {cc.b}</span>
                        <span className="text-[#7C3AED] font-bold shrink-0 ml-2">{cc.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                {repo.contributors
                  .filter((c) => analyticsContributor === 'ALL' || c.name === analyticsContributor)
                  .map((c) => (
                    <div key={c.name} className="p-5 rounded-2xl rm-card space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-base text-[#1F161B]">{c.name}</span>
                        <span className="font-mono-code text-xs font-bold text-[#DB2777]">{c.share}%</span>
                      </div>
                      <div className="text-xs font-mono-code text-[#6B5460]">
                        {c.commits} commits · Owns {c.modules.join(', ')}
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFF1F2] text-[#E11D48] text-[11px] font-mono-code">
                        <ShieldAlert className="w-3.5 h-3.5" /> {c.busRisk}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 8: SETTINGS & LIVE BACKEND ADAPTER
              ================================================================ */}
          {activeView === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div className="p-6 rounded-2xl rm-card space-y-4">
                <h2 className="font-display text-xl font-bold text-[#1F161B]">Backend Adapter Configuration</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBackendConfig((b) => ({ ...b, useLive: false }));
                      notify('Sample Mode enabled');
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                      !backendConfig.useLive
                        ? 'bg-[#DB2777] text-white border-[#DB2777]'
                        : 'bg-[#FFF7F9] text-[#1F161B] border-[#BE185D]/20'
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
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                      backendConfig.useLive
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-[#FFF7F9] text-[#1F161B] border-[#BE185D]/20'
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
                    className="flex-1 px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/20 font-mono-code text-xs"
                  />
                  <button
                    type="button"
                    onClick={testBackendHealth}
                    className="px-4 py-2 rounded-xl bg-[#FCE4EC] text-[#DB2777] text-xs font-semibold"
                  >
                    Test /health
                  </button>
                </div>
                {healthStatus && <div className="text-xs font-mono-code text-[#6B5460]">{healthStatus}</div>}

                <pre className="p-4 rounded-xl bg-[#1F161B] text-[#FFF7F9] font-mono-code text-[11px] overflow-x-auto">
{`GET  /health
POST /api/analyze        { "repoUrl": "..." }
POST /api/explain-commit { "repoId": "...", "hash": "..." }
POST /api/explain-range  { "repoId": "...", "fromHash": "...", "toHash": "..." }
POST /api/ask            { "repoId": "...", "question": "...", "context": {...} }`}
                </pre>
              </div>

              <div className="p-6 rounded-2xl rm-card flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm text-[#1F161B]">Reduced Motion Accessibility</div>
                  <div className="text-xs text-[#6B5460]">Disable Anime.js transitions, masked reveals, and hover motion.</div>
                </div>
                <button
                  type="button"
                  onClick={() => setReducedMotion((v) => !v)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                    reducedMotion ? 'bg-[#DB2777] text-white' : 'bg-[#FCE4EC] text-[#DB2777]'
                  }`}
                >
                  {reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
                </button>
              </div>

              <div className="p-6 rounded-2xl rm-card space-y-3">
                <div className="font-semibold text-sm text-[#1F161B]">Evaluation Error-State Previews</div>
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
                      className="px-3 py-1.5 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/20 text-xs font-mono-code text-[#1F161B]"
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
          className="fixed inset-0 z-50 bg-[#1F161B]/35 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSwitchModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/20 p-6 space-y-4 shadow-2xl anim-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#1F161B]">Switch GitHub Repository</h3>
              <button type="button" onClick={() => setSwitchModalOpen(false)} className="text-[#6B5460]">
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/20 font-mono-code text-xs outline-none focus:border-[#DB2777]"
              />
              <div className="flex flex-wrap gap-2">
                {Object.values(SAMPLE_REPOS).map((sr) => (
                  <button
                    key={sr.id}
                    type="button"
                    onClick={() => setRepoInput(sr.url)}
                    className="px-2.5 py-1 rounded-full bg-[#FDF0F4] border border-[#BE185D]/15 font-mono-code text-[11px] text-[#DB2777]"
                  >
                    {sr.fullName}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-semibold"
              >
                Inspect Repository
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Animated Command Palette (Cmd+K / Ctrl+K) */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1F161B]/35 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#FFFFFF] border border-[#DB2777]/25 shadow-2xl overflow-hidden anim-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-[#BE185D]/12 bg-[#FDF0F4]/60">
              <Command className="w-4 h-4 text-[#DB2777]" />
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
                className="flex-1 bg-transparent text-sm text-[#1F161B] placeholder-[#6B5460]/70 outline-none"
              />
              <kbd className="px-1.5 py-0.5 rounded bg-[#FFFFFF] border border-[#BE185D]/15 font-mono-code text-[10px] text-[#6B5460]">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {commandItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#6B5460]">No matching views, modules, or commits.</div>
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
                    className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                      idx === commandIndex ? 'bg-[#FCE4EC] text-[#DB2777]' : 'text-[#1F161B] hover:bg-[#FFF7F9]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#6B5460] mr-2">
                        {item.group}
                      </span>
                      <span className="text-xs font-medium truncate">{item.label}</span>
                    </div>
                    <span className="text-[11px] font-mono-code text-[#6B5460] shrink-0">{item.hint}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#1F161B] text-white text-xs font-mono-code shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}