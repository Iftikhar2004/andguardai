// DataManager.js - Comprehensive LocalStorage management for HandGuard AI
class DataManager {
  static STORAGE_KEY = 'handguard_data';
  static CURRENT_USER_KEY = 'handguard_current_user';

  // Initialize storage with default structure if empty
  static initialize() {
    if (!localStorage.getItem(this.STORAGE_KEY)) {
      localStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify({
          users: [],
          sessions: [],
          achievements: [],
          leaderboard: [],
        })
      );
    }
  }

  // Get all data
  static getAllData() {
    this.initialize();
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY));
  }

  // USER MANAGEMENT
  static createUser(email, password, name, university = '') {
    this.initialize();
    const data = this.getAllData();

    // Check if user already exists
    if (data.users.find((u) => u.email === email)) {
      throw new Error('User already exists');
    }

    const userId = `user_${Date.now()}`;
    const newUser = {
      id: userId,
      email,
      password: this._hashPassword(password), // Simple hash (in production, use bcrypt)
      profile: {
        name,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
        university,
        joinedDate: new Date().toISOString(),
        bio: '',
      },
      stats: {
        totalWashes: 0,
        currentStreak: 0,
        longestStreak: 0,
        totalPoints: 0,
        averageScore: 0,
        totalGermsKilled: 0,
        rank: 0,
      },
      badges: [],
      settings: {
        notifications: true,
        darkMode: true,
        soundEnabled: true,
      },
      lastWashDate: null,
    };

    data.users.push(newUser);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    return newUser;
  }

  static login(email, password) {
    this.initialize();
    const data = this.getAllData();
    const user = data.users.find((u) => u.email === email);

    if (!user || user.password !== this._hashPassword(password)) {
      throw new Error('Invalid email or password');
    }

    // Set current user
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  }

  static logout() {
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  static getCurrentUser() {
    const currentUser = localStorage.getItem(this.CURRENT_USER_KEY);
    return currentUser ? JSON.parse(currentUser) : null;
  }

  static updateUserProfile(userId, updates) {
    this.initialize();
    const data = this.getAllData();
    const user = data.users.find((u) => u.id === userId);

    if (!user) throw new Error('User not found');

    user.profile = { ...user.profile, ...updates };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  }

  // SESSION MANAGEMENT
  static saveSession(userId, sessionData) {
    this.initialize();
    const data = this.getAllData();
    const user = data.users.find((u) => u.id === userId);

    if (!user) throw new Error('User not found');

    const sessionId = `session_${Date.now()}`;
    const newSession = {
      id: sessionId,
      userId,
      timestamp: new Date().toISOString(),
      duration: sessionData.duration, // in seconds
      stepsCompleted: sessionData.stepsCompleted || [],
      techniqueScore: sessionData.techniqueScore || 0,
      germsKilled: sessionData.germsKilled || 0,
      pointsEarned: sessionData.pointsEarned || 0,
      badges: sessionData.badges || [],
      handDetectionData: {
        avgConfidence: sessionData.avgConfidence || 0,
        movementQuality: sessionData.movementQuality || 0,
        coveragePercent: sessionData.coveragePercent || 0,
      },
    };

    data.sessions.push(newSession);

    // Update user stats
    user.stats.totalWashes += 1;
    user.stats.totalPoints += newSession.pointsEarned;
    user.stats.totalGermsKilled += newSession.germsKilled;

    // Update average score
    const allUserSessions = data.sessions.filter((s) => s.userId === userId);
    const totalScore = allUserSessions.reduce((sum, s) => sum + s.techniqueScore, 0) + newSession.techniqueScore;
    user.stats.averageScore = Math.round(totalScore / (allUserSessions.length + 1));

    // Update streak
    const today = new Date().toDateString();
    const lastWash = user.lastWashDate ? new Date(user.lastWashDate).toDateString() : null;

    if (lastWash === today) {
      // Same day, don't increase streak
    } else if (lastWash === new Date(Date.now() - 86400000).toDateString()) {
      // Yesterday, continue streak
      user.stats.currentStreak += 1;
    } else {
      // Not consecutive, reset streak
      user.stats.currentStreak = 1;
    }

    user.lastWashDate = new Date().toISOString();

    if (user.stats.currentStreak > user.stats.longestStreak) {
      user.stats.longestStreak = user.stats.currentStreak;
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));

    return newSession;
  }

  static getSessions(userId) {
    this.initialize();
    const data = this.getAllData();
    return data.sessions.filter((s) => s.userId === userId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  static getSessionStats(userId) {
    const sessions = this.getSessions(userId);
    if (sessions.length === 0) return null;

    const lastWeek = sessions.filter((s) => {
      const sessionDate = new Date(s.timestamp);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return sessionDate >= weekAgo;
    });

    return {
      totalSessions: sessions.length,
      thisWeekSessions: lastWeek.length,
      avgScore: Math.round(sessions.reduce((sum, s) => sum + s.techniqueScore, 0) / sessions.length),
      bestScore: Math.max(...sessions.map((s) => s.techniqueScore)),
      totalGermsKilled: sessions.reduce((sum, s) => sum + s.germsKilled, 0),
      totalPointsEarned: sessions.reduce((sum, s) => sum + s.pointsEarned, 0),
    };
  }

  // LEADERBOARD
  static getLeaderboard() {
    this.initialize();
    const data = this.getAllData();

    const leaderboard = data.users
      .map((user) => ({
        id: user.id,
        name: user.profile.name,
        university: user.profile.university,
        avatar: user.profile.avatar,
        totalWashes: user.stats.totalWashes,
        totalPoints: user.stats.totalPoints,
        currentStreak: user.stats.currentStreak,
        averageScore: user.stats.averageScore,
      }))
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .map((user, index) => ({
        ...user,
        rank: index + 1,
      }));

    return leaderboard;
  }

  static getUniversityLeaderboard(university) {
    return this.getLeaderboard().filter((u) => u.university === university);
  }

  static getUserRank(userId) {
    const leaderboard = this.getLeaderboard();
    return leaderboard.find((u) => u.id === userId)?.rank || 0;
  }

  // BADGES AND ACHIEVEMENTS
  static awardBadge(userId, badgeId, badgeName) {
    this.initialize();
    const data = this.getAllData();
    const user = data.users.find((u) => u.id === userId);

    if (!user) throw new Error('User not found');

    if (!user.badges.find((b) => b.id === badgeId)) {
      user.badges.push({
        id: badgeId,
        name: badgeName,
        awardedAt: new Date().toISOString(),
      });

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
      return true;
    }

    return false;
  }

  static getBadges(userId) {
    this.initialize();
    const data = this.getAllData();
    const user = data.users.find((u) => u.id === userId);
    return user ? user.badges : [];
  }

  // UTILITY FUNCTIONS
  static _hashPassword(password) {
    // Simple hash for demo (NOT for production - use bcrypt)
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return `hash_${Math.abs(hash)}`;
  }

  static clearAllData() {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  // DEMO DATA (for testing)
  static addDemoUsers() {
    try {
      this.clearAllData();

      // Create demo users
      const user1 = this.createUser('ali@giki.edu.pk', 'password123', 'Ali Hassan', 'GIKI');
      const user2 = this.createUser('fatima@giki.edu.pk', 'password123', 'Fatima Khan', 'GIKI');
      const user3 = this.createUser('ahmed@lums.edu.pk', 'password123', 'Ahmed Ali', 'LUMS');

      // Add demo sessions for rankings
      for (let i = 0; i < 5; i++) {
        this.saveSession(user1.id, {
          duration: 40 + Math.random() * 20,
          stepsCompleted: [1, 2, 3, 4, 5, 6],
          techniqueScore: 85 + Math.random() * 15,
          germsKilled: Math.floor(100000 + Math.random() * 500000),
          pointsEarned: 150 + Math.floor(Math.random() * 100),
          avgConfidence: 0.85 + Math.random() * 0.1,
          movementQuality: 0.8 + Math.random() * 0.15,
          coveragePercent: 90 + Math.random() * 8,
        });
      }

      for (let i = 0; i < 3; i++) {
        this.saveSession(user2.id, {
          duration: 35 + Math.random() * 15,
          stepsCompleted: [1, 2, 3, 4, 5, 6],
          techniqueScore: 78 + Math.random() * 12,
          germsKilled: Math.floor(80000 + Math.random() * 400000),
          pointsEarned: 120 + Math.floor(Math.random() * 80),
          avgConfidence: 0.8 + Math.random() * 0.1,
          movementQuality: 0.75 + Math.random() * 0.15,
          coveragePercent: 85 + Math.random() * 10,
        });
      }

      for (let i = 0; i < 7; i++) {
        this.saveSession(user3.id, {
          duration: 45 + Math.random() * 25,
          stepsCompleted: [1, 2, 3, 4, 5, 6],
          techniqueScore: 90 + Math.random() * 8,
          germsKilled: Math.floor(120000 + Math.random() * 600000),
          pointsEarned: 200 + Math.floor(Math.random() * 150),
          avgConfidence: 0.88 + Math.random() * 0.1,
          movementQuality: 0.85 + Math.random() * 0.12,
          coveragePercent: 92 + Math.random() * 6,
        });
      }

      console.log('Demo data added successfully');
      return { user1, user2, user3 };
    } catch (error) {
      console.error('Error adding demo data:', error);
    }
  }
}

export default DataManager;
