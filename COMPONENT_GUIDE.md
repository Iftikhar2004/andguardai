# HandGuard AI - Component Structure & Connection Guide

## 📦 **FILE STRUCTURE**

```
handguard-ai/
│
├── frontend/                           # React application
│   ├── src/
│   │   ├── App.jsx                    # Main app component (400+ lines)
│   │   ├── App.css                    # Global styling (1800+ lines)
│   │   │
│   │   └── components/
│   │       ├── WashingSession.jsx     # AI hand detection (220 lines)
│   │       ├── ARMode.jsx             # AR germ visualization (280 lines)
│   │       ├── Dashboard.jsx          # Analytics dashboard (380 lines)
│   │       ├── Leaderboard.jsx        # Rankings system (310 lines)
│   │       └── AICoach.jsx            # Chat interface (280 lines)
│   │
│   ├── index.html                     # HTML entry point
│   ├── package.json                   # Dependencies
│   ├── vite.config.js                 # Build configuration
│   └── public/                        # Static assets
│
├── backend/                           # Backend (future)
├── docs/                              # Documentation
├── assets/                            # Images, icons, data
├── README.md                          # Project overview
└── package.json                       # Root dependencies
```

## 🎯 **COMPONENT HIERARCHY**

App.jsx (Root)
│
├── Navigation Bar (Sticky)
│   ├── Logo & Brand
│   ├── Menu Items
│   └── Notification Bell
│
├── Main Content (Dynamic - Based on currentView)
│   │
│   ├─ Home Screen (Hero + Features)
│   ├─ WashingSession (AI Detection + Progress)
│   ├─ ARMode (Germ Visualization)
│   ├─ Dashboard (Analytics Charts)
│   ├─ Leaderboard (Rankings)
│   └─ AICoach (Chat Interface)
│
└── Floating Action Button (FAB)
   └─ Quick access to wash session

## 🔄 **STATE & PROPS FLOW**

APP STATE:
├─ currentView: string (which component to show)
└─ userStats: { streak, score, rank, points, ... }

PROPS PASSED DOWN:
├─ onBack: () => setCurrentView('home')
├─ stats: userStats (to Dashboard)
└─ userRank: userStats.rank (to Leaderboard)

COMPONENT COMMUNICATION:
1. Parent → Child: via props
2. Child → Parent: via callbacks (onBack)
3. Internal: useState hooks for local state
4. Side Effects: useEffect for initialization

## 💾 **KEY DATA STRUCTURES**

USER STATS:
{
  streak: 7,
  totalWashes: 142,
  germsEliminated: 5234567,
  techniqueScore: 94,
  rank: 3,
  points: 2850
}

LEADERBOARD ENTRY:
{
  rank: 1,
  name: 'Ali Khan',
  university: 'UET Peshawar',
  points: 5420,
  streak: 28
}

CHAT MESSAGE:
{
  type: 'user' | 'bot',
  text: 'message content',
  time: Date
}

## 🎨 **STYLING SYSTEM**

CSS VARIABLES (Dark Theme):
├─ Colors: --primary (blue), --accent (purple)
├─ Backgrounds: --bg-dark, --bg-card
├─ Text: --text-primary, --text-secondary
└─ Borders: --border

RESPONSIVE DESIGN:
├─ Mobile: < 640px (single column)
├─ Tablet: 640px-1024px (two columns)
└─ Desktop: > 1024px (full layout)

ANIMATIONS:
├─ Framer Motion (React animations)
├─ CSS Animations (keyframes)
└─ Transitions (smooth effects)

## 🔌 **COMPONENT CONNECTIONS**

WASHING SESSION FLOW:
User Clicks → State Changes → Component Mounts
→ Camera Access → AI Detection Loop
→ Step Tracking → Score Calculation
→ Results Display → onBack() Callback
→ Parent State Updates → Home Screen

AR MODE FLOW:
Start AR → Germ Zones Appear (Red)
→ Random Elimination Loop
→ Coverage % Updates
→ Sparkle Effects
→ Success at 100%

DASHBOARD FLOW:
Receives stats via props
→ Generates chart data
→ Renders Recharts components
→ Shows health metrics
→ Displays badges

LEADERBOARD FLOW:
Renders top 3 podium
→ Lists rankings
→ Shows university standings
→ Displays user rank

AI COACH FLOW:
Displays messages
→ User sends message/clicks action
→ Generate response (NLP)
→ Show typing indicator
→ Add bot message
→ Auto-scroll to bottom

## 📚 **HOW COMPONENTS WORK**

WASHINGSESSION:
├─ Local state: sessionActive, currentStep, timer
├─ Refs: videoRef, canvasRef
├─ Effects: Camera setup, Timer loop, AI detection
└─ Output: Complete signal, results

ARMODE:
├─ Local state: germsEliminated, coverage
├─ Effects: Camera setup, Elimination loop
├─ Animations: Germ zones, elimination sparkles
└─ Output: User completion feedback

DASHBOARD:
├─ Props: stats object
├─ Data: Generated chart arrays
├─ Charts: Recharts components
└─ No internal state (display only)

LEADERBOARD:
├─ Props: userRank
├─ Data: Hard-coded sample data
├─ Animations: Card animations, podium effects
└─ No internal state (display only)

AICOACH:
├─ Local state: messages[], input, isTyping
├─ Handlers: Send message, quick actions
├─ Effects: Auto-scroll to bottom
└─ Output: Chat messages with timestamp

## 🚀 **TECHNOLOGY IN EACH COMPONENT**

WASHINGSESSION:
├─ React: useState, useEffect, useRef
├─ MediaPipe: Hand detection
├─ Canvas: Overlay drawing
├─ Framer Motion: Step animations
└─ CSS: Timer styling, progress bars

ARMODE:
├─ React: useState, useEffect
├─ Canvas: Video overlays
├─ Framer Motion: Germ zone animations
├─ CSS: Gradients, positioning
└─ Custom: Elimination algorithm

DASHBOARD:
├─ Recharts: LineChart, AreaChart, BarChart
├─ Framer Motion: Card animations
├─ CSS Grid: Layout
└─ Props: Data from parent

LEADERBOARD:
├─ Framer Motion: Podium animations, list items
├─ CSS: Medals, rankings styling
└─ Props: User rank

AICOACH:
├─ React: useState, useEffect, useRef
├─ Framer Motion: Message animations
├─ CSS: Chat bubble styling
└─ NLP: Simple keyword matching

## 🎯 **PERFORMANCE OPTIMIZATIONS**

Memoization:
├─ Reduce unnecessary re-renders
└─ Use React.memo for static components

Animation Optimization:
├─ GPU-accelerated (Framer Motion)
├─ CSS keyframes (performant)
└─ Canvas (efficient overlays)

Code Splitting:
├─ Lazy load components
├─ Dynamic imports
└─ Separate vendor code

Caching:
├─ LocalStorage for user prefs
├─ Memoized calculations
└─ Static data (no API calls)

## 🔐 **SECURITY IN COMPONENTS**

Privacy:
├─ Camera stream: Local only
├─ No data transmission initially
└─ No storage of sensitive info

Validation:
├─ Input sanitization (AI Coach)
├─ Type checking (optional)
└─ Error boundaries (future)

HTTPS:
├─ Required for camera access
├─ All external requests secure
└─ LocalStorage domain-specific

EOF
echo "File created successfully"
