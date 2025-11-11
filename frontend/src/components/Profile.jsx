import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Mail, Building2, Calendar, Edit2, Save, X,
  Zap, Trophy, Target, Heart, Award, TrendingUp
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Profile.css';

function Profile({ onBack }) {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: user?.profile.name || '',
    bio: user?.profile.bio || '',
    university: user?.profile.university || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    setLoading(true);
    try {
      await updateProfile({
        name: formData.name,
        bio: formData.bio,
        university: formData.university,
      });
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.profile.name || '',
      bio: user?.profile.bio || '',
      university: user?.profile.university || '',
    });
    setIsEditing(false);
    setError('');
  };

  const joinedDate = new Date(user?.profile.joinedDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <motion.div
      className="profile-view"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
    >
      <div className="profile-container">
        {/* Header */}
        <div className="profile-header">
          <motion.button
            className="back-btn"
            onClick={onBack}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            ← Back
          </motion.button>
          <h1 className="page-title">Your Profile</h1>
          {!isEditing && (
            <motion.button
              className="edit-btn"
              onClick={() => setIsEditing(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </motion.button>
          )}
        </div>

        {/* Profile Card */}
        <div className="profile-card">
          {/* Avatar */}
          <div className="avatar-section">
            <img
              src={user?.profile.avatar}
              alt={user?.profile.name}
              className="avatar-image"
            />
            <div className="avatar-badge">
              <Heart className="w-5 h-5" />
            </div>
          </div>

          {/* User Info */}
          {!isEditing ? (
            <div className="profile-info">
              <h2 className="profile-name">{user?.profile.name}</h2>
              <div className="info-row">
                <Mail className="w-4 h-4" />
                <span>{user?.email}</span>
              </div>
              {user?.profile.university && (
                <div className="info-row">
                  <Building2 className="w-4 h-4" />
                  <span>{user?.profile.university}</span>
                </div>
              )}
              <div className="info-row">
                <Calendar className="w-4 h-4" />
                <span>Joined {joinedDate}</span>
              </div>
              {user?.profile.bio && (
                <p className="profile-bio">{user?.profile.bio}</p>
              )}
            </div>
          ) : (
            <form className="profile-edit-form" onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>University</label>
                <input
                  type="text"
                  name="university"
                  value={formData.university}
                  onChange={handleChange}
                  placeholder="e.g., GIKI, LUMS, IBA"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell us about yourself"
                  rows="3"
                  disabled={loading}
                />
              </div>

              {error && <div className="error-message">{error}</div>}

              <div className="form-actions">
                <motion.button
                  type="submit"
                  className="btn-save"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Save className="w-4 h-4" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </motion.button>
                <motion.button
                  type="button"
                  className="btn-cancel"
                  onClick={handleCancel}
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <X className="w-4 h-4" />
                  Cancel
                </motion.button>
              </div>
            </form>
          )}
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <motion.div
            className="stat-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="stat-icon zap">
              <Zap className="w-6 h-6" />
            </div>
            <div className="stat-content">
              <div className="stat-label">Current Streak</div>
              <div className="stat-value">{user?.stats.currentStreak} Days</div>
            </div>
          </motion.div>

          <motion.div
            className="stat-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="stat-icon target">
              <Target className="w-6 h-6" />
            </div>
            <div className="stat-content">
              <div className="stat-label">Avg Technique Score</div>
              <div className="stat-value">{user?.stats.averageScore}%</div>
            </div>
          </motion.div>

          <motion.div
            className="stat-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="stat-icon trophy">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="stat-content">
              <div className="stat-label">Total Sessions</div>
              <div className="stat-value">{user?.stats.totalWashes}</div>
            </div>
          </motion.div>

          <motion.div
            className="stat-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="stat-icon points">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="stat-content">
              <div className="stat-label">Total Points</div>
              <div className="stat-value">{user?.stats.totalPoints}</div>
            </div>
          </motion.div>

          <motion.div
            className="stat-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="stat-icon germs">
              <Award className="w-6 h-6" />
            </div>
            <div className="stat-content">
              <div className="stat-label">Germs Eliminated</div>
              <div className="stat-value">{(user?.stats.totalGermsKilled / 1000000).toFixed(1)}M</div>
            </div>
          </motion.div>

          <motion.div
            className="stat-item"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="stat-icon streak-best">
              <Zap className="w-6 h-6" />
            </div>
            <div className="stat-content">
              <div className="stat-label">Longest Streak</div>
              <div className="stat-value">{user?.stats.longestStreak} Days</div>
            </div>
          </motion.div>
        </div>

        {/* Badges Section */}
        {user?.badges && user.badges.length > 0 && (
          <div className="badges-section">
            <h3 className="section-title">Achievements</h3>
            <div className="badges-grid">
              {user.badges.map((badge, index) => (
                <motion.div
                  key={index}
                  className="badge-item"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.1 }}
                >
                  <div className="badge-icon">
                    <Award className="w-6 h-6" />
                  </div>
                  <div className="badge-name">{badge.name}</div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default Profile;
