import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, Calendar, Award, Zap, Target, Droplet, Heart } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import DataManager from '../services/DataManager';
import '../styles/Dashboard.css';

function Dashboard({ onBack }) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyProgress, setMonthlyProgress] = useState([]);

  useEffect(() => {
    if (user) {
      // Get real user sessions
      const userSessions = DataManager.getSessions(user.id);
      setSessions(userSessions);

      // Generate weekly data from sessions
      const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const weekly = weekDays.map((day, index) => {
        const dayDate = new Date();
        dayDate.setDate(dayDate.getDate() - (6 - index));

        const daySessions = userSessions.filter(s => {
          const sessionDate = new Date(s.timestamp);
          return sessionDate.toDateString() === dayDate.toDateString();
        });

        return {
          day,
          washes: daySessions.length,
          score: daySessions.length > 0
            ? Math.round(daySessions.reduce((sum, s) => sum + s.techniqueScore, 0) / daySessions.length)
            : 0
        };
      });
      setWeeklyData(weekly);

      // Generate monthly data
      const monthlyWeeks = [];
      for (let w = 0; w < 4; w++) {
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - (28 - w * 7));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);

        const weekSessions = userSessions.filter(s => {
          const sessionDate = new Date(s.timestamp);
          return sessionDate >= weekStart && sessionDate <= weekEnd;
        });

        monthlyWeeks.push({
          week: `Week ${w + 1}`,
          germs: weekSessions.reduce((sum, s) => sum + s.germsKilled, 0),
          washes: weekSessions.length
        });
      }
      setMonthlyProgress(monthlyWeeks);
    }
  }, [user]);

  const badges = [
    { name: 'Week Warrior', icon: '🔥', unlocked: user?.stats.currentStreak >= 7, desc: '7-day streak' },
    { name: 'Technique Master', icon: '🎯', unlocked: user?.stats.averageScore >= 90, desc: '90%+ score' },
    { name: 'Germ Slayer', icon: '💪', unlocked: user?.stats.totalGermsKilled > 1000000, desc: '1M germs killed' },
    { name: 'Night Owl', icon: '🦉', unlocked: false, desc: 'Wash before bed' },
    { name: 'Perfectionist', icon: '💯', unlocked: user?.stats.totalWashes >= 10, desc: '10+ sessions' },
    { name: 'Team Player', icon: '👥', unlocked: false, desc: 'Join a team' }
  ];

  const healthMetrics = [
    {
      label: 'Potential Illnesses Prevented',
      value: Math.max(0, Math.floor(user?.stats.totalWashes / 5) || 0),
      icon: Heart,
      color: 'red'
    },
    {
      label: 'Sick Days Saved',
      value: Math.max(0, Math.floor(user?.stats.currentStreak / 2) || 0),
      icon: Calendar,
      color: 'blue'
    },
    {
      label: 'Health Score',
      value: `${user?.stats.averageScore}/100`,
      icon: TrendingUp,
      color: 'green'
    }
  ];

  return (
    <motion.div
      className="dashboard"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="dashboard-header">
        <motion.button
          className="back-btn"
          onClick={onBack}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        <h2 className="dashboard-title">Your Health Analytics</h2>
        <TrendingUp className="w-6 h-6 text-teal-500" />
      </div>

      <div className="dashboard-content">
        {/* Stats Overview */}
        <div className="stats-overview">
          <motion.div
            className="stat-box streak"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="stat-icon">
              <Zap className="w-8 h-8" />
            </div>
            <div className="stat-data">
              <div className="stat-value">{user?.stats.currentStreak || 0}</div>
              <div className="stat-label">Day Streak</div>
              <div className="stat-trend">Keep it going!</div>
            </div>
          </motion.div>

          <motion.div
            className="stat-box score"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="stat-icon">
              <Target className="w-8 h-8" />
            </div>
            <div className="stat-data">
              <div className="stat-value">{user?.stats.averageScore || 0}%</div>
              <div className="stat-label">Avg Technique</div>
              <div className="stat-trend">Improving</div>
            </div>
          </motion.div>

          <motion.div
            className="stat-box germs"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="stat-icon">
              <Droplet className="w-8 h-8" />
            </div>
            <div className="stat-data">
              <div className="stat-value">{(user?.stats.totalGermsKilled / 1000000).toFixed(1) || 0}M</div>
              <div className="stat-label">Germs Killed</div>
              <div className="stat-trend">Total</div>
            </div>
          </motion.div>

          <motion.div
            className="stat-box washes"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="stat-icon">
              <Award className="w-8 h-8" />
            </div>
            <div className="stat-data">
              <div className="stat-value">{user?.stats.totalWashes || 0}</div>
              <div className="stat-label">Sessions</div>
              <div className="stat-trend">Keep washing!</div>
            </div>
          </motion.div>
        </div>

        {/* Weekly Chart */}
        <motion.div
          className="chart-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="chart-title">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '2px solid #00b599' }} />
              <Bar dataKey="washes" fill="#00b599" name="Washes" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Monthly Progress */}
        <motion.div
          className="chart-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="chart-title">Monthly Germs Eliminated</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyProgress}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '2px solid #00d4aa' }} />
              <Area type="monotone" dataKey="germs" fill="#00d4aa" stroke="#00b599" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Health Metrics */}
        <div className="health-metrics">
          {healthMetrics.map((metric, index) => (
            <motion.div
              key={index}
              className="metric-card"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
            >
              <metric.icon className={`w-8 h-8 text-${metric.color}-500`} />
              <div className="metric-content">
                <div className="metric-label">{metric.label}</div>
                <div className="metric-value">{metric.value}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Badges */}
        <motion.div
          className="badges-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          <h3 className="section-title">Achievements Unlocked</h3>
          <div className="badges-grid">
            {badges.map((badge, index) => (
              <motion.div
                key={index}
                className={`badge ${badge.unlocked ? 'unlocked' : 'locked'}`}
                whileHover={{ scale: 1.05 }}
              >
                <div className="badge-icon">{badge.icon}</div>
                <div className="badge-name">{badge.name}</div>
                <div className="badge-desc">{badge.desc}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default Dashboard;
