import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, User, Building2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import '../styles/LoginScreen.css';

function LoginScreen({ onSwitchMode, mode = 'login' }) {
  const { login, signup, error: authError } = useAuth();
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    university: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setLocalError('');
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      setLocalError('Email is required');
      return false;
    }
    if (!formData.email.includes('@')) {
      setLocalError('Please enter a valid email');
      return false;
    }
    if (!formData.password.trim()) {
      setLocalError('Password is required');
      return false;
    }
    if (!isLogin) {
      if (!formData.name.trim()) {
        setLocalError('Name is required');
        return false;
      }
      if (formData.password.length < 6) {
        setLocalError('Password must be at least 6 characters');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await signup(formData.email, formData.password, formData.name, formData.university);
      }
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      email: '',
      password: '',
      name: '',
      university: '',
    });
    setLocalError('');
  };

  const error = localError || authError;

  return (
    <div className="login-screen">
      <motion.div
        className="login-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Logo Section */}
        <div className="login-header">
          <div className="login-logo">
            <Shield className="w-12 h-12 text-green-500" />
          </div>
          <h1 className="login-title">HandGuard AI</h1>
          <p className="login-subtitle">Your Hands. Your Health. Your AI Guardian.</p>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="login-form">
          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              <Mail className="w-4 h-4" />
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your.email@university.edu.pk"
              className="form-input"
              disabled={loading}
            />
          </div>

          {/* Name Field (Signup only) */}
          {!isLogin && (
            <motion.div
              className="form-group"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label htmlFor="name" className="form-label">
                <User className="w-4 h-4" />
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your Full Name"
                className="form-input"
                disabled={loading}
              />
            </motion.div>
          )}

          {/* University Field (Signup only) */}
          {!isLogin && (
            <motion.div
              className="form-group"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <label htmlFor="university" className="form-label">
                <Building2 className="w-4 h-4" />
                University
              </label>
              <input
                type="text"
                id="university"
                name="university"
                value={formData.university}
                onChange={handleChange}
                placeholder="e.g., GIKI, LUMS, IBA"
                className="form-input"
                disabled={loading}
              />
            </motion.div>
          )}

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              <Lock className="w-4 h-4" />
              Password
            </label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="form-input"
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              className="error-message"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {error}
            </motion.div>
          )}

          {/* Submit Button */}
          <motion.button
            type="submit"
            className="btn-submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                {isLogin ? 'Signing in...' : 'Creating account...'}
              </>
            ) : isLogin ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </motion.button>
        </form>

        {/* Toggle Mode */}
        <div className="login-footer">
          <p className="toggle-text">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            <button
              type="button"
              className="toggle-btn"
              onClick={toggleMode}
              disabled={loading}
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>

        {/* Demo Button */}
        <div className="demo-section">
          <p className="demo-text">Want to try the app?</p>
          <button
            type="button"
            className="demo-btn"
            onClick={() => {
              // Auto-fill with demo credentials
              setFormData({
                email: 'ali@giki.edu.pk',
                password: 'password123',
                name: '',
                university: '',
              });
              setIsLogin(true);
            }}
            disabled={loading}
          >
            Use Demo Account
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default LoginScreen;
