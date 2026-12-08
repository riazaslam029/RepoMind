import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  GitBranch, GitCommit, Search, Layers, MessageSquare, Compass,
  Zap, BarChart3, Settings, ChevronLeft, ChevronRight, Menu, X, Copy, Check,
  ExternalLink, Sparkles, AlertTriangle, RefreshCw, Plus, Minus,
  FileCode, Users, ArrowRight, Play, ShieldAlert,
  Send, ChevronDown, ChevronUp, Activity, HardDrive
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip as RechartsTooltip, CartesianGrid, Cell
} from 'recharts';

/* ============================================================================
   1. LIGHT PINK DESIGN SYSTEM & MOTION KEYFRAMES
   ============================================================================ */
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

  :root {
    --rm-bg: #FFF7F9;
    --rm-bg-sec: #FDF0F4;
    --rm-surface: #FFFFFF;
    --rm-elevated: #FCE4EC;
    --rm-rose: #DB2777;
    --rm-violet: #7C3AED;
    --rm-sky: #0284C7;
    --rm-sage: #059669;
    --rm-amber: #D97706;
    --rm-coral: #E11D48;
    --rm-text: #1F161B;
    --rm-muted: #6B5460;
    --rm-border: rgba(190, 24, 93, 0.12);
    --rm-border-hover: rgba(219, 39, 119, 0.28);
    --rm-shadow: 0 10px 30px -10px rgba(190, 24, 93, 0.10);
  }

  * { box-sizing: border-box; }
  html, body {
    background-color: #FFF7F9;
    color: #1F161B;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    overflow-x: hidden;
    scroll-behavior: smooth;
  }
  .font-display { font-family: 'Plus Jakarta Sans', 'Inter', sans-serif; }
  .font-mono-code { font-family: 'JetBrains Mono', monospace; }

  .rm-card {
    background-color: #FFFFFF;
    border: 1px solid rgba(190, 24, 93, 0.12);
    box-shadow: 0 10px 30px -10px rgba(190, 24, 93, 0.08);
  }
  .rm-card-hover:hover {
    border-color: rgba(219, 39, 119, 0.28);
    box-shadow: 0 14px 34px -10px rgba(190, 24, 93, 0.14);
  }

  @keyframes charReveal {
    0% { opacity: 0; transform: translateY(26px) rotateX(-30deg); filter: blur(4px); }
    100% { opacity: 1; transform: translateY(0) rotateX(0); filter: blur(0); }
  }
  @keyframes fadeSlideUp {
    0% { opacity: 0; transform: translateY(16px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  @keyframes drawStroke {
    0% { stroke-dashoffset: 600; }
    100% { stroke-dashoffset: 0; }
  }
  @keyframes dashFlow {
    0% { stroke-dashoffset: 28; }
    100% { stroke-dashoffset: 0; }
  }
  @keyframes pulseRing {
    0% { transform: scale(0.95); opacity: 0.65; }
    70% { transform: scale(1.65); opacity: 0; }
    100% { transform: scale(1.65); opacity: 0; }
  }
  @keyframes slideInRight {
    0% { opacity: 0; transform: translateX(22px); }
    100% { opacity: 1; transform: translateX(0); }
  }

  .anim-char {
    display: inline-block;
    opacity: 0;
    animation: charReveal 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  .anim-fade-up {
    opacity: 0;
    animation: fadeSlideUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  .anim-slide-right {
    animation: slideInRight 0.36s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  .anim-draw {
    stroke-dasharray: 600;
    stroke-dashoffset: 600;
    animation: drawStroke 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .anim-dash-flow {
    stroke-dasharray: 7 7;
    animation: dashFlow 0.9s linear infinite;
  }
  .anim-pulse-ring {
    transform-box: fill-box;
    transform-origin: center;
    animation: pulseRing 2.4s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
  }

  .reduced-motion *,
  .reduced-motion *::before,
  .reduced-motion *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .reduced-motion .anim-char,
  .reduced-motion .anim-fade-up {
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
  }

  /* Soft rose-tinted light scrollbars */
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: #FFF7F9; }
  ::-webkit-scrollbar-thumb { background: rgba(190, 24, 93, 0.22); border-radius: 999px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(219, 39, 119, 0.48); }
`;

/* ============================================================================
   2. SAMPLE REPOSITORY DATASETS (GROUNDED, REALISTIC GIT STRUCTURES)
   ============================================================================ */
const BRANCH_COLORS = {
  main: '#DB2777',
  'feature/auth-jwt': '#7C3AED',
  'feature/cart-checkout': '#059669',
  'fix/book-search-pagination': '#0284C7',
  'experiment/recommendations': '#D97706',
  'feat/edge-websockets': '#7C3AED',
  'fix/type-inference': '#0284C7',
};

const SAMPLE_REPOS = {
  'https://github.com/JosephDoUrden/Book-Store-Project': {
    id: 'book-store-project',
    name: 'Book-Store-Project',
    owner: 'JosephDoUrden',
    fullName: 'JosephDoUrden/Book-Store-Project',
    url: 'https://github.com/JosephDoUrden/Book-Store-Project',
    defaultBranch: 'main',
    primaryLanguage: 'JavaScript',
    sizeMB: '4.8 MB',
    filesAnalyzed: 42,
    lastAnalyzed: 'Just now',
    isSample: true,
    branches: [
      { name: 'main', tip: 'c18', merged: true, commitsCount: 5 },
      { name: 'feature/auth-jwt', tip: 'c12', merged: true, commitsCount: 2 },
      { name: 'feature/cart-checkout', tip: 'c15', merged: true, commitsCount: 2 },
      { name: 'fix/book-search-pagination', tip: 'c17', merged: true, commitsCount: 1 },
      { name: 'experiment/recommendations', tip: 'c19', merged: false, commitsCount: 1 },
    ],
    commits: [
      {
        id: 'c19', hash: 'e91f4a29c81b7d304e2a6f11b908c44d2a1f88e1', shortHash: 'e91f4a2',
        lane: 4, branch: 'experiment/recommendations', parents: ['c16'], isMerge: false,
        author: 'Amina Tariq', date: '2026-11-18', time: '16:40',
        message: 'WIP: add collaborative filtering stub for book recommendations',
        explanation: {
          whatChanged: 'Added an experimental recommendation endpoint (/similar/:bookId) and a stub scoring helper.',
          technicalImpact: 'Isolated on an unmerged branch; introduces no changes to main or production routes.',
          potentialImpact: 'Requires unit tests and database indexing before merging into main.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'server/routes/recommendations.js', add: 48, del: 0, diff: '+ router.get("/similar/:bookId", async (req, res) => {\n+   const items = await scoreSimilar(req.params.bookId);\n+   res.json({ items });\n+ });' },
        ],
      },
      {
        id: 'c18', hash: 'f4b8c103a77d2e901c4b5f8821d3a9e0c76b1124', shortHash: 'f4b8c10',
        lane: 0, branch: 'main', parents: ['c16', 'c17'], isMerge: true, mergedBranch: 'fix/book-search-pagination',
        author: 'Joseph DoUrden', date: '2026-11-17', time: '19:12',
        message: 'Merge pull request #14 from fix/book-search-pagination',
        explanation: {
          whatChanged: 'Merged deterministic catalog sorting and React pagination reset into main, uniting commits c16 and c17.',
          technicalImpact: 'Stabilizes MongoDB skip/limit pagination queries and prevents stale page state on search.',
          potentialImpact: 'Affects CatalogPage rendering and GET /books query execution plan.',
          whyStated: 'Fixes duplicate book cards appearing across pages during filtered searches.',
          truncatedNote: null,
        },
        files: [
          { path: 'server/routes/books.js', add: 19, del: 7, diff: '- const books = await Book.find(q).limit(12);\n+ const books = await Book.find(q).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit);' },
          { path: 'client/src/pages/CatalogPage.jsx', add: 14, del: 4, diff: '+ useEffect(() => { setPage(1); }, [searchQuery]);' },
        ],
      },
      {
        id: 'c17', hash: 'd33a901e5b2c884f190a7d6c3e2b1a098f7e6d5c', shortHash: 'd33a901',
        lane: 3, branch: 'fix/book-search-pagination', parents: ['c16'], isMerge: false,
        author: 'Bilal Ahmed', date: '2026-11-17', time: '14:25',
        message: 'fix(books): deterministic sort order for paginated catalog queries',
        explanation: {
          whatChanged: 'Added secondary _id tie-breaker sort to MongoDB queries and reset React page state when searchQuery updates.',
          technicalImpact: 'Guarantees consistent ordering across paginated API responses.',
          potentialImpact: 'Minimal risk; relies on existing _id index in MongoDB.',
          whyStated: 'Prevents duplicate books across pages when items share identical createdAt timestamps.',
          truncatedNote: null,
        },
        files: [
          { path: 'server/routes/books.js', add: 19, del: 7, diff: '+ const books = await Book.find(q).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit);' },
          { path: 'client/src/pages/CatalogPage.jsx', add: 14, del: 4, diff: '+ useEffect(() => { setPage(1); }, [searchQuery]);' },
        ],
      },
      {
        id: 'c16', hash: 'c82e7b49d10f3a6e8b5c2d901f4a7e3b6c8d2a10', shortHash: 'c82e7b4',
        lane: 0, branch: 'main', parents: ['c13', 'c15'], isMerge: true, mergedBranch: 'feature/cart-checkout',
        author: 'Joseph DoUrden', date: '2026-11-14', time: '11:05',
        message: 'Merge branch feature/cart-checkout into main',
        explanation: {
          whatChanged: 'Integrated shopping cart state, POST /orders/checkout endpoint, and Order Mongoose schema into main.',
          technicalImpact: 'Connects client checkout flow to authenticated server order persistence.',
          potentialImpact: 'Touches Order schema, orderApi service, and CartPage UI.',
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
        id: 'c15', hash: 'b71d5e94a23c8f109e4d7b2a6c5e8f102d3a4b5c', shortHash: 'b71d5e9',
        lane: 2, branch: 'feature/cart-checkout', parents: ['c14'], isMerge: false,
        author: 'Amina Tariq', date: '2026-11-13', time: '18:30',
        message: 'feat(cart): connect CartPage to POST /orders/checkout',
        explanation: {
          whatChanged: 'Wired CartPage checkout button to orderApi.js and added quantity validation before submission.',
          technicalImpact: 'Adds client-side error handling for out-of-stock responses.',
          potentialImpact: 'Depends on POST /orders/checkout contract in server/routes/orders.js.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'client/src/pages/CartPage.jsx', add: 74, del: 8, diff: '+ const res = await submitOrder({ items: cartItems });' },
          { path: 'client/src/services/orderApi.js', add: 34, del: 0, diff: '+ export const submitOrder = (p) => api.post("/orders/checkout", p);' },
        ],
      },
      {
        id: 'c14', hash: 'a60c4d18b92e7f304c1d8a5e2b9f0c3a4d6e7f81', shortHash: 'a60c4d1',
        lane: 2, branch: 'feature/cart-checkout', parents: ['c13'], isMerge: false,
        author: 'Amina Tariq', date: '2026-11-12', time: '15:10',
        message: 'feat(orders): add Order mongoose schema and checkout route',
        explanation: {
          whatChanged: 'Created Order Mongoose schema and protected POST /orders/checkout Express route.',
          technicalImpact: 'Introduces order persistence linked to User and Book ObjectIds.',
          potentialImpact: 'Requires requireAuth middleware to populate req.user.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'server/models/Order.js', add: 42, del: 0, diff: '+ const OrderSchema = new Schema({ user: ObjectId, items: Array });' },
          { path: 'server/routes/orders.js', add: 86, del: 0, diff: '+ router.post("/checkout", requireAuth, createOrder);' },
        ],
      },
      {
        id: 'c13', hash: '95ab3c27f81d6e402b9c3a7d5e1f4b8c2a9d0e3f', shortHash: '95ab3c2',
        lane: 0, branch: 'main', parents: ['c09', 'c12'], isMerge: true, mergedBranch: 'feature/auth-jwt',
        author: 'Joseph DoUrden', date: '2026-11-10', time: '10:15',
        message: 'Merge pull request #9 from feature/auth-jwt',
        explanation: {
          whatChanged: 'Merged JWT registration, login endpoints, and requireAuth middleware into main.',
          technicalImpact: 'Establishes stateless JWT authentication across API routes and React client.',
          potentialImpact: 'All protected routes now require a valid Authorization: Bearer header.',
          whyStated: 'Replaces hardcoded user IDs so checkout and admin edits require verified accounts.',
          truncatedNote: null,
        },
        files: [
          { path: 'server/middleware/requireAuth.js', add: 39, del: 0, diff: '+ const payload = jwt.verify(token, process.env.JWT_SECRET);\n+ req.user = payload; next();' },
          { path: 'server/routes/auth.js', add: 92, del: 0, diff: '+ router.post("/login", loginController);' },
        ],
      },
      {
        id: 'c12', hash: '84fe2b06c71a9d3e5b4f2c8a1d0e6f3b9a2c4d7e', shortHash: '84fe2b0',
        lane: 1, branch: 'feature/auth-jwt', parents: ['c11'], isMerge: false,
        author: 'Bilal Ahmed', date: '2026-11-09', time: '17:45',
        message: 'feat(client): add LoginPage and attach Bearer token in bookApi',
        explanation: {
          whatChanged: 'Added LoginPage component and updated bookApi.js to attach JWT Bearer tokens.',
          technicalImpact: 'Enables authenticated client requests from browser sessions.',
          potentialImpact: 'All API consumers using bookApi now read auth token from storage.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'client/src/pages/LoginPage.jsx', add: 88, del: 0, diff: '+ const { token } = await loginUser(email, password);' },
          { path: 'client/src/services/bookApi.js', add: 12, del: 2, diff: '+ headers: { Authorization: `Bearer ${token}` }' },
        ],
      },
      {
        id: 'c11', hash: '73ed1a85b60c8e2d4a3f1b7c9d2e5a0f8b1c3d6e', shortHash: '73ed1a8',
        lane: 1, branch: 'feature/auth-jwt', parents: ['c09'], isMerge: false,
        author: 'Bilal Ahmed', date: '2026-11-08', time: '13:20',
        message: 'feat(auth): implement JWT signing, bcrypt hashing, and requireAuth',
        explanation: {
          whatChanged: 'Added User model with bcrypt pre-save hook, /auth routes, and JWT verification middleware.',
          technicalImpact: 'Adds cryptographic password hashing and stateless token verification.',
          potentialImpact: 'Requires JWT_SECRET environment variable at runtime.',
          whyStated: 'Needed stateless authentication compatible with the React SPA.',
          truncatedNote: null,
        },
        files: [
          { path: 'server/models/User.js', add: 36, del: 0, diff: '+ UserSchema.pre("save", hashPassword);' },
          { path: 'server/middleware/requireAuth.js', add: 39, del: 0, diff: '+ export function requireAuth(req, res, next) { ... }' },
        ],
      },
      {
        id: 'c09', hash: '62dc0f74a59b7d1c3e2a0f6b8c1d4e9a7b0c2d5f', shortHash: '62dc0f7',
        lane: 0, branch: 'main', parents: ['c08'], isMerge: false,
        author: 'Joseph DoUrden', date: '2026-11-05', time: '16:00',
        message: 'feat(catalog): add category filter pills and BookCard price badge',
        explanation: {
          whatChanged: 'Added formatted price badges to BookCard and client-side category filtering to CatalogPage.',
          technicalImpact: 'Improves catalog browsing without changing backend endpoints.',
          potentialImpact: 'UI-only change confined to BookCard and CatalogPage.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'client/src/components/BookCard.jsx', add: 26, del: 6, diff: '+ <span className="price">${book.price.toFixed(2)}</span>' },
          { path: 'client/src/pages/CatalogPage.jsx', add: 31, del: 5, diff: '+ const filtered = books.filter(b => !cat || b.category === cat);' },
        ],
      },
      {
        id: 'c08', hash: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b', shortHash: '1a2b3c4',
        lane: 0, branch: 'main', parents: [], isMerge: false,
        author: 'Joseph DoUrden', date: '2026-11-01', time: '09:00',
        message: 'Initial commit: Express server, MongoDB connection, and React Vite scaffold',
        explanation: {
          whatChanged: 'Bootstrapped Express server entry point, MongoDB connection helper, Book schema, and React Vite client.',
          technicalImpact: 'Establishes core monorepo directory layout (server/ and client/).',
          potentialImpact: 'Root commit; foundation for all subsequent modules.',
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
        id: 'server/models', name: 'server/models', pkg: 'server', x: 130, y: 230,
        files: ['server/models/Book.js', 'server/models/User.js', 'server/models/Order.js'],
        dependsOn: [],
        imports: ['mongoose', 'bcryptjs'],
        estMinutes: 10,
        responsibility: 'Defines MongoDB Mongoose schemas (Book, User, Order). Zero internal dependencies—ideal foundational module to study first.',
      },
      {
        id: 'server/middleware', name: 'server/middleware', pkg: 'server', x: 330, y: 110,
        files: ['server/middleware/requireAuth.js', 'server/middleware/errorHandler.js'],
        dependsOn: ['server/models'],
        imports: ['jsonwebtoken', '../models/User'],
        estMinutes: 8,
        responsibility: 'Verifies JWT Bearer tokens on protected routes and standardizes Express error responses.',
      },
      {
        id: 'server/routes', name: 'server/routes', pkg: 'server', x: 330, y: 345,
        files: ['server/routes/books.js', 'server/routes/auth.js', 'server/routes/orders.js'],
        dependsOn: ['server/models', 'server/middleware'],
        imports: ['express', '../models/Book', '../models/Order', '../middleware/requireAuth'],
        estMinutes: 15,
        responsibility: 'Exposes REST API endpoints for catalog pagination, authentication, and order checkout.',
      },
      {
        id: 'client/src/services', name: 'client/src/services', pkg: 'client', x: 540, y: 230,
        files: ['client/src/services/bookApi.js', 'client/src/services/orderApi.js'],
        dependsOn: ['server/routes'],
        imports: ['axios', 'REST /books, /auth, /orders'],
        estMinutes: 8,
        responsibility: 'HTTP client wrappers communicating with Express routes and attaching JWT Authorization headers.',
      },
      {
        id: 'client/src/components', name: 'client/src/components', pkg: 'client', x: 720, y: 110,
        files: ['client/src/components/BookCard.jsx', 'client/src/components/Navbar.jsx'],
        dependsOn: [],
        imports: ['react'],
        estMinutes: 10,
        responsibility: 'Reusable presentational React UI cards and navigation elements.',
      },
      {
        id: 'client/src/pages', name: 'client/src/pages', pkg: 'client', x: 720, y: 345,
        files: ['client/src/pages/CatalogPage.jsx', 'client/src/pages/CartPage.jsx', 'client/src/pages/LoginPage.jsx'],
        dependsOn: ['client/src/services', 'client/src/components'],
        imports: ['../services/bookApi', '../services/orderApi', '../components/BookCard'],
        estMinutes: 14,
        responsibility: 'Top-level React views composing services and components for browsing, login, and checkout.',
      },
    ],
    activityOverTime: [
      { date: 'Nov 01', commits: 1 },
      { date: 'Nov 05', commits: 1 },
      { date: 'Nov 08', commits: 1 },
      { date: 'Nov 09', commits: 1 },
      { date: 'Nov 10', commits: 1 },
      { date: 'Nov 12', commits: 1 },
      { date: 'Nov 13', commits: 1 },
      { date: 'Nov 14', commits: 1 },
      { date: 'Nov 17', commits: 2 },
      { date: 'Nov 18', commits: 1 },
    ],
    hotspots: [
      { file: 'server/routes/books.js', changes: 7, module: 'server/routes' },
      { file: 'client/src/pages/CatalogPage.jsx', changes: 6, module: 'client/src/pages' },
      { file: 'client/src/services/bookApi.js', changes: 5, module: 'client/src/services' },
      { file: 'server/routes/orders.js', changes: 4, module: 'server/routes' },
      { file: 'server/middleware/requireAuth.js', changes: 3, module: 'server/middleware' },
    ],
    cochanges: [
      { a: 'server/routes/books.js', b: 'client/src/pages/CatalogPage.jsx', pct: 86 },
      { a: 'server/routes/orders.js', b: 'client/src/services/orderApi.js', pct: 75 },
      { a: 'server/routes/auth.js', b: 'server/middleware/requireAuth.js', pct: 67 },
    ],
    contributors: [
      { name: 'Joseph DoUrden', commits: 5, share: 45, modules: ['server/routes', 'server/models'], busRisk: 'High: sole reviewer on main merges' },
      { name: 'Bilal Ahmed', commits: 3, share: 27, modules: ['server/middleware', 'client/src/services'], busRisk: 'Single-owner risk on server/middleware' },
      { name: 'Amina Tariq', commits: 3, share: 28, modules: ['client/src/pages', 'server/routes/orders.js'], busRisk: 'Sole author of checkout & recommendations' },
    ],
    insights: [
      { title: 'High Coupling in Catalog', detail: 'server/routes/books.js and CatalogPage.jsx changed together in 86% of catalog commits.', ref: 'f4b8c10' },
      { title: 'Unmerged Experiment', detail: 'experiment/recommendations has 1 unmerged commit (e91f4a2) waiting for review.', ref: 'e91f4a2' },
      { title: 'Zero-Dependency Entry Point', detail: 'Start onboarding with server/models and client/src/components before reading routes.', ref: 'server/models' },
    ],
  },

  'https://github.com/upstash/jstack': {
    id: 'upstash-jstack',
    name: 'jstack',
    owner: 'upstash',
    fullName: 'upstash/jstack',
    url: 'https://github.com/upstash/jstack',
    defaultBranch: 'main',
    primaryLanguage: 'TypeScript',
    sizeMB: '6.2 MB',
    filesAnalyzed: 58,
    lastAnalyzed: 'Just now',
    isSample: true,
    branches: [
      { name: 'main', tip: 'j06', merged: true, commitsCount: 3 },
      { name: 'feat/edge-websockets', tip: 'j05', merged: true, commitsCount: 1 },
      { name: 'fix/type-inference', tip: 'j04', merged: true, commitsCount: 1 },
    ],
    commits: [
      {
        id: 'j06', hash: 'a91d20f8b4e3c1a2d5f6078912ab34cd56ef7890', shortHash: 'a91d20f',
        lane: 0, branch: 'main', parents: ['j03', 'j05'], isMerge: true, mergedBranch: 'feat/edge-websockets',
        author: 'Josh Tried Coding', date: '2026-11-16', time: '14:20',
        message: 'Merge pull request #42 from feat/edge-websockets',
        explanation: {
          whatChanged: 'Merged Upstash Redis-backed edge WebSocket pub/sub into core JStack router.',
          technicalImpact: 'Enables serverless real-time event broadcasting without stateful Node servers.',
          potentialImpact: 'Adds Redis pub/sub configuration option to packages/jstack/src/io.ts.',
          whyStated: 'Allows serverless Next.js deployments to broadcast real-time events without stateful Node servers.',
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack/src/io.ts', add: 118, del: 12, diff: '+ export class EdgeSocketAdapter {\n+   async emit(room: string, data: unknown) {\n+     await this.redis.publish(room, JSON.stringify(data));\n+   }\n+ }' },
        ],
      },
      {
        id: 'j05', hash: 'b82c19e7a3d2b0f1c4e5968701ba23dc45fe6789', shortHash: 'b82c19e',
        lane: 1, branch: 'feat/edge-websockets', parents: ['j03'], isMerge: false,
        author: 'Josh Tried Coding', date: '2026-11-15', time: '19:05',
        message: 'feat(ws): add EdgeSocketAdapter with Upstash Redis pub/sub',
        explanation: {
          whatChanged: 'Implemented EdgeSocketAdapter and room subscription helpers in packages/jstack/src/io.ts.',
          technicalImpact: 'Decouples WebSocket message delivery via Upstash Redis channels.',
          potentialImpact: 'Requires UPSTASH_REDIS_REST_URL when WebSocket mode is enabled.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack/src/io.ts', add: 118, del: 12, diff: '+ await this.redis.publish(room, JSON.stringify(data));' },
        ],
      },
      {
        id: 'j03', hash: 'c73b08d692c1a9e0b3d4857690a912cb34ed5678', shortHash: 'c73b08d',
        lane: 0, branch: 'main', parents: ['j02', 'j04'], isMerge: true, mergedBranch: 'fix/type-inference',
        author: 'Enes Tufekci', date: '2026-11-12', time: '10:40',
        message: 'Merge branch fix/type-inference into main',
        explanation: {
          whatChanged: 'Merged strict Zod output type inference fixes for nested RPC procedures.',
          technicalImpact: 'Preserves literal union types across end-to-end TypeScript RPC calls.',
          potentialImpact: 'Improves type-checking strictness for consumers of InferRouterOutputs.',
          whyStated: 'Fixes TypeScript collapsing deeply nested router responses to any.',
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack-shared/src/types.ts', add: 28, del: 14, diff: '+ export type InferRouterOutputs<T> = { [K in keyof T]: UnwrapPromise<T[K]> };' },
        ],
      },
      {
        id: 'j04', hash: 'd64a97c581b098d9a2c3746589f801ba23dc4567', shortHash: 'd64a97c',
        lane: 2, branch: 'fix/type-inference', parents: ['j02'], isMerge: false,
        author: 'Enes Tufekci', date: '2026-11-11', time: '16:15',
        message: 'fix(types): preserve literal union types in InferRouterOutputs',
        explanation: {
          whatChanged: 'Refined conditional type inference in packages/jstack-shared/src/types.ts.',
          technicalImpact: 'Prevents premature widening of return types in nested routers.',
          potentialImpact: 'Type-level change only; zero runtime overhead.',
          whyStated: null,
          truncatedNote: null,
        },
        files: [
          { path: 'packages/jstack-shared/src/types.ts', add: 28, del: 14, diff: '+ type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;' },
        ],
      },
      {
        id: 'j02', hash: 'f44875a3699e76b780a1524367d689f801ba2345', shortHash: 'f44875a',
        lane: 0, branch: 'main', parents: [], isMerge: false,
        author: 'Josh Tried Coding', date: '2026-11-01', time: '08:00',
        message: 'Initial commit: JStack monorepo setup with Hono RPC core',
        explanation: {
          whatChanged: 'Created monorepo workspace with packages/jstack, packages/jstack-shared, cli, and docs.',
          technicalImpact: 'Establishes Turborepo package boundaries and Hono RPC entry point.',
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
        id: 'packages/jstack-shared', name: 'packages/jstack-shared', pkg: 'packages', x: 160, y: 230,
        files: ['packages/jstack-shared/src/types.ts'],
        dependsOn: [],
        imports: ['zod'],
        estMinutes: 10,
        responsibility: 'Shared TypeScript utility types and serialization helpers used across all packages.',
      },
      {
        id: 'packages/jstack', name: 'packages/jstack', pkg: 'packages', x: 420, y: 230,
        files: ['packages/jstack/src/index.ts', 'packages/jstack/src/io.ts'],
        dependsOn: ['packages/jstack-shared'],
        imports: ['hono', '@upstash/redis', 'jstack-shared'],
        estMinutes: 18,
        responsibility: 'Core Hono-powered RPC router, middleware pipeline, and EdgeSocketAdapter.',
      },
      {
        id: 'cli', name: 'cli', pkg: 'apps', x: 680, y: 125,
        files: ['cli/src/index.ts'],
        dependsOn: ['packages/jstack'],
        imports: ['jstack', 'commander'],
        estMinutes: 8,
        responsibility: 'Interactive create-jstack CLI scaffolder for new full-stack projects.',
      },
      {
        id: 'docs', name: 'docs', pkg: 'apps', x: 680, y: 335,
        files: ['docs/getting-started.mdx', 'docs/websockets.mdx'],
        dependsOn: ['packages/jstack'],
        imports: ['jstack'],
        estMinutes: 6,
        responsibility: 'MDX documentation and runnable examples referencing core JStack APIs.',
      },
    ],
    activityOverTime: [
      { date: 'Nov 01', commits: 1 },
      { date: 'Nov 11', commits: 1 },
      { date: 'Nov 12', commits: 1 },
      { date: 'Nov 15', commits: 1 },
      { date: 'Nov 16', commits: 1 },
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
      { name: 'Enes Tufekci', commits: 2, share: 40, modules: ['packages/jstack-shared'], busRisk: 'Single-owner risk on type inference utilities' },
    ],
    insights: [
      { title: 'Clean Monorepo Spine', detail: 'packages/jstack-shared is the sole zero-dependency root consumed by core, CLI, and docs.', ref: 'packages/jstack-shared' },
      { title: 'Edge WebSocket Launch', detail: 'PR #42 (a91d20f) introduced Redis-backed edge pub/sub in packages/jstack/src/io.ts.', ref: 'a91d20f' },
    ],
  },
};

/* ============================================================================
   3. REUSABLE UI & MOTION PRIMITIVES (LIGHT PINK THEME)
   ============================================================================ */
function RepoMindLogo({ size = 28, animated = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="1.5" y="1.5" width="33" height="33" rx="9" fill="#FFFFFF" stroke="rgba(219,39,119,0.28)" strokeWidth="1.5" />
      <path
        d="M11 25 C11 18, 18 18, 18 11 M18 11 C18 18, 25 18, 25 25 M11 25 L25 25"
        stroke="url(#rmLightGrad)"
        strokeWidth="2.1"
        strokeLinecap="round"
        className={animated ? 'anim-draw' : ''}
      />
      <circle cx="18" cy="11" r="3.2" fill="#DB2777" />
      <circle cx="11" cy="25" r="3" fill="#7C3AED" />
      <circle cx="25" cy="25" r="3" fill="#0284C7" />
      <defs>
        <linearGradient id="rmLightGrad" x1="11" y1="11" x2="25" y2="25" gradientUnits="userSpaceOnUse">
          <stop stopColor="#DB2777" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function AnimatedCounter({ value, suffix = '', reducedMotion = false }) {
  const numeric = parseFloat(value);
  const isNum = !Number.isNaN(numeric);
  const [display, setDisplay] = useState(isNum && !reducedMotion ? 0 : value);

  useEffect(() => {
    if (!isNum || reducedMotion) {
      setDisplay(value);
      return;
    }
    let start = null;
    const duration = 700;
    let raf;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = numeric % 1 !== 0 ? (numeric * eased).toFixed(1) : Math.round(numeric * eased);
      setDisplay(cur);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, isNum, numeric, reducedMotion]);

  return <span>{display}{suffix}</span>;
}

function SplitHeadline({ lines }) {
  let charIndex = 0;
  return (
    <>
      {lines.map((line, li) => (
        <span
          key={li}
          className={`block ${
            li === 1
              ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#DB2777] via-[#9333EA] to-[#7C3AED]'
              : 'text-[#1F161B]'
          }`}
        >
          {line.split('').map((ch, ci) => {
            const delay = (charIndex++) * 26;
            return (
              <span key={ci} className="anim-char" style={{ animationDelay: `${delay}ms` }}>
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            );
          })}
        </span>
      ))}
    </>
  );
}

function DiffBlock({ diff }) {
  const lines = (diff || '').split('\n');
  return (
    <div className="p-2.5 bg-[#FFF7F9] border-t border-[#BE185D]/12 font-mono-code text-[11px] overflow-x-auto space-y-0.5">
      {lines.map((line, idx) => {
        const isAdd = line.trim().startsWith('+');
        const isDel = line.trim().startsWith('-');
        return (
          <div
            key={idx}
            className={`px-2 py-0.5 rounded whitespace-pre ${
              isAdd
                ? 'bg-[#ECFDF5] text-[#059669]'
                : isDel
                ? 'bg-[#FFF1F2] text-[#E11D48]'
                : 'text-[#6B5460]'
            }`}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
   4. LIVING HERO ARCHITECTURE VISUALIZATION (LIGHT PINK CURSOR-REACTIVE SVG)
   ============================================================================ */
function HeroArchitectureVisual() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * 16, y: ny * 12 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className="relative w-full h-[380px] sm:h-[440px] lg:h-[500px] rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/15 overflow-hidden shadow-[0_18px_45px_-15px_rgba(190,24,93,0.14)]"
    >
      {/* Subtle blush dot grid */}
      <div
        className="absolute inset-0 opacity-60 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(219,39,119,0.18) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <svg
        viewBox="0 0 600 440"
        className="w-full h-full relative z-10 transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
        role="img"
        aria-label="Live interactive repository graph visualization"
      >
        <defs>
          <radialGradient id="lightCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DB2777" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#DB2777" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="300" cy="220" r="150" fill="url(#lightCoreGlow)" />

        {/* Animated Branch & Dependency Paths */}
        <path d="M 85 220 C 155 220, 170 115, 295 115" fill="none" stroke="#7C3AED" strokeWidth="2.2" className="anim-draw" />
        <path d="M 85 220 C 165 220, 195 220, 300 220" fill="none" stroke="#DB2777" strokeWidth="2.6" className="anim-draw" />
        <path d="M 85 220 C 155 220, 175 325, 295 325" fill="none" stroke="#059669" strokeWidth="2.2" className="anim-draw" />

        <path d="M 300 115 C 390 115, 420 170, 515 170" fill="none" stroke="#7C3AED" strokeWidth="1.9" className="anim-dash-flow" />
        <path d="M 300 220 C 390 220, 420 170, 515 170" fill="none" stroke="#DB2777" strokeWidth="2.1" className="anim-dash-flow" />
        <path d="M 300 220 C 390 220, 420 295, 515 295" fill="none" stroke="#0284C7" strokeWidth="1.9" className="anim-dash-flow" />
        <path d="M 300 325 C 390 325, 420 295, 515 295" fill="none" stroke="#059669" strokeWidth="1.9" className="anim-dash-flow" />

        {/* Root Commit Node */}
        <g transform="translate(85, 220)">
          <circle r="18" fill="#FFFFFF" stroke="#DB2777" strokeWidth="2.2" />
          <circle r="6" fill="#DB2777" />
          <text y="34" textAnchor="middle" fill="#6B5460" fontSize="10" className="font-mono-code">1a2b3c4 · main</text>
        </g>

        {/* Central Repository Intelligence Node */}
        <g transform="translate(300, 220)">
          <circle r="34" fill="#DB2777" opacity="0.16" className="anim-pulse-ring" />
          <rect x="-58" y="-22" width="116" height="44" rx="12" fill="#FFFFFF" stroke="#DB2777" strokeWidth="2.2" />
          <text y="-2" textAnchor="middle" fill="#1F161B" fontSize="11" fontWeight="700" className="font-mono-code">RepoMind Core</text>
          <text y="13" textAnchor="middle" fill="#DB2777" fontSize="9.5" className="font-mono-code">DAG + AST Graph</text>
        </g>

        {/* Feature Branch Node */}
        <g transform="translate(295, 115)">
          <rect x="-58" y="-18" width="116" height="36" rx="10" fill="#FDF0F4" stroke="#7C3AED" strokeWidth="1.6" />
          <text y="4" textAnchor="middle" fill="#1F161B" fontSize="10.5" fontWeight="600" className="font-mono-code">feature/auth-jwt</text>
        </g>

        {/* Checkout Branch Node */}
        <g transform="translate(295, 325)">
          <rect x="-64" y="-18" width="128" height="36" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth="1.6" />
          <text y="4" textAnchor="middle" fill="#1F161B" fontSize="10.5" fontWeight="600" className="font-mono-code">feature/checkout</text>
        </g>

        {/* Output Module Nodes */}
        <g transform="translate(515, 170)">
          <rect x="-54" y="-19" width="108" height="38" rx="10" fill="#FFFFFF" stroke="rgba(190,24,93,0.25)" strokeWidth="1.5" />
          <text y="-2" textAnchor="middle" fill="#1F161B" fontSize="10" fontWeight="600" className="font-mono-code">server/routes</text>
          <text y="11" textAnchor="middle" fill="#6B5460" fontSize="8.5" className="font-mono-code">3 files · 2 deps</text>
        </g>

        <g transform="translate(515, 295)">
          <rect x="-54" y="-19" width="108" height="38" rx="10" fill="#FFFFFF" stroke="rgba(2,132,199,0.3)" strokeWidth="1.5" />
          <text y="-2" textAnchor="middle" fill="#1F161B" fontSize="10" fontWeight="600" className="font-mono-code">client/pages</text>
          <text y="11" textAnchor="middle" fill="#6B5460" fontSize="8.5" className="font-mono-code">3 files · 2 deps</text>
        </g>
      </svg>

      {/* Subtle status badge */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono-code text-[#6B5460] px-3 py-2 rounded-lg bg-[#FFF7F9]/90 border border-[#BE185D]/12">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#DB2777]" />
          Live Architecture Preview
        </span>
        <span>Move cursor to tilt graph</span>
      </div>
    </div>
  );
}

/* ============================================================================
   5. SIGNATURE HERO-TO-WORKSPACE TRANSITION OVERLAY (LIGHT PINK)
   ============================================================================ */
const PIPELINE_STAGES = [
  'Connecting to GitHub...',
  'Retrieving repository data...',
  'Analyzing Git history...',
  'Discovering branches...',
  'Mapping dependencies...',
  'Preparing repository insights...',
];

function InspectionTransitionOverlay({ stageIndex, repoUrl }) {
  const pct = Math.round(((stageIndex + 1) / PIPELINE_STAGES.length) * 100);
  return (
    <div className="fixed inset-0 z-50 bg-[#FFF7F9]/95 backdrop-blur-md flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/20 p-8 text-center shadow-[0_20px_50px_-15px_rgba(190,24,93,0.18)]">
        <div className="mx-auto w-16 h-16 flex items-center justify-center mb-5 relative">
          <span className="absolute inset-0 rounded-full bg-[#DB2777]/15 anim-pulse-ring" />
          <RepoMindLogo size={52} animated />
        </div>
        <div className="text-xs font-mono-code uppercase tracking-widest text-[#DB2777] mb-2">
          Initializing Workspace
        </div>
        <h2 className="font-display text-xl font-bold text-[#1F161B] truncate mb-1">
          {repoUrl.replace('https://github.com/', '')}
        </h2>
        <p className="text-sm text-[#6B5460] h-5 mb-6">
          {PIPELINE_STAGES[Math.min(stageIndex, PIPELINE_STAGES.length - 1)]}
        </p>

        <div className="w-full h-2 rounded-full bg-[#FDF0F4] overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-[#DB2777] to-[#7C3AED] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-mono-code text-[#6B5460]">
          <span>Stage {Math.min(stageIndex + 1, PIPELINE_STAGES.length)} / {PIPELINE_STAGES.length}</span>
          <span className="text-[#DB2777] font-semibold">{pct}%</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   6. MAIN APPLICATION COMPONENT
   ============================================================================ */
export default function App() {
  const [experience, setExperience] = useState('landing');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionStage, setTransitionStage] = useState(0);

  const [repoInput, setRepoInput] = useState('https://github.com/JosephDoUrden/Book-Store-Project');
  const [repoError, setRepoError] = useState(null);
  const [repo, setRepo] = useState(SAMPLE_REPOS['https://github.com/JosephDoUrden/Book-Store-Project']);
  const [backendConfig, setBackendConfig] = useState({ useLive: false, baseUrl: 'http://localhost:8000' });
  const [healthStatus, setHealthStatus] = useState(null);

  const [reducedMotion, setReducedMotion] = useState(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [scrolled, setScrolled] = useState(false);
  const [activeLandingSection, setActiveLandingSection] = useState('product');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [activeView, setActiveView] = useState('overview');

  // Commit Explorer
  const [selectedCommitId, setSelectedCommitId] = useState('c18');
  const [commitSearch, setCommitSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [authorFilter, setAuthorFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [mergesOnly, setMergesOnly] = useState(false);
  const [rangeMode, setRangeMode] = useState(false);
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [dagZoom, setDagZoom] = useState(1);
  const [expandedDiffs, setExpandedDiffs] = useState({});

  // Dependency Map
  const [selectedModuleId, setSelectedModuleId] = useState('server/routes');
  const [hoveredModuleId, setHoveredModuleId] = useState(null);
  const [depSearch, setDepSearch] = useState('');
  const [depZoom, setDepZoom] = useState(1);
  const [depLayout, setDepLayout] = useState('layered');

  // AI Chat
  const [conversations, setConversations] = useState([
    { id: 'conv-1', title: 'Architecture & Auth Audit', messages: [] },
  ]);
  const [activeConvId, setActiveConvId] = useState('conv-1');
  const [chatInput, setChatInput] = useState('');
  const [chatScope, setChatScope] = useState('global');
  const [isStreaming, setIsStreaming] = useState(false);

  // Onboarding, Impact, Analytics
  const [completedSteps, setCompletedSteps] = useState({});
  const [impactTargetId, setImpactTargetId] = useState('server/models');
  const [analyticsAuthor, setAnalyticsAuthor] = useState('ALL');
  const [analyticsModule, setAnalyticsModule] = useState('ALL');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const copyToClipboard = useCallback((text, label = 'Copied') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    notify(`${label}: ${text.slice(0, 12)}`);
  }, [notify]);

  useEffect(() => {
    if (experience !== 'landing') return;
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const ids = ['product', 'features', 'how-it-works', 'technology'];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160 && rect.bottom >= 160) {
            setActiveLandingSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [experience]);

  useEffect(() => {
    setConversations([{
      id: 'conv-1',
      title: `${repo.name} Investigation`,
      messages: [{
        id: 'm-welcome',
        role: 'assistant',
        text: `Indexed ${repo.commits.length} commits, ${repo.branches.length} branches, and ${repo.modules.length} modules in ${repo.fullName}. Ask any question—every answer cites real commits or files, and explicitly states when information is missing.`,
        evidence: [],
      }],
    }]);
    setActiveConvId('conv-1');
    setSelectedCommitId(repo.commits[0]?.id || '');
    setSelectedModuleId(repo.modules[0]?.id || '');
    setImpactTargetId(repo.modules[0]?.id || '');
    setCompletedSteps({});
    setRangeStart(null);
    setRangeEnd(null);
    setRangeMode(false);
  }, [repo]);

  const inspectRepository = async (urlToLoad, targetView = 'overview') => {
    const trimmed = (urlToLoad || '').trim().replace(/\/$/, '');
    setRepoError(null);

    if (trimmed === 'err:invalid' || !/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/.test(trimmed)) {
      setRepoError({
        title: 'Invalid GitHub URL',
        detail: 'Please enter a valid public repository URL (e.g., https://github.com/owner/repository).',
      });
      return;
    }
    if (trimmed.includes('private-404')) {
      setRepoError({
        title: 'Repository Inaccessible (404)',
        detail: 'This repository is private or does not exist. RepoMind requires a public GitHub repository.',
      });
      return;
    }
    if (trimmed.includes('empty-repo')) {
      setRepoError({
        title: 'Empty Repository',
        detail: '0 commits were found on the default branch. There is no Git history to analyze.',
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

    setIsTransitioning(true);
    setTransitionStage(0);

    if (backendConfig.useLive) {
      try {
        setTransitionStage(1);
        const res = await fetch(`${backendConfig.baseUrl}/api/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ repoUrl: trimmed }),
        });
        if (!res.ok) throw new Error(`Backend responded with HTTP ${res.status}`);
        setTransitionStage(4);
        const data = await res.json();
        setTransitionStage(5);
        setRepo({ ...data, isSample: false });
        setExperience('workspace');
        setActiveView(targetView);
        setSwitchModalOpen(false);
        notify(`Loaded live repo: ${data.fullName || trimmed}`);
      } catch (err) {
        setRepoError({
          title: 'Live Backend Unreachable',
          detail: `${err.message}. Check your backend URL in Settings or switch to Sample Mode.`,
        });
      } finally {
        setIsTransitioning(false);
      }
      return;
    }

    const stepDelay = reducedMotion ? 40 : 220;
    for (let i = 0; i < PIPELINE_STAGES.length; i++) {
      setTransitionStage(i);
      await new Promise((r) => setTimeout(r, stepDelay));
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

    setRepo(nextRepo);
    setExperience('workspace');
    setActiveView(targetView);
    setSwitchModalOpen(false);
    setIsTransitioning(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    notify(`Workspace ready: ${nextRepo.fullName}`);
  };

  /* Derived Data */
  const filteredCommits = useMemo(() => {
    const q = commitSearch.trim().toLowerCase();
    return repo.commits.filter((c) => {
      if (branchFilter !== 'ALL' && c.branch !== branchFilter) return false;
      if (authorFilter !== 'ALL' && c.author !== authorFilter) return false;
      if (dateFilter !== 'ALL' && c.date !== dateFilter) return false;
      if (mergesOnly && !c.isMerge) return false;
      if (q) {
        const hay = `${c.hash} ${c.message} ${c.author} ${c.files.map((f) => f.path).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [repo.commits, branchFilter, authorFilter, dateFilter, mergesOnly, commitSearch]);

  const selectedCommit = useMemo(
    () => repo.commits.find((c) => c.id === selectedCommitId) || repo.commits[0],
    [repo.commits, selectedCommitId]
  );

  const rangeCommits = useMemo(() => {
    if (!rangeMode || !rangeStart || !rangeEnd) return [];
    const i1 = repo.commits.findIndex((c) => c.id === rangeStart);
    const i2 = repo.commits.findIndex((c) => c.id === rangeEnd);
    if (i1 === -1 || i2 === -1) return [];
    return repo.commits.slice(Math.min(i1, i2), Math.max(i1, i2) + 1);
  }, [repo.commits, rangeMode, rangeStart, rangeEnd]);

  const selectedModule = useMemo(
    () => repo.modules.find((m) => m.id === selectedModuleId) || repo.modules[0],
    [repo.modules, selectedModuleId]
  );

  const onboardingSteps = useMemo(
    () => [...repo.modules].sort((a, b) => a.dependsOn.length - b.dependsOn.length),
    [repo.modules]
  );

  const impactAnalysis = useMemo(() => {
    const target = repo.modules.find((m) => m.id === impactTargetId) || repo.modules[0];
    if (!target) return { target: null, direct: [], transitive: [], potential: [] };

    const direct = repo.modules.filter((m) => m.dependsOn.includes(target.id));
    const directIds = new Set(direct.map((m) => m.id));
    const transitive = repo.modules.filter(
      (m) => m.id !== target.id && !directIds.has(m.id) && m.dependsOn.some((d) => directIds.has(d))
    );
    const transIds = new Set(transitive.map((m) => m.id));
    const potential = repo.modules.filter(
      (m) => m.id !== target.id && !directIds.has(m.id) && !transIds.has(m.id) && m.pkg === target.pkg
    );
    return { target, direct, transitive, potential };
  }, [repo.modules, impactTargetId]);

  /* Grounded AI Chatbot Engine */
  const activeConversation = conversations.find((c) => c.id === activeConvId) || conversations[0];

  const generateGroundedReply = (question) => {
    const q = question.toLowerCase();

    if ((q.includes('mongodb') && q.includes('postgres')) || (q.includes('hono') && q.includes('express'))) {
      const rootCommit = repo.commits[repo.commits.length - 1];
      return {
        text: `The repository does not contain enough information to answer why this database/framework was chosen over alternatives. Its initial setup appears in commit ${rootCommit.shortHash}, with no architectural rationale recorded in commit messages.`,
        evidence: [{ type: 'commit', id: rootCommit.id, label: `${rootCommit.shortHash} · Initial setup` }],
      };
    }

    if (q.includes('architecture') || q.includes('overview')) {
      return {
        text: `${repo.fullName} is organized into ${repo.modules.length} top-level modules (${repo.modules.map((m) => m.name).join(', ')}). Foundational zero-dependency modules sit at the base (${onboardingSteps[0]?.name}), while UI/CLI layers consume them downstream.`,
        evidence: repo.modules.slice(0, 3).map((m) => ({ type: 'module', id: m.id, label: m.name })),
      };
    }

    if (q.includes('auth') || q.includes('jwt')) {
      const c = repo.commits.find((x) => x.message.toLowerCase().includes('jwt') || x.message.toLowerCase().includes('auth')) || repo.commits[0];
      return {
        text: `Authentication was introduced by ${c.author} on ${c.date} in commit ${c.shortHash} ("${c.message}"). ${c.explanation.whatChanged}`,
        evidence: [
          { type: 'commit', id: c.id, label: `${c.shortHash} · ${c.author}` },
          ...c.files.map((f) => ({ type: 'commit', id: c.id, label: f.path })),
        ],
      };
    }

    if (q.includes('websocket') || q.includes('edge')) {
      const c = repo.commits.find((x) => x.message.toLowerCase().includes('ws') || x.message.toLowerCase().includes('websocket')) || repo.commits[0];
      return {
        text: `Edge WebSockets were added by ${c.author} on ${c.date} in ${c.shortHash}. ${c.explanation.whatChanged}`,
        evidence: [{ type: 'commit', id: c.id, label: `${c.shortHash} · packages/jstack/src/io.ts` }],
      };
    }

    if (q.includes('depend') || q.includes('modify') || q.includes('break')) {
      const mod = repo.modules.find((m) => q.includes(m.name.toLowerCase())) || selectedModule;
      const dependents = repo.modules.filter((m) => m.dependsOn.includes(mod.id));
      return {
        text: dependents.length
          ? `${dependents.length} module(s) directly depend on ${mod.name}: ${dependents.map((d) => d.name).join(', ')}. Modifying exported interfaces in ${mod.name} may require updates in those downstream modules.`
          : `${mod.name} has no downstream dependents in the default branch. ${mod.responsibility}`,
        evidence: [
          { type: 'module', id: mod.id, label: mod.name },
          ...dependents.map((d) => ({ type: 'module', id: d.id, label: `dependent: ${d.name}` })),
        ],
      };
    }

    const latest = repo.commits[0];
    return {
      text: `Searched ${repo.commits.length} commits and ${repo.modules.length} modules in ${repo.fullName} (Scope: ${chatScope}). The most recent commit is ${latest.shortHash} by ${latest.author} on ${latest.date}: "${latest.message}".`,
      evidence: [{ type: 'commit', id: latest.id, label: `${latest.shortHash} · ${latest.branch}` }],
    };
  };

  const sendChatMessage = async (textToSend) => {
    const trimmed = (textToSend || chatInput).trim();
    if (!trimmed || isStreaming) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed, evidence: [] };
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConvId ? { ...c, messages: [...c.messages, userMsg] } : c))
    );
    setChatInput('');
    setIsStreaming(true);

    let reply;
    if (backendConfig.useLive) {
      try {
        const res = await fetch(`${backendConfig.baseUrl}/api/ask`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            repoId: repo.id,
            question: trimmed,
            scope: { type: chatScope, commitId: selectedCommitId, moduleId: selectedModuleId },
          }),
        });
        const data = await res.json();
        reply = { text: data.answer || 'No response from backend.', evidence: data.citations || [] };
      } catch (err) {
        const fallback = generateGroundedReply(trimmed);
        reply = {
          text: `Live backend unreachable (${err.message}). Falling back to deterministic search:\n${fallback.text}`,
          evidence: fallback.evidence,
        };
      }
    } else {
      await new Promise((r) => setTimeout(r, reducedMotion ? 30 : 380));
      reply = generateGroundedReply(trimmed);
    }

    const botMsg = { id: `b-${Date.now()}`, role: 'assistant', text: reply.text, evidence: reply.evidence };
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConvId ? { ...c, messages: [...c.messages, botMsg] } : c))
    );
    setIsStreaming(false);
  };

  const handleCitationClick = (ev) => {
    if (ev.type === 'commit') {
      setActiveView('commits');
      setRangeMode(false);
      setSelectedCommitId(ev.id);
      notify(`Jumped to commit ${ev.label}`);
    } else if (ev.type === 'module') {
      setActiveView('dependencies');
      setSelectedModuleId(ev.id);
      notify(`Inspecting module ${ev.id}`);
    }
  };

  /* ==========================================================================
     RENDER: EXPERIENCE ONE — IMMERSIVE LIGHT-PINK LANDING PAGE
     ========================================================================== */
  if (experience === 'landing') {
    return (
      <div
        className={`min-h-screen bg-[#FFF7F9] text-[#1F161B] relative ${reducedMotion ? 'reduced-motion' : ''}`}
        style={{
          backgroundImage:
            'radial-gradient(circle at 12% 10%, rgba(252, 228, 236, 0.85) 0%, transparent 42%), radial-gradient(circle at 88% 18%, rgba(237, 233, 254, 0.65) 0%, transparent 40%)',
        }}
      >
        <style>{GLOBAL_STYLES}</style>

        {isTransitioning && (
          <InspectionTransitionOverlay stageIndex={transitionStage} repoUrl={repoInput} />
        )}

        {/* Minimal Floating Navigation Bar */}
        <header
          className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
            scrolled
              ? 'bg-[#FFF7F9]/85 backdrop-blur-md border-b border-[#BE185D]/12 py-3'
              : 'bg-transparent py-5'
          }`}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">
            <a href="#product" className="flex items-center gap-2.5">
              <RepoMindLogo size={32} animated={!reducedMotion} />
              <span className="font-display font-bold text-lg tracking-tight text-[#1F161B]">
                Repo<span className="text-[#DB2777]">Mind</span>
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-1 bg-[#FFFFFF]/85 border border-[#BE185D]/12 rounded-full px-2 py-1 shadow-sm">
              {[
                { id: 'product', label: 'Product' },
                { id: 'features', label: 'Features' },
                { id: 'how-it-works', label: 'How It Works' },
                { id: 'technology', label: 'Technology' },
              ].map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    activeLandingSection === item.id
                      ? 'bg-[#FCE4EC] text-[#DB2777] font-semibold'
                      : 'text-[#6B5460] hover:text-[#1F161B]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              <a
                href="https://github.com/JosephDoUrden/Book-Store-Project"
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5460] hover:text-[#1F161B] px-3 py-2"
              >
                <GitBranch className="w-3.5 h-3.5" /> GitHub
              </a>
              <button
                type="button"
                onClick={() => setSignInModalOpen(true)}
                className="hidden sm:inline-flex text-xs font-medium text-[#6B5460] hover:text-[#1F161B] px-3 py-2"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => inspectRepository(repoInput)}
                className="inline-flex items-center gap-1.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all shadow-md shadow-[#DB2777]/20"
              >
                Launch RepoMind <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section id="product" className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 px-5 sm:px-8 max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#BE185D]/15 text-xs font-mono-code text-[#DB2777] mb-6 shadow-sm anim-fade-up">
                <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                GitHub Repository Intelligence
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-extrabold tracking-tight leading-[1.04] mb-6">
                <SplitHeadline lines={['Your Codebase.', 'Understood.']} />
              </h1>

              <p className="text-base sm:text-lg text-[#6B5460] leading-relaxed max-w-xl mb-8 anim-fade-up" style={{ animationDelay: '220ms' }}>
                Explore Git history, visualize architecture, understand code changes, and ask AI anything about your repository.
              </p>

              {/* Interactive GitHub URL Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  inspectRepository(repoInput);
                }}
                className="anim-fade-up"
                style={{ animationDelay: '300ms' }}
              >
                <div className="flex flex-col sm:flex-row gap-2 p-2 rounded-xl bg-[#FFFFFF] border border-[#BE185D]/20 focus-within:border-[#DB2777] transition-colors shadow-[0_12px_32px_-12px_rgba(190,24,93,0.16)]">
                  <div className="flex items-center gap-2.5 flex-1 px-3 py-2">
                    <GitBranch className="w-4 h-4 text-[#DB2777] shrink-0" />
                    <input
                      type="url"
                      value={repoInput}
                      onChange={(e) => {
                        setRepoInput(e.target.value);
                        if (repoError) setRepoError(null);
                      }}
                      placeholder="https://github.com/username/repository"
                      aria-label="GitHub repository URL"
                      className="w-full bg-transparent text-sm font-mono-code text-[#1F161B] placeholder-[#6B5460]/60 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isTransitioning}
                    className="inline-flex items-center justify-center gap-2 bg-[#DB2777] hover:bg-[#BE185D] text-white font-semibold text-sm px-5 py-3 rounded-lg transition-all shrink-0 cursor-pointer shadow-sm"
                  >
                    {isTransitioning ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4 fill-current" />
                    )}
                    Inspect Repository
                  </button>
                </div>

                {repoError && (
                  <div className="mt-3 p-3 rounded-lg bg-[#FFF1F2] border border-[#E11D48]/30 text-xs text-[#9F1239] flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-[#E11D48]">{repoError.title}</strong>
                      <span>{repoError.detail}</span>
                    </div>
                  </div>
                )}
              </form>

              {/* Sample Repository Pills + Secondary CTA */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs anim-fade-up" style={{ animationDelay: '380ms' }}>
                <span className="text-[#6B5460]">Explore sample data:</span>
                {Object.values(SAMPLE_REPOS).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setRepoInput(s.url);
                      inspectRepository(s.url);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FCE4EC] border border-[#BE185D]/15 hover:border-[#DB2777]/35 font-mono-code text-[#1F161B] transition-colors shadow-xs"
                  >
                    {s.fullName} <span className="text-[#0284C7]">(Sample)</span>
                  </button>
                ))}
                <a
                  href="#features"
                  className="inline-flex items-center gap-1 text-[#DB2777] hover:text-[#BE185D] ml-1 font-semibold"
                >
                  Explore Features <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 anim-fade-up" style={{ animationDelay: '220ms' }}>
              <HeroArchitectureVisual />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-20 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#BE185D]/12">
          <div className="max-w-2xl mb-12">
            <div className="text-xs font-mono-code uppercase tracking-widest text-[#DB2777] mb-2">Capabilities</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F161B] mb-3">
              Understand Every Commit. Explore Every Connection.
            </h2>
            <p className="text-[#6B5460]">
              Built from real Git history and static module imports—never fabricated graphs or ungrounded guesses.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: GitCommit, color: 'text-[#DB2777] bg-[#FCE4EC]', title: 'Commit & Branch DAG', desc: 'True parent-child graph with merge commits, branch lanes, range summaries, and inline diffs.' },
              { icon: Layers, color: 'text-[#7C3AED] bg-[#EDE9FE]', title: 'Dependency Map', desc: 'Interactive architecture graph highlighting incoming sky-blue and outgoing violet links.' },
              { icon: MessageSquare, color: 'text-[#0284C7] bg-[#E0F2FE]', title: 'Grounded AI Assistant', desc: 'Answers with clickable commit hashes and file citations, refusing to invent unstated reasons.' },
              { icon: Zap, color: 'text-[#059669] bg-[#ECFDF5]', title: 'Impact & Onboarding', desc: 'Step-by-step topological learning paths, change impact graphs, and ownership analytics.' },
            ].map((f, i) => (
              <div key={i} className="p-6 rounded-2xl rm-card rm-card-hover transition-all">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-semibold text-base text-[#1F161B] mb-2">{f.title}</h3>
                <p className="text-sm text-[#6B5460] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#BE185D]/12">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Paste Any Public Repo', desc: 'RepoMind clones Git metadata, branches, and source files up to 50 MB and 100 commits/branch.' },
              { step: '02', title: 'Build Deterministic Graphs', desc: 'Commit DAGs and module dependency maps are constructed directly from Git objects and import statements.' },
              { step: '03', title: 'Investigate With Evidence', desc: 'Inspect commits, trace change impact, and ask RepoMind AI with clickable hash & file citations.' },
            ].map((s) => (
              <div key={s.step} className="p-6 rounded-2xl bg-[#FDF0F4] border border-[#BE185D]/12">
                <span className="font-mono-code text-xs font-semibold text-[#DB2777]">{s.step}</span>
                <h3 className="font-display font-semibold text-lg text-[#1F161B] mt-2 mb-2">{s.title}</h3>
                <p className="text-sm text-[#6B5460] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Technology Footer CTA */}
        <section id="technology" className="py-16 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#BE185D]/12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-xs font-mono-code font-semibold text-[#7C3AED] mb-1">READY FOR YOUR BACKEND</div>
            <p className="text-sm text-[#6B5460]">
              Connects to <code className="font-mono-code text-[#1F161B] bg-[#FDF0F4] px-1.5 py-0.5 rounded">/api/analyze</code>,{' '}
              <code className="font-mono-code text-[#1F161B] bg-[#FDF0F4] px-1.5 py-0.5 rounded">/api/explain-commit</code>, and{' '}
              <code className="font-mono-code text-[#1F161B] bg-[#FDF0F4] px-1.5 py-0.5 rounded">/api/ask</code> with deterministic fallback.
            </p>
          </div>
          <button
            type="button"
            onClick={() => inspectRepository(repoInput)}
            className="inline-flex items-center gap-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-semibold px-5 py-3 rounded-xl transition-colors shadow-md shadow-[#DB2777]/20"
          >
            Enter Workspace <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* Sign In Modal */}
        {signInModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#1F161B]/35 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSignInModalOpen(false)}>
            <div className="w-full max-w-sm rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/15 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display font-bold text-lg text-[#1F161B]">Sign In to RepoMind</h3>
                <button type="button" onClick={() => setSignInModalOpen(false)} className="text-[#6B5460] hover:text-[#1F161B]"><X className="w-4 h-4" /></button>
              </div>
              <p className="text-xs text-[#6B5460] mb-5 leading-relaxed">
                Public GitHub repositories require no account. Sign in is optional for saving personal onboarding progress.
              </p>
              <button
                type="button"
                onClick={() => { setSignInModalOpen(false); inspectRepository(repoInput); }}
                className="w-full py-2.5 rounded-lg bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-semibold"
              >
                Continue as Guest Developer
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ==========================================================================
     RENDER: EXPERIENCE TWO — 8-VIEW LIGHT PINK WORKSPACE
     ========================================================================== */
  const NAV_ITEMS = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'commits', label: 'Commit Explorer', icon: GitCommit },
    { id: 'dependencies', label: 'Dependency Map', icon: Layers },
    { id: 'ai', label: 'AI Assistant', icon: MessageSquare },
    { id: 'onboarding', label: 'Smart Onboarding', icon: Compass },
    { id: 'impact', label: 'Change Impact', icon: Zap },
    { id: 'analytics', label: 'Evolution Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const uniqueAuthors = [...new Set(repo.commits.map((c) => c.author))];
  const uniqueDates = [...new Set(repo.commits.map((c) => c.date))];

  return (
    <div className={`min-h-screen bg-[#FFF7F9] text-[#1F161B] flex ${reducedMotion ? 'reduced-motion' : ''}`}>
      <style>{GLOBAL_STYLES}</style>

      {isTransitioning && (
        <InspectionTransitionOverlay stageIndex={transitionStage} repoUrl={repoInput} />
      )}

      {/* Mobile Drawer Backdrop */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-40 bg-[#1F161B]/30 backdrop-blur-xs lg:hidden" onClick={() => setMobileDrawerOpen(false)} />
      )}

      {/* Collapsible Pale-Rose Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#FDF0F4] border-r border-[#BE185D]/12 flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        } ${mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#BE185D]/12">
          <button
            type="button"
            onClick={() => setExperience('landing')}
            className="flex items-center gap-2.5 overflow-hidden"
            title="Back to Landing Page"
          >
            <RepoMindLogo size={28} animated={false} />
            {!sidebarCollapsed && (
              <span className="font-display font-bold text-base tracking-tight text-[#1F161B]">
                Repo<span className="text-[#DB2777]">Mind</span>
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="hidden lg:flex p-1.5 rounded-lg text-[#6B5460] hover:text-[#1F161B] hover:bg-[#FCE4EC]"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="lg:hidden p-1.5 text-[#6B5460]"
            aria-label="Close menu"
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
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#DB2777]" />
                )}
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#DB2777]' : ''}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-[#BE185D]/12">
            <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#BE185D]/12 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[#6B5460]">Engine</span>
                <span className={`font-mono-code text-[11px] font-semibold ${backendConfig.useLive ? 'text-[#059669]' : 'text-[#0284C7]'}`}>
                  {backendConfig.useLive ? 'Live API' : 'Sample Mode'}
                </span>
              </div>
              <div className="font-mono-code text-[11px] text-[#6B5460] truncate">{repo.fullName}</div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#BE185D]/12 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#FDF0F4] text-[#1F161B]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-code text-xs text-[#6B5460] hidden sm:inline">{repo.owner} /</span>
                <span className="font-display font-bold text-sm sm:text-base text-[#1F161B] truncate">{repo.name}</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FCE4EC] border border-[#DB2777]/20 font-mono-code text-[11px] text-[#DB2777]">
                  <GitBranch className="w-3 h-3" /> {repo.defaultBranch}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono-code border ${
                backendConfig.useLive
                  ? 'bg-[#ECFDF5] border-[#059669]/30 text-[#059669]'
                  : 'bg-[#E0F2FE] border-[#0284C7]/25 text-[#0284C7]'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${backendConfig.useLive ? 'bg-[#059669]' : 'bg-[#0284C7]'}`} />
              {backendConfig.useLive ? 'Live Backend' : 'Sample Mode'}
            </span>
            <button
              type="button"
              onClick={() => setSwitchModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FCE4EC] border border-[#BE185D]/20 text-xs font-semibold text-[#1F161B] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#DB2777]" />
              Switch Repo
            </button>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1480px] w-full mx-auto">

          {/* ================================================================
              VIEW 1: REPOSITORY OVERVIEW
              ================================================================ */}
          {activeView === 'overview' && (
            <div className="space-y-6 anim-fade-up">
              {/* Metadata Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl rm-card">
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono-code text-[#6B5460]">
                  <span className="text-[#1F161B] font-semibold">{repo.fullName}</span>
                  <span>Lang: <strong className="text-[#7C3AED]">{repo.primaryLanguage}</strong></span>
                  <span>Branch: <strong className="text-[#DB2777]">{repo.defaultBranch}</strong></span>
                  <span>Analyzed: <strong className="text-[#1F161B]">{repo.lastAnalyzed}</strong></span>
                </div>
                {repo.isSample && (
                  <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-md bg-[#FFFBEB] border border-[#D97706]/30 text-[#D97706]">
                    Sample Dataset Active
                  </span>
                )}
              </div>

              {/* 6 Animated KPI Counters */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: 'Total Commits', value: repo.commits.length, icon: GitCommit, color: 'text-[#DB2777]' },
                  { label: 'Branches', value: repo.branches.length, icon: GitBranch, color: 'text-[#7C3AED]' },
                  { label: 'Contributors', value: repo.contributors.length, icon: Users, color: 'text-[#059669]' },
                  { label: 'Files Analyzed', value: repo.filesAnalyzed, icon: FileCode, color: 'text-[#0284C7]' },
                  { label: 'Modules', value: repo.modules.length, icon: Layers, color: 'text-[#D97706]' },
                  { label: 'Repo Size', value: repo.sizeMB, icon: HardDrive, color: 'text-[#E11D48]' },
                ].map((kpi, i) => (
                  <div key={i} className="p-4 rounded-2xl rm-card">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-[#6B5460]">{kpi.label}</span>
                      <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                    </div>
                    <div className="font-display text-2xl font-bold text-[#1F161B]">
                      <AnimatedCounter value={kpi.value} reducedMotion={reducedMotion} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Middle Grid: Recent Activity + Miniature Interactive Dependency Map */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 p-5 rounded-2xl rm-card">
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
                          setActiveView('commits');
                        }}
                        className="w-full text-left p-3 rounded-xl bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/10 transition-colors flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#1F161B] truncate">{c.message}</div>
                          <div className="text-xs font-mono-code text-[#6B5460] mt-1">
                            <span className="text-[#0284C7] font-semibold">{c.shortHash}</span> · {c.author} · {c.date}
                          </div>
                        </div>
                        <span className="shrink-0 text-[10px] font-mono-code px-2 py-0.5 rounded bg-[#FFFFFF] text-[#DB2777] border border-[#BE185D]/15">
                          {c.branch}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 p-5 rounded-2xl rm-card flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-semibold text-base text-[#1F161B]">Repository Architecture</h2>
                    <button
                      type="button"
                      onClick={() => setActiveView('dependencies')}
                      className="text-xs font-semibold text-[#0284C7] hover:underline flex items-center gap-1"
                    >
                      Full Dependency Map <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex-1 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/12 p-2">
                    <svg viewBox="0 0 840 440" className="w-full h-64">
                      {repo.modules.map((src) =>
                        src.dependsOn.map((tid) => {
                          const dst = repo.modules.find((m) => m.id === tid);
                          if (!dst) return null;
                          return (
                            <line
                              key={`${src.id}-${tid}`}
                              x1={src.x} y1={src.y} x2={dst.x} y2={dst.y}
                              stroke="#7C3AED" strokeOpacity="0.45" strokeWidth="2"
                            />
                          );
                        })
                      )}
                      {repo.modules.map((m) => (
                        <g
                          key={m.id}
                          className="cursor-pointer"
                          onClick={() => {
                            setSelectedModuleId(m.id);
                            setActiveView('dependencies');
                          }}
                        >
                          <rect x={m.x - 82} y={m.y - 22} width="164" height="44" rx="10" fill="#FFFFFF" stroke="#DB2777" strokeOpacity="0.4" strokeWidth="1.5" />
                          <text x={m.x} y={m.y + 4} textAnchor="middle" fill="#1F161B" fontSize="11" fontWeight="600" className="font-mono-code">
                            {m.name}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>
              </div>

              {/* Bottom Grid: Contribution Overview + AI Insights */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 p-5 rounded-2xl rm-card">
                  <h2 className="font-display font-semibold text-base text-[#1F161B] mb-4">Contribution Overview</h2>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={repo.contributors} layout="vertical" margin={{ left: 10, right: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(190,24,93,0.1)" horizontal={false} />
                        <XAxis type="number" stroke="#6B5460" fontSize={11} />
                        <YAxis type="category" dataKey="name" stroke="#1F161B" fontSize={11} width={110} />
                        <RechartsTooltip
                          contentStyle={{ background: '#FFFFFF', border: '1px solid rgba(190,24,93,0.2)', borderRadius: 10, fontSize: 12, color: '#1F161B' }}
                        />
                        <Bar dataKey="commits" radius={[0, 6, 6, 0]}>
                          {repo.contributors.map((_, idx) => (
                            <Cell key={idx} fill={idx === 0 ? '#DB2777' : idx === 1 ? '#7C3AED' : '#0284C7'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-7 p-5 rounded-2xl rm-card">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-semibold text-base text-[#1F161B] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#DB2777]" /> AI Repository Insights
                    </h2>
                    <span className="text-[11px] font-mono-code text-[#6B5460]">Grounded in Git data</span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 mb-4">
                    {repo.insights.map((ins, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-[#FDF0F4] border border-[#BE185D]/12">
                        <div className="text-sm font-semibold text-[#1F161B] mb-1">{ins.title}</div>
                        <p className="text-xs text-[#6B5460] leading-relaxed">{ins.detail}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {repo.modules.slice(0, 4).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => { setSelectedModuleId(m.id); setActiveView('dependencies'); }}
                        className="px-3 py-1.5 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B] transition-colors"
                      >
                        {m.name} ({m.files.length} files)
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 2: COMMIT EXPLORER
              ================================================================ */}
          {activeView === 'commits' && (
            <div className="space-y-4 anim-fade-up">
              <div className="flex flex-wrap items-center gap-2.5 p-3.5 rounded-2xl rm-card">
                <div className="flex items-center gap-2 flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15">
                  <Search className="w-4 h-4 text-[#6B5460]" />
                  <input
                    type="text"
                    value={commitSearch}
                    onChange={(e) => setCommitSearch(e.target.value)}
                    placeholder="Search hash, message, or file..."
                    className="w-full bg-transparent text-xs font-mono-code text-[#1F161B] placeholder-[#6B5460]/60 outline-none"
                  />
                </div>

                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B] outline-none"
                >
                  <option value="ALL">All Branches</option>
                  {repo.branches.map((b) => (
                    <option key={b.name} value={b.name}>{b.name}{b.merged ? '' : ' (unmerged)'}</option>
                  ))}
                </select>

                <select
                  value={authorFilter}
                  onChange={(e) => setAuthorFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B] outline-none"
                >
                  <option value="ALL">All Authors</option>
                  {uniqueAuthors.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>

                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B] outline-none"
                >
                  <option value="ALL">All Dates</option>
                  {uniqueDates.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>

                <button
                  type="button"
                  onClick={() => setMergesOnly((v) => !v)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    mergesOnly ? 'bg-[#DB2777] border-[#DB2777] text-white' : 'bg-[#FFF7F9] border-[#BE185D]/15 text-[#6B5460]'
                  }`}
                >
                  Merges Only
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRangeMode((v) => !v);
                    setRangeStart(null);
                    setRangeEnd(null);
                    if (!rangeMode) notify('Range Mode: click two commits to summarize changes');
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    rangeMode ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'bg-[#FFF7F9] border-[#BE185D]/15 text-[#6B5460]'
                  }`}
                >
                  Range Mode
                </button>

                <div className="flex items-center gap-1 ml-auto">
                  <button type="button" onClick={() => setDagZoom((z) => Math.max(0.75, z - 0.15))} className="p-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[#6B5460] hover:text-[#1F161B]" title="Zoom out"><Minus className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => setDagZoom(1)} className="px-2 py-1.5 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[11px] font-mono-code text-[#6B5460]">{Math.round(dagZoom * 100)}%</button>
                  <button type="button" onClick={() => setDagZoom((z) => Math.min(1.35, z + 0.15))} className="p-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[#6B5460] hover:text-[#1F161B]" title="Zoom in"><Plus className="w-3.5 h-3.5" /></button>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 rounded-2xl rm-card overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#BE185D]/12 flex justify-between items-center text-xs font-mono-code text-[#6B5460] bg-[#FDF0F4]/60">
                    <span>{filteredCommits.length} commits shown</span>
                    <span>Merge nodes connect to all parents</span>
                  </div>
                  <div
                    className="overflow-auto max-h-[640px] p-2 bg-[#FFFFFF]"
                    style={{
                      backgroundImage: 'radial-gradient(rgba(219,39,119,0.12) 1px, transparent 1px)',
                      backgroundSize: '20px 20px',
                    }}
                  >
                    {(() => {
                      const rowH = 58;
                      const topPad = 16;
                      const svgH = Math.max(240, filteredCommits.length * rowH + topPad * 2);
                      const pos = {};
                      filteredCommits.forEach((c, idx) => {
                        pos[c.id] = { x: 28 + c.lane * 26, y: topPad + idx * rowH + rowH / 2 };
                      });

                      const relatedIds = new Set();
                      if (!rangeMode && selectedCommit) {
                        relatedIds.add(selectedCommit.id);
                        selectedCommit.parents.forEach((p) => relatedIds.add(p));
                        repo.commits.forEach((c) => {
                          if (c.parents.includes(selectedCommit.id)) relatedIds.add(c.id);
                        });
                      }

                      return (
                        <svg
                          viewBox={`0 0 660 ${svgH}`}
                          style={{ width: `${100 * dagZoom}%`, minWidth: 560, height: svgH * dagZoom }}
                          className="block"
                        >
                          {filteredCommits.map((c, idx) => {
                            const p = pos[c.id];
                            const col = BRANCH_COLORS[c.branch] || '#DB2777';
                            const isSel = !rangeMode && selectedCommit?.id === c.id;
                            const isRangeSel = rangeMode && (c.id === rangeStart || c.id === rangeEnd || rangeCommits.some((r) => r.id === c.id));
                            const dimmed = !rangeMode && selectedCommit && !relatedIds.has(c.id);
                            const tip = repo.branches.find((b) => b.tip === c.id);

                            return (
                              <g
                                key={c.id}
                                className="cursor-pointer transition-opacity duration-200"
                                style={{ opacity: dimmed ? 0.38 : 1 }}
                                onClick={() => {
                                  if (rangeMode) {
                                    if (!rangeStart || (rangeStart && rangeEnd)) {
                                      setRangeStart(c.id);
                                      setRangeEnd(null);
                                    } else {
                                      setRangeEnd(c.id);
                                    }
                                  } else {
                                    setSelectedCommitId(c.id);
                                  }
                                }}
                              >
                                <rect
                                  x="0"
                                  y={topPad + idx * rowH}
                                  width="660"
                                  height={rowH}
                                  rx="8"
                                  fill={isSel ? '#FCE4EC' : isRangeSel ? '#E0F2FE' : 'transparent'}
                                />

                                {c.parents.map((pid, pIdx) => {
                                  const t = pos[pid];
                                  if (!t) return null;
                                  const edgeCol = pIdx === 1 ? (BRANCH_COLORS[c.mergedBranch] || '#7C3AED') : col;
                                  const midY = (p.y + t.y) / 2;
                                  return (
                                    <path
                                      key={`${c.id}-${pid}`}
                                      d={`M ${p.x} ${p.y} C ${p.x} ${midY}, ${t.x} ${midY}, ${t.x} ${t.y}`}
                                      fill="none"
                                      stroke={edgeCol}
                                      strokeWidth={isSel ? 3 : 2.3}
                                      strokeDasharray={pIdx === 1 ? '5 3' : 'none'}
                                    />
                                  );
                                })}

                                {c.isMerge ? (
                                  <g transform={`translate(${p.x}, ${p.y})`}>
                                    <circle r={isSel ? 10 : 8} fill="#FFFFFF" stroke={col} strokeWidth="2.6" />
                                    <circle r="4" fill={col} />
                                  </g>
                                ) : (
                                  <circle cx={p.x} cy={p.y} r={isSel ? 8.5 : 6} fill={col} stroke="#FFFFFF" strokeWidth="2" />
                                )}

                                <text x="165" y={p.y - 4} fill="#1F161B" fontSize="12.5" fontWeight="600">
                                  {c.message.length > 48 ? c.message.slice(0, 48) + '…' : c.message}
                                </text>
                                <text x="165" y={p.y + 13} fill="#6B5460" fontSize="10.5" className="font-mono-code">
                                  {c.shortHash} · {c.author} · {c.date}
                                </text>

                                {tip && (
                                  <g transform={`translate(525, ${p.y - 10})`}>
                                    <rect width="124" height="20" rx="6" fill="#FFFFFF" stroke={col} strokeWidth="1.2" />
                                    <text x="62" y="13.5" textAnchor="middle" fill={col} fontSize="9.5" fontWeight="600" className="font-mono-code">
                                      {tip.name.slice(0, 18)}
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

                {/* Right Commit Detail Panel */}
                <aside className="lg:col-span-5 rounded-2xl rm-card p-5 sticky top-20 anim-slide-right">
                  {rangeMode && rangeCommits.length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono-code font-semibold px-2.5 py-1 rounded bg-[#E0F2FE] text-[#0284C7]">
                          Range Summary ({rangeCommits.length} commits)
                        </span>
                        <span className="text-xs font-mono-code text-[#6B5460]">
                          {rangeCommits[rangeCommits.length - 1].shortHash} .. {rangeCommits[0].shortHash}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#1F161B]">Changes Across Selected Range</h3>
                      <div className="space-y-2.5 text-sm">
                        {rangeCommits.map((rc) => (
                          <div key={rc.id} className="p-3 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/12">
                            <span className="font-mono-code text-xs font-semibold text-[#DB2777]">{rc.shortHash}</span>{' '}
                            <span className="text-[#1F161B]">{rc.explanation.whatChanged}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : selectedCommit ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyToClipboard(selectedCommit.hash, 'Full hash copied')}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FCE4EC] hover:bg-[#FBCFE8] border border-[#DB2777]/30 font-mono-code text-xs font-semibold text-[#DB2777]"
                        >
                          {selectedCommit.shortHash} <Copy className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 py-1 rounded-md bg-[#E0F2FE] border border-[#0284C7]/25 font-mono-code text-xs text-[#0284C7]">
                          {selectedCommit.branch}
                        </span>
                        {selectedCommit.isMerge && (
                          <span className="px-2.5 py-1 rounded-md bg-[#EDE9FE] border border-[#7C3AED]/25 font-mono-code text-xs text-[#7C3AED]">
                            Merge Commit
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-display font-bold text-base text-[#1F161B] leading-snug mb-1">{selectedCommit.message}</h3>
                        <p className="text-xs font-mono-code text-[#6B5460]">
                          {selectedCommit.author} · {selectedCommit.date} {selectedCommit.time}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-[#6B5460]">Parents:</span>
                        {selectedCommit.parents.length === 0 ? (
                          <span className="text-xs font-mono-code text-[#6B5460]">Root commit</span>
                        ) : (
                          selectedCommit.parents.map((pid, idx) => {
                            const p = repo.commits.find((x) => x.id === pid);
                            return p ? (
                              <button
                                key={pid}
                                type="button"
                                onClick={() => setSelectedCommitId(p.id)}
                                className="px-2 py-1 rounded bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/20 font-mono-code text-[11px] text-[#1F161B]"
                              >
                                P{idx + 1}: {p.shortHash}
                              </button>
                            ) : null;
                          })
                        )}
                      </div>

                      <div className="p-4 rounded-xl bg-[#FDF0F4] border border-[#DB2777]/20 space-y-2.5">
                        <div className="flex items-center gap-1.5 text-xs font-mono-code font-semibold text-[#DB2777]">
                          <Sparkles className="w-3.5 h-3.5" /> Grounded Change Explanation
                        </div>
                        <div className="text-xs space-y-2">
                          <p><strong className="text-[#1F161B]">What changed:</strong> <span className="text-[#6B5460]">{selectedCommit.explanation.whatChanged}</span></p>
                          <p><strong className="text-[#1F161B]">Technical impact:</strong> <span className="text-[#6B5460]">{selectedCommit.explanation.technicalImpact}</span></p>
                          <p><strong className="text-[#1F161B]">Potential impact:</strong> <span className="text-[#6B5460]">{selectedCommit.explanation.potentialImpact}</span></p>
                          <div className="p-2.5 rounded-lg bg-[#FFFFFF] border-l-2 border-[#0284C7] text-[#6B5460]">
                            <strong className="text-[#1F161B]">Why:</strong>{' '}
                            {selectedCommit.explanation.whyStated || 'No rationale was stated in the commit message; only observable code changes are described.'}
                          </div>
                          {selectedCommit.explanation.truncatedNote && (
                            <div className="p-2 rounded-lg bg-[#FFFBEB] border border-[#D97706]/30 text-[#D97706] font-mono-code text-[11px]">
                              ⚠ {selectedCommit.explanation.truncatedNote}
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-mono-code text-[#6B5460] mb-2">
                          CHANGED FILES ({selectedCommit.files.length})
                        </div>
                        <div className="space-y-2">
                          {selectedCommit.files.map((f) => {
                            const key = `${selectedCommit.id}-${f.path}`;
                            const open = !!expandedDiffs[key];
                            return (
                              <div key={f.path} className="rounded-xl border border-[#BE185D]/15 overflow-hidden bg-[#FFFFFF]">
                                <button
                                  type="button"
                                  onClick={() => setExpandedDiffs((prev) => ({ ...prev, [key]: !prev[key] }))}
                                  className="w-full px-3 py-2 flex items-center justify-between text-xs font-mono-code hover:bg-[#FFF7F9]"
                                >
                                  <span className="truncate text-[#1F161B]">{f.path}</span>
                                  <span className="shrink-0 ml-2 flex items-center gap-2">
                                    <span className="text-[#059669] font-semibold">+{f.add}</span>
                                    <span className="text-[#E11D48] font-semibold">-{f.del}</span>
                                    {open ? <ChevronUp className="w-3.5 h-3.5 text-[#6B5460]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#6B5460]" />}
                                  </span>
                                </button>
                                {open && <DiffBlock diff={f.diff} />}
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
              VIEW 3: DEPENDENCY MAP
              ================================================================ */}
          {activeView === 'dependencies' && (
            <div className="space-y-4 anim-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl rm-card">
                <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-sm px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15">
                  <Search className="w-4 h-4 text-[#6B5460]" />
                  <input
                    type="text"
                    value={depSearch}
                    onChange={(e) => setDepSearch(e.target.value)}
                    placeholder="Filter modules..."
                    className="w-full bg-transparent text-xs font-mono-code text-[#1F161B] outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDepLayout((l) => (l === 'layered' ? 'radial' : 'layered'))}
                    className="px-3 py-2 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/15 text-xs font-semibold text-[#1F161B] hover:bg-[#FCE4EC]"
                  >
                    Layout: {depLayout === 'layered' ? 'Layered' : 'Radial'}
                  </button>
                  <button type="button" onClick={() => setDepZoom((z) => Math.max(0.75, z - 0.15))} className="p-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[#6B5460]"><Minus className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => setDepZoom(1)} className="px-2.5 py-1.5 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-xs font-mono-code text-[#6B5460]">Fit</button>
                  <button type="button" onClick={() => setDepZoom((z) => Math.min(1.4, z + 0.15))} className="p-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/15 text-[#6B5460]"><Plus className="w-3.5 h-3.5" /></button>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 rounded-2xl rm-card overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#BE185D]/12 flex justify-between items-center text-xs font-mono-code text-[#6B5460] bg-[#FDF0F4]/60">
                    <span>Hover to inspect · Click to lock module</span>
                    <span className="flex items-center gap-3">
                      <span className="text-[#0284C7] font-semibold">● Incoming</span>
                      <span className="text-[#7C3AED] font-semibold">● Outgoing</span>
                    </span>
                  </div>
                  <div className="overflow-auto bg-[#FFFFFF]">
                    {(() => {
                      const focusId = hoveredModuleId || selectedModuleId;
                      const focusMod = repo.modules.find((m) => m.id === focusId);
                      const outgoing = new Set(focusMod?.dependsOn || []);
                      const incoming = new Set(repo.modules.filter((m) => m.dependsOn.includes(focusId)).map((m) => m.id));

                      const coords = {};
                      repo.modules.forEach((m, i) => {
                        if (depLayout === 'radial') {
                          const angle = (i / repo.modules.length) * Math.PI * 2 - Math.PI / 2;
                          coords[m.id] = { x: 420 + Math.cos(angle) * 230, y: 230 + Math.sin(angle) * 150 };
                        } else {
                          coords[m.id] = { x: m.x, y: m.y };
                        }
                      });

                      return (
                        <svg viewBox="0 0 860 460" style={{ width: `${100 * depZoom}%`, height: 460 * depZoom }} className="block">
                          <defs>
                            <marker id="arrVL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#7C3AED" /></marker>
                            <marker id="arrCL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#0284C7" /></marker>
                            <marker id="arrML" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9 z" fill="#CBD5E1" /></marker>
                          </defs>

                          {repo.modules.map((src) =>
                            src.dependsOn.map((tid) => {
                              const s = coords[src.id];
                              const d = coords[tid];
                              if (!s || !d) return null;
                              const isOut = src.id === focusId;
                              const isIn = tid === focusId;
                              const dim = !isOut && !isIn;
                              const mx = (s.x + d.x) / 2;
                              const my = (s.y + d.y) / 2 - 24;
                              return (
                                <path
                                  key={`${src.id}->${tid}`}
                                  d={`M ${s.x} ${s.y} Q ${mx} ${my} ${d.x} ${d.y}`}
                                  fill="none"
                                  stroke={isOut ? '#7C3AED' : isIn ? '#0284C7' : '#CBD5E1'}
                                  strokeWidth={dim ? 1.4 : 2.6}
                                  opacity={dim ? 0.35 : 1}
                                  className={!dim ? 'anim-dash-flow' : ''}
                                  markerEnd={isOut ? 'url(#arrVL)' : isIn ? 'url(#arrCL)' : 'url(#arrML)'}
                                />
                              );
                            })
                          )}

                          {repo.modules.map((m) => {
                            const c = coords[m.id];
                            const matchesSearch = !depSearch || m.name.toLowerCase().includes(depSearch.toLowerCase());
                            const isFocus = m.id === focusId;
                            const isOut = outgoing.has(m.id);
                            const isIn = incoming.has(m.id);
                            const dim = !matchesSearch || (!isFocus && !isOut && !isIn);

                            return (
                              <g
                                key={m.id}
                                className="cursor-pointer transition-opacity duration-200"
                                style={{ opacity: dim ? 0.32 : 1 }}
                                onMouseEnter={() => setHoveredModuleId(m.id)}
                                onMouseLeave={() => setHoveredModuleId(null)}
                                onClick={() => setSelectedModuleId(m.id)}
                              >
                                <rect
                                  x={c.x - 86}
                                  y={c.y - 26}
                                  width="172"
                                  height="52"
                                  rx="12"
                                  fill={isFocus ? '#FCE4EC' : isOut ? '#F5F3FF' : isIn ? '#F0F9FF' : '#FFFFFF'}
                                  stroke={isFocus ? '#DB2777' : isOut ? '#7C3AED' : isIn ? '#0284C7' : 'rgba(190,24,93,0.2)'}
                                  strokeWidth={isFocus ? 2.4 : 1.5}
                                />
                                <text x={c.x} y={c.y - 2} textAnchor="middle" fill="#1F161B" fontSize="11" fontWeight="600" className="font-mono-code">
                                  {m.name}
                                </text>
                                <text x={c.x} y={c.y + 14} textAnchor="middle" fill="#6B5460" fontSize="9.5">
                                  {m.files.length} files · {m.pkg}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      );
                    })()}
                  </div>
                </div>

                {selectedModule && (
                  <aside className="lg:col-span-4 rounded-2xl rm-card p-5 space-y-4">
                    <div>
                      <div className="text-[11px] font-mono-code font-semibold text-[#DB2777] uppercase">Selected Module</div>
                      <h3 className="font-mono-code font-bold text-lg text-[#1F161B] mt-0.5">{selectedModule.name}</h3>
                    </div>
                    <p className="text-sm text-[#6B5460] leading-relaxed">{selectedModule.responsibility}</p>

                    <div>
                      <div className="text-[11px] font-mono-code text-[#6B5460] mb-1.5">
                        OUTGOING DEPENDENCIES ({selectedModule.dependsOn.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedModule.dependsOn.length === 0 ? (
                          <span className="text-xs font-mono-code text-[#6B5460]">None (foundational)</span>
                        ) : (
                          selectedModule.dependsOn.map((d) => (
                            <button key={d} type="button" onClick={() => setSelectedModuleId(d)} className="px-2.5 py-1 rounded-lg bg-[#F5F3FF] border border-[#7C3AED]/30 text-xs font-mono-code text-[#7C3AED]">
                              {d}
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono-code text-[#6B5460] mb-1.5">INCOMING DEPENDENTS</div>
                      <div className="flex flex-wrap gap-1.5">
                        {(() => {
                          const deps = repo.modules.filter((m) => m.dependsOn.includes(selectedModule.id));
                          return deps.length === 0 ? (
                            <span className="text-xs font-mono-code text-[#6B5460]">None</span>
                          ) : (
                            deps.map((d) => (
                              <button key={d.id} type="button" onClick={() => setSelectedModuleId(d.id)} className="px-2.5 py-1 rounded-lg bg-[#E0F2FE] border border-[#0284C7]/30 text-xs font-mono-code text-[#0284C7]">
                                {d.name}
                              </button>
                            ))
                          );
                        })()}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono-code text-[#6B5460] mb-1.5">FILES ({selectedModule.files.length})</div>
                      <div className="space-y-1.5">
                        {selectedModule.files.map((f) => (
                          <div key={f} className="px-3 py-2 rounded-lg bg-[#FFF7F9] border border-[#BE185D]/12 text-xs font-mono-code text-[#1F161B]">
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
            <div className="grid lg:grid-cols-12 gap-5 anim-fade-up">
              {/* Left: History & Suggested Questions */}
              <div className="lg:col-span-3 rounded-2xl rm-card p-4 flex flex-col gap-4">
                <button
                  type="button"
                  onClick={() => {
                    const id = `conv-${Date.now()}`;
                    setConversations((prev) => [{ id, title: 'New Investigation', messages: [] }, ...prev]);
                    setActiveConvId(id);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> New Conversation
                </button>

                <div>
                  <div className="text-[11px] font-mono-code text-[#6B5460] mb-2">CONVERSATIONS</div>
                  <div className="space-y-1">
                    {conversations.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveConvId(c.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs truncate ${
                          c.id === activeConvId ? 'bg-[#FCE4EC] text-[#DB2777] font-semibold' : 'text-[#6B5460] hover:bg-[#FFF7F9]'
                        }`}
                      >
                        {c.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#BE185D]/12">
                  <div className="text-[11px] font-mono-code text-[#6B5460] mb-2">SUGGESTED QUESTIONS</div>
                  <div className="space-y-1.5">
                    {[
                      'Explain this repository architecture.',
                      'Who introduced authentication?',
                      'Which modules depend on server/models?',
                      'Why was MongoDB chosen over PostgreSQL?',
                    ].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendChatMessage(q)}
                        className="w-full text-left p-2.5 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/12 text-xs text-[#6B5460] hover:text-[#1F161B] transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Center: Chat Stream */}
              <div className="lg:col-span-6 rounded-2xl rm-card flex flex-col h-[620px]">
                <div className="px-4 py-3 border-b border-[#BE185D]/12 flex items-center justify-between bg-[#FDF0F4]/60 rounded-t-2xl">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#DB2777]" />
                    <span className="font-display font-semibold text-sm text-[#1F161B]">RepoMind AI</span>
                  </div>
                  <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-[#E0F2FE] text-[#0284C7] border border-[#0284C7]/25">
                    {backendConfig.useLive ? 'Gemini Live Backend' : 'Deterministic Fallback Mode'}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {activeConversation?.messages.map((m) => (
                    <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          m.role === 'user'
                            ? 'bg-[#DB2777] text-white rounded-br-sm'
                            : 'bg-[#FFF7F9] border border-[#BE185D]/15 text-[#1F161B] rounded-bl-sm'
                        }`}
                      >
                        <p className="whitespace-pre-line">{m.text}</p>

                        {m.evidence?.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-[#BE185D]/12 flex flex-wrap gap-1.5">
                            {m.evidence.map((ev, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleCitationClick(ev)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#0284C7]/30 text-[11px] font-mono-code text-[#0284C7]"
                              >
                                <ExternalLink className="w-3 h-3" /> {ev.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      {m.role === 'assistant' && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(m.text, 'Answer copied')}
                          className="mt-1 text-[11px] text-[#6B5460] hover:text-[#1F161B] inline-flex items-center gap-1 px-1"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      )}
                    </div>
                  ))}
                  {isStreaming && (
                    <div className="text-xs font-mono-code text-[#DB2777] flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Searching commits &amp; module graph...
                    </div>
                  )}
                </div>

                <div className="p-3.5 border-t border-[#BE185D]/12 bg-[#FDF0F4]/60 rounded-b-2xl">
                  <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                    <span className="text-[11px] text-[#6B5460] mr-1">Scope:</span>
                    {[
                      { id: 'global', label: 'Entire Repo' },
                      { id: 'commit', label: `Commit (${selectedCommit?.shortHash || 'none'})` },
                      { id: 'module', label: `Module (${selectedModule?.name || 'none'})` },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setChatScope(s.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono-code ${
                          chatScope === s.id ? 'bg-[#DB2777] text-white' : 'bg-[#FFFFFF] text-[#6B5460] border border-[#BE185D]/15'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendChatMessage(chatInput);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask about commits, dependencies, or files..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#BE185D]/20 text-sm text-[#1F161B] outline-none focus:border-[#DB2777]"
                    />
                    <button
                      type="submit"
                      disabled={isStreaming}
                      className="px-4 py-2.5 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-semibold inline-flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>

              {/* Right: Repository Context Panel */}
              <div className="lg:col-span-3 rounded-2xl rm-card p-4 space-y-4">
                <h3 className="font-display font-semibold text-sm text-[#1F161B]">Repository Context</h3>
                <div>
                  <div className="text-[11px] font-mono-code text-[#6B5460] mb-2">ACTIVE MODULES</div>
                  <div className="space-y-1.5">
                    {repo.modules.slice(0, 4).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleCitationClick({ type: 'module', id: m.id, label: m.name })}
                        className="w-full text-left px-2.5 py-2 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] text-xs font-mono-code text-[#0284C7] truncate"
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-mono-code text-[#6B5460] mb-2">RECENT COMMITS</div>
                  <div className="space-y-1.5">
                    {repo.commits.slice(0, 4).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleCitationClick({ type: 'commit', id: c.id, label: c.shortHash })}
                        className="w-full text-left px-2.5 py-2 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] text-xs truncate"
                      >
                        <span className="font-mono-code font-semibold text-[#DB2777]">{c.shortHash}</span>{' '}
                        <span className="text-[#6B5460]">{c.message}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 5: SMART DEVELOPER ONBOARDING
              ================================================================ */}
          {activeView === 'onboarding' && (
            <div className="max-w-4xl mx-auto space-y-6 anim-fade-up">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code font-semibold text-[#DB2777] mb-1">SMART DEVELOPER ONBOARDING</div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F161B]">
                    Understand this repository, step by step.
                  </h2>
                </div>
                <div className="font-mono-code text-sm font-semibold text-[#DB2777]">
                  {Object.values(completedSteps).filter(Boolean).length} / {onboardingSteps.length} completed
                </div>
              </div>

              <div className="h-2.5 rounded-full bg-[#FCE4EC] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#DB2777] to-[#7C3AED] transition-all duration-500"
                  style={{
                    width: `${onboardingSteps.length ? (Object.values(completedSteps).filter(Boolean).length / onboardingSteps.length) * 100 : 0}%`,
                  }}
                />
              </div>

              <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-0.5 before:bg-[#DB2777]/25">
                {onboardingSteps.map((step, idx) => {
                  const done = !!completedSteps[step.id];
                  return (
                    <div
                      key={step.id}
                      className={`relative p-5 rounded-2xl border transition-all ${
                        done
                          ? 'bg-[#ECFDF5]/60 border-[#059669]/35'
                          : 'rm-card rm-card-hover'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setCompletedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }))}
                        className={`absolute -left-[23px] top-6 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                          done
                            ? 'bg-[#059669] border-[#059669] text-white'
                            : 'bg-[#FFFFFF] border-[#DB2777] text-[#DB2777]'
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </button>

                      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                        <div>
                          <span className="font-mono-code text-xs text-[#7C3AED]">Step 0{idx + 1} · ~{step.estMinutes} min</span>
                          <h3 className="font-mono-code font-bold text-base text-[#1F161B]">{step.name}</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedModuleId(step.id);
                              setActiveView('dependencies');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#FDF0F4] hover:bg-[#FCE4EC] text-xs font-semibold text-[#1F161B]"
                          >
                            Open Module
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveView('ai');
                              sendChatMessage(`Explain ${step.name} and what depends on it.`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#FCE4EC] border border-[#DB2777]/30 text-xs font-semibold text-[#DB2777]"
                          >
                            Ask RepoMind AI
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-[#6B5460] mb-3">{step.responsibility}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {step.files.map((f) => (
                          <span key={f} className="px-2 py-0.5 rounded bg-[#FFF7F9] border border-[#BE185D]/12 font-mono-code text-[11px] text-[#6B5460]">
                            {f}
                          </span>
                        ))}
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
            <div className="space-y-6 anim-fade-up">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-code font-semibold text-[#DB2777] mb-1">CHANGE IMPACT ANALYZER</div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F161B]">
                    Before you change it, understand what it touches.
                  </h2>
                </div>
                <select
                  value={impactTargetId}
                  onChange={(e) => setImpactTargetId(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#DB2777]/35 text-sm font-mono-code text-[#1F161B] outline-none shadow-xs"
                >
                  {repo.modules.map((m) => (
                    <option key={m.id} value={m.id}>Target: {m.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl rm-card p-5">
                  <div className="flex flex-wrap gap-4 text-xs font-mono-code mb-4">
                    <span className="text-[#DB2777] font-semibold">━━ Confirmed Direct</span>
                    <span className="text-[#7C3AED] font-semibold">╌╌ Transitive</span>
                    <span className="text-[#D97706] font-semibold">○ Potential Same-Package</span>
                  </div>
                  <svg viewBox="0 0 640 340" className="w-full h-80 bg-[#FFF7F9] rounded-xl border border-[#BE185D]/12">
                    <g transform="translate(110, 170)">
                      <circle r="44" fill="#DB2777" opacity="0.14" className="anim-pulse-ring" />
                      <rect x="-78" y="-22" width="156" height="44" rx="10" fill="#FFFFFF" stroke="#DB2777" strokeWidth="2.5" />
                      <text y="4" textAnchor="middle" fill="#1F161B" fontSize="11" fontWeight="700" className="font-mono-code">
                        {impactAnalysis.target?.name}
                      </text>
                    </g>

                    {impactAnalysis.direct.map((m, i) => {
                      const y = 90 + i * 110;
                      return (
                        <g key={m.id}>
                          <path d={`M 188 170 C 240 170, 240 ${y}, 290 ${y}`} fill="none" stroke="#DB2777" strokeWidth="2.5" className="anim-draw" />
                          <rect x="290" y={y - 20} width="150" height="40" rx="10" fill="#FCE4EC" stroke="#DB2777" strokeWidth="1.6" />
                          <text x="365" y={y + 4} textAnchor="middle" fill="#1F161B" fontSize="10.5" fontWeight="600" className="font-mono-code">{m.name}</text>
                        </g>
                      );
                    })}

                    {impactAnalysis.transitive.map((m, i) => {
                      const y = 90 + i * 110;
                      return (
                        <g key={m.id}>
                          <path d={`M 440 140 C 470 140, 470 ${y}, 490 ${y}`} fill="none" stroke="#7C3AED" strokeWidth="2" className="anim-dash-flow" />
                          <rect x="490" y={y - 20} width="136" height="40" rx="10" fill="#F5F3FF" stroke="#7C3AED" strokeDasharray="4 3" />
                          <text x="558" y={y + 4} textAnchor="middle" fill="#7C3AED" fontSize="10" fontWeight="600" className="font-mono-code">{m.name}</text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="lg:col-span-5 rounded-2xl rm-card p-5 space-y-4">
                  <h3 className="font-display font-semibold text-base text-[#1F161B] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#DB2777]" /> Impact Assessment
                  </h3>
                  <p className="text-sm text-[#6B5460] leading-relaxed">
                    Modifying <code className="font-mono-code text-[#1F161B] bg-[#FDF0F4] px-1.5 py-0.5 rounded">{impactAnalysis.target?.name}</code> has{' '}
                    <strong className="text-[#DB2777]">{impactAnalysis.direct.length} direct dependent(s)</strong> and{' '}
                    <strong className="text-[#7C3AED]">{impactAnalysis.transitive.length} transitive dependent(s)</strong>.
                  </p>
                  <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#D97706]/30 text-xs text-[#92400E] leading-relaxed">
                    <strong>Note:</strong> A static dependency indicates an import relationship—it does not automatically mean a change will break the dependent module unless exported contracts change.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('ai');
                      sendChatMessage(`What happens if I modify ${impactAnalysis.target?.name}?`);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-semibold"
                  >
                    Investigate with RepoMind AI
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 7: EVOLUTION ANALYTICS
              ================================================================ */}
          {activeView === 'analytics' && (
            <div className="space-y-6 anim-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono-code font-semibold text-[#DB2777]">EVOLUTION ANALYTICS</div>
                  <h2 className="font-display text-2xl font-bold text-[#1F161B]">Codebase Velocity, Hotspots &amp; Ownership</h2>
                </div>
                <div className="flex gap-2">
                  <select
                    value={analyticsAuthor}
                    onChange={(e) => setAnalyticsAuthor(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B]"
                  >
                    <option value="ALL">All Contributors</option>
                    {repo.contributors.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                  <select
                    value={analyticsModule}
                    onChange={(e) => setAnalyticsModule(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B]"
                  >
                    <option value="ALL">All Modules</option>
                    {repo.modules.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 p-5 rounded-2xl rm-card">
                  <h3 className="font-display font-semibold text-sm text-[#1F161B] mb-4">Commit Activity Over Time</h3>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={repo.activityOverTime}>
                        <defs>
                          <linearGradient id="roseActGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#DB2777" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#DB2777" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(190,24,93,0.1)" />
                        <XAxis dataKey="date" stroke="#6B5460" fontSize={11} />
                        <YAxis stroke="#6B5460" fontSize={11} allowDecimals={false} />
                        <RechartsTooltip contentStyle={{ background: '#FFFFFF', border: '1px solid rgba(190,24,93,0.2)', borderRadius: 10, fontSize: 12, color: '#1F161B' }} />
                        <Area type="monotone" dataKey="commits" stroke="#DB2777" strokeWidth={2.5} fill="url(#roseActGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 p-5 rounded-2xl rm-card">
                  <h3 className="font-display font-semibold text-sm text-[#1F161B] mb-4">Most Frequently Modified Files</h3>
                  <div className="space-y-3">
                    {repo.hotspots
                      .filter((h) => analyticsModule === 'ALL' || h.module === analyticsModule)
                      .map((h) => (
                        <div key={h.file}>
                          <div className="flex justify-between text-xs font-mono-code mb-1">
                            <span className="truncate text-[#1F161B]">{h.file}</span>
                            <span className="text-[#D97706] font-semibold">{h.changes} changes</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#FDF0F4] overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#D97706] to-[#DB2777]"
                              style={{ width: `${(h.changes / repo.hotspots[0].changes) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 p-5 rounded-2xl rm-card">
                  <h3 className="font-display font-semibold text-sm text-[#1F161B] mb-4">Files Frequently Changed Together</h3>
                  <div className="space-y-2.5">
                    {repo.cochanges.map((cc, i) => (
                      <div key={i} className="p-3 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/12 flex items-center justify-between gap-3 text-xs font-mono-code">
                        <span className="truncate text-[#1F161B]">{cc.a} <strong className="text-[#DB2777]">↔</strong> {cc.b}</span>
                        <span className="text-[#7C3AED] font-semibold shrink-0">{cc.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 p-5 rounded-2xl rm-card">
                  <h3 className="font-display font-semibold text-sm text-[#1F161B] mb-4">Contributor Ownership &amp; Bus Factor</h3>
                  <div className="space-y-2.5">
                    {repo.contributors
                      .filter((c) => analyticsAuthor === 'ALL' || c.name === analyticsAuthor)
                      .map((c) => (
                        <div key={c.name} className="p-3 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/12">
                          <div className="flex justify-between text-sm font-semibold text-[#1F161B] mb-1">
                            <span>{c.name}</span>
                            <span className="font-mono-code text-xs text-[#DB2777]">{c.share}% ({c.commits} commits)</span>
                          </div>
                          <div className="text-xs font-mono-code text-[#6B5460] mb-1.5">Modules: {c.modules.join(', ')}</div>
                          <span className="inline-block text-[11px] font-mono-code px-2 py-0.5 rounded bg-[#FFFBEB] border border-[#D97706]/25 text-[#D97706]">
                            ⚠ {c.busRisk}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VIEW 8: SETTINGS & LIVE BACKEND ADAPTER
              ================================================================ */}
          {activeView === 'settings' && (
            <div className="max-w-3xl space-y-6 anim-fade-up">
              <div>
                <div className="text-xs font-mono-code font-semibold text-[#DB2777]">SETTINGS &amp; BACKEND ADAPTER</div>
                <h2 className="font-display text-2xl font-bold text-[#1F161B]">Connect Your RepoMind Backend</h2>
              </div>

              <div className="p-6 rounded-2xl rm-card space-y-5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => { setBackendConfig((c) => ({ ...c, useLive: false })); notify('Switched to Sample Mode'); }}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                      !backendConfig.useLive ? 'bg-[#DB2777] border-[#DB2777] text-white' : 'bg-[#FFF7F9] border-[#BE185D]/15 text-[#6B5460]'
                    }`}
                  >
                    Sample Mode (Deterministic Data)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setBackendConfig((c) => ({ ...c, useLive: true })); notify('Switched to Live Backend Mode'); }}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
                      backendConfig.useLive ? 'bg-[#059669] border-[#059669] text-white' : 'bg-[#FFF7F9] border-[#BE185D]/15 text-[#6B5460]'
                    }`}
                  >
                    Live Backend Mode
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-mono-code text-[#6B5460] mb-1.5">Backend Base URL</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={backendConfig.baseUrl}
                      onChange={(e) => setBackendConfig((c) => ({ ...c, baseUrl: e.target.value }))}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/20 text-sm font-mono-code text-[#1F161B] outline-none"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        setHealthStatus('Checking...');
                        try {
                          const res = await fetch(`${backendConfig.baseUrl.replace(/\/$/, '')}/health`);
                          setHealthStatus(res.ok ? `✓ Connected (HTTP ${res.status})` : `✕ HTTP ${res.status}`);
                        } catch (err) {
                          setHealthStatus(`✕ Unreachable (${err.message})`);
                        }
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#FCE4EC] hover:bg-[#DB2777] hover:text-white text-[#DB2777] text-xs font-semibold transition-colors"
                    >
                      Test /health
                    </button>
                  </div>
                  {healthStatus && <div className="mt-2 text-xs font-mono-code text-[#0284C7]">{healthStatus}</div>}
                </div>

                <pre className="p-4 rounded-xl bg-[#FDF0F4] border border-[#BE185D]/15 text-xs font-mono-code text-[#1F161B] overflow-x-auto">
{`GET  /health
POST /api/analyze        { "repoUrl": "https://github.com/owner/repo" }
POST /api/explain-commit { "repoId": "...", "hash": "..." }
POST /api/explain-range  { "repoId": "...", "fromHash": "...", "toHash": "..." }
POST /api/ask            { "repoId": "...", "question": "...", "scope": {...} }`}
                </pre>

                <div className="flex items-center justify-between pt-3 border-t border-[#BE185D]/12">
                  <div>
                    <div className="text-sm font-semibold text-[#1F161B]">Reduced Motion</div>
                    <div className="text-xs text-[#6B5460]">Disables entrance and graph-flow animations.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReducedMotion((v) => !v)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono-code border ${
                      reducedMotion ? 'bg-[#DB2777] border-[#DB2777] text-white' : 'bg-[#FFF7F9] border-[#BE185D]/20 text-[#6B5460]'
                    }`}
                  >
                    {reducedMotion ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="pt-3 border-t border-[#BE185D]/12">
                  <div className="text-xs font-mono-code text-[#6B5460] mb-2">PREVIEW ERROR STATES (EVALUATION CHECKLIST)</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Invalid URL', val: 'err:invalid' },
                      { label: 'Private / 404', val: 'https://github.com/demo/private-404' },
                      { label: 'Empty Repo', val: 'https://github.com/demo/empty-repo' },
                      { label: '>50 MB Limit', val: 'https://github.com/demo/oversized-repo' },
                    ].map((err) => (
                      <button
                        key={err.label}
                        type="button"
                        onClick={() => {
                          setExperience('landing');
                          setRepoInput(err.val);
                          inspectRepository(err.val);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#E11D48]/25 text-xs font-medium text-[#E11D48]"
                      >
                        {err.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Switch Repository Modal */}
      {switchModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#1F161B]/35 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSwitchModalOpen(false)}>
          <div className="w-full max-w-lg rounded-2xl bg-[#FFFFFF] border border-[#BE185D]/20 p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-[#1F161B]">Switch Repository</h3>
              <button type="button" onClick={() => setSwitchModalOpen(false)} className="text-[#6B5460] hover:text-[#1F161B]"><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                inspectRepository(repoInput, activeView);
              }}
              className="flex gap-2"
            >
              <input
                type="url"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FFF7F9] border border-[#BE185D]/20 text-sm font-mono-code text-[#1F161B] outline-none"
              />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-semibold">Inspect</button>
            </form>
            <div className="flex flex-wrap gap-2 pt-1">
              {Object.values(SAMPLE_REPOS).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => { setRepoInput(s.url); inspectRepository(s.url, activeView); }}
                  className="px-3 py-1.5 rounded-lg bg-[#FFF7F9] hover:bg-[#FCE4EC] border border-[#BE185D]/15 text-xs font-mono-code text-[#0284C7]"
                >
                  {s.fullName} (Sample)
                </button>
              ))}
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