import { motion } from 'framer-motion';
import { ArrowLeft, Trophy, Medal, Award, TrendingUp, Users } from 'lucide-react';
import '../styles/Leaderboard.css';

const Leaderboard = ({ userRank, onBack }) => {
  const topUsers = [
    { rank: 1, name: 'Ali Khan', university: 'UET Peshawar', points: 5420, streak: 28, avatar: '👨‍🎓' },
    { rank: 2, name: 'Fatima Ahmed', university: 'University of Peshawar', points: 5180, streak: 25, avatar: '👩‍🎓' },
    { rank: 3, name: 'Hassan Ali', university: 'GIKI', points: 4890, streak: 22, avatar: '👨‍💻' },
    { rank: 4, name: 'Ayesha Malik', university: 'Islamia College', points: 4650, streak: 20, avatar: '👩‍💼' },
    { rank: 5, name: 'Omar Farooq', university: 'AWKUM', points: 4420, streak: 19, avatar: '👨‍🔬' },
    { rank: 6, name: 'Sara Iqbal', university: 'KMU', points: 4200, streak: 18, avatar: '👩‍⚕️' },
    { rank: 7, name: 'Bilal Shah', university: 'FATA University', points: 3980, streak: 16, avatar: '👨‍🎓' },
    { rank: 8, name: 'Zainab Khan', university: 'SBBWU', points: 3750, streak: 15, avatar: '👩‍🎓' },
    { rank: 9, name: 'Ahmed Raza', university: 'KUST', points: 3520, streak: 14, avatar: '👨‍💼' },
    { rank: 10, name: 'Maryam Ali', university: 'UST Bannu', points: 3290, streak: 12, avatar: '👩‍🔬' }
  ];

  const universityLeaderboard = [
    { rank: 1, name: 'UET Peshawar', members: 1247, totalPoints: 342850, badge: '🏆' },
    { rank: 2, name: 'University of Peshawar', members: 1893, totalPoints: 318920, badge: '🥈' },
    { rank: 3, name: 'GIKI', members: 856, totalPoints: 295400, badge: '🥉' },
    { rank: 4, name: 'Islamia College', members: 1456, totalPoints: 278650, badge: '🎖️' },
    { rank: 5, name: 'AWKUM', members: 1123, totalPoints: 256780, badge: '🏅' }
  ];

  const getMedalColor = (rank) => {
    switch (rank) {
      case 1: return 'gold';
      case 2: return 'silver';
      case 3: return 'bronze';
      default: return 'default';
    }
  };

  return (
    <motion.div
      className="leaderboard"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="leaderboard-header">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="leaderboard-title">Leaderboard</h2>
        <Trophy className="w-6 h-6 text-yellow-500" />
      </div>

      <div className="leaderboard-content">
        {/* Top 3 Podium */}
        <div className="podium">
          <motion.div
            className="podium-place second"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="place-avatar">{topUsers[1].avatar}</div>
            <div className="place-medal silver">
              <Medal className="w-6 h-6" />
            </div>
            <div className="place-name">{topUsers[1].name}</div>
            <div className="place-points">{topUsers[1].points} pts</div>
            <div className="place-rank">2</div>
          </motion.div>

          <motion.div
            className="podium-place first"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="crown">👑</div>
            <div className="place-avatar">{topUsers[0].avatar}</div>
            <div className="place-medal gold">
              <Trophy className="w-8 h-8" />
            </div>
            <div className="place-name">{topUsers[0].name}</div>
            <div className="place-points">{topUsers[0].points} pts</div>
            <div className="place-rank">1</div>
          </motion.div>

          <motion.div
            className="podium-place third"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="place-avatar">{topUsers[2].avatar}</div>
            <div className="place-medal bronze">
              <Medal className="w-5 h-5" />
            </div>
            <div className="place-name">{topUsers[2].name}</div>
            <div className="place-points">{topUsers[2].points} pts</div>
            <div className="place-rank">3</div>
          </motion.div>
        </div>

        {/* Individual Rankings */}
        <div className="rankings-section">
          <h3 className="section-heading">
            <Users className="w-5 h-5" />
            Top Hygiene Heroes
          </h3>
          <div className="rankings-list">
            {topUsers.slice(3).map((user, index) => (
              <motion.div
                key={user.rank}
                className={`rank-card ${user.rank === userRank ? 'current-user' : ''}`}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="rank-number">{user.rank}</div>
                <div className="rank-avatar">{user.avatar}</div>
                <div className="rank-info">
                  <div className="rank-name">{user.name}</div>
                  <div className="rank-university">{user.university}</div>
                </div>
                <div className="rank-stats">
                  <div className="rank-points">{user.points} pts</div>
                  <div className="rank-streak">🔥 {user.streak} days</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* University Rankings */}
        <div className="rankings-section">
          <h3 className="section-heading">
            <TrendingUp className="w-5 h-5" />
            University Rankings
          </h3>
          <div className="university-list">
            {universityLeaderboard.map((uni, index) => (
              <motion.div
                key={uni.rank}
                className="university-card"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="uni-badge">{uni.badge}</div>
                <div className="uni-info">
                  <div className="uni-name">{uni.name}</div>
                  <div className="uni-members">{uni.members} members</div>
                </div>
                <div className="uni-stats">
                  <div className="uni-points">{uni.totalPoints.toLocaleString()} pts</div>
                  <div className="uni-rank">#{uni.rank}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Your Rank Card */}
        {userRank && (
          <div className="your-rank-card">
            <div className="your-rank-header">
              <Award className="w-5 h-5" />
              Your Current Rank
            </div>
            <div className="your-rank-value">#{userRank}</div>
            <div className="your-rank-message">
              Keep washing to climb the leaderboard!
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Leaderboard;
