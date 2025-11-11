import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Droplet, Trophy, Target, Users, TrendingUp,
  Camera, Sparkles, Award, Zap, Shield, Star,
  Play, Brain, BarChart3, Bell, Heart, LogOut, User
} from 'lucide-react';
import './App.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import DataManager from './services/DataManager';
import LoginScreen from './components/LoginScreen';
import WashingSession from './components/WashingSession';
import Dashboard from './components/Dashboard';
import Leaderboard from './components/Leaderboard';
import ARMode from './components/ARMode';
import AICoach from './components/AICoach';
import Profile from './components/Profile';

function AppContent() {
  const { user, logout, loading } = useAuth();
  const [currentView, setCurrentView] = useState('home');
  const [rank, setRank] = useState(0);

  // Update rank when user changes
  useEffect(() => {
    if (user) {
      const newRank = DataManager.getUserRank(user.id);
      setRank(newRank);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="loading-screen">
        <motion.div
          className="loading-spinner"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <Shield className="w-12 h-12 text-green-500" />
        </motion.div>
        <p>Loading your health dashboard...</p>
      </div>
    );
  }

  // Show login screen if not authenticated
  if (!user) {
    return <LoginScreen />;
  }

  const features = [
    {
      icon: Camera,
      title: 'AI Hand Detection',
      desc: 'Real-time gesture recognition',
      color: 'from-teal-500 to-green-500'
    },
    {
      icon: Sparkles,
      title: 'AR Germ Visualization',
      desc: 'See germs disappear in real-time',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: Brain,
      title: 'Smart AI Coach',
      desc: 'Personalized hygiene assistant',
      color: 'from-teal-600 to-cyan-500'
    },
    {
      icon: Trophy,
      title: 'Gamification',
      desc: 'Streaks, badges, and rewards',
      color: 'from-green-600 to-teal-500'
    },
    {
      icon: Users,
      title: 'Team Battles',
      desc: 'Compete with universities',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      icon: BarChart3,
      title: 'AI Analytics',
      desc: 'Track your hygiene journey',
      color: 'from-cyan-500 to-green-500'
    }
  ];

  const renderHome = () => (
    <div className="home-view">
      {/* Hero Section */}
      <motion.div
        className="hero-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="hero-badge">
          <Shield className="w-4 h-4" />
          <span>AI-Powered Hygiene Guardian</span>
        </div>

        <h1 className="hero-title">
          Hand<span className="gradient-text">Guard</span> AI
        </h1>

        <p className="hero-subtitle">
          Your Hands. Your Health. Your AI Guardian.
        </p>

        {/* Quick Stats */}
        <div className="quick-stats">
          <div className="stat-card">
            <div className="stat-icon streak">
              <Zap className="w-6 h-6" />
            </div>
            <div className="stat-info">
              <div className="stat-value">{user.stats.currentStreak} Days</div>
              <div className="stat-label">Streak</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon score">
              <Target className="w-6 h-6" />
            </div>
            <div className="stat-info">
              <div className="stat-value">{user.stats.averageScore}%</div>
              <div className="stat-label">Avg Score</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon rank">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="stat-info">
              <div className="stat-value">#{rank}</div>
              <div className="stat-label">Rank</div>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="cta-buttons">
          <motion.button
            className="btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrentView('session')}
          >
            <Play className="w-5 h-5" />
            Start Washing Session
          </motion.button>

          <motion.button
            className="btn-secondary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrentView('ar')}
          >
            <Sparkles className="w-5 h-5" />
            Try AR Mode
          </motion.button>
        </div>
      </motion.div>

      {/* Features Grid */}
      <div className="features-section">
        <h2 className="section-title">Powerful AI Features</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="feature-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <div className={`feature-icon bg-gradient-to-br ${feature.color}`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* AI Coach Preview */}
      <div className="coach-preview">
        <div className="coach-avatar">
          <Droplet className="w-12 h-12 text-teal-500" />
          <div className="pulse-ring"></div>
        </div>
        <div className="coach-message">
          <p className="coach-text">
            "Hey {user.profile.name}! I'm Dr. Hydro, your AI hygiene coach.
            Let's make washing hands a healthy habit together! 💪"
          </p>
          <button className="coach-btn" onClick={() => setCurrentView('coach')}>
            Talk to Dr. Hydro
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app">
      {/* Navigation */}
      <nav className="nav-bar">
        <div className="nav-brand">
          <Shield className="w-8 h-8 text-teal-500" />
          <span className="brand-text">HandGuard AI</span>
        </div>

        <div className="nav-menu">
          <button
            className={`nav-item ${currentView === 'home' ? 'active' : ''}`}
            onClick={() => setCurrentView('home')}
          >
            <Heart className="w-5 h-5" />
            Home
          </button>
          <button
            className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <BarChart3 className="w-5 h-5" />
            Dashboard
          </button>
          <button
            className={`nav-item ${currentView === 'leaderboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('leaderboard')}
          >
            <Trophy className="w-5 h-5" />
            Leaderboard
          </button>
          <button
            className={`nav-item ${currentView === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentView('profile')}
          >
            <User className="w-5 h-5" />
            Profile
          </button>
          <button className="nav-item notification">
            <Bell className="w-5 h-5" />
            <span className="notification-badge">3</span>
          </button>
          <button
            className="nav-item logout-btn"
            onClick={logout}
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          {currentView === 'home' && renderHome()}
          {currentView === 'session' && <WashingSession onBack={() => setCurrentView('home')} />}
          {currentView === 'dashboard' && <Dashboard onBack={() => setCurrentView('home')} />}
          {currentView === 'leaderboard' && <Leaderboard onBack={() => setCurrentView('home')} />}
          {currentView === 'profile' && <Profile onBack={() => setCurrentView('home')} />}
          {currentView === 'ar' && <ARMode onBack={() => setCurrentView('home')} />}
          {currentView === 'coach' && <AICoach onBack={() => setCurrentView('home')} />}
        </AnimatePresence>
      </main>

      {/* Floating Action Button */}
      <motion.button
        className="fab"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setCurrentView('session')}
      >
        <Play className="w-6 h-6" />
      </motion.button>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
