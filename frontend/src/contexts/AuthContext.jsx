import { createContext, useContext, useState, useEffect } from 'react';
import DataManager from '../services/DataManager';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state on mount
  useEffect(() => {
    DataManager.initialize();
    const currentUser = DataManager.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    } else {
      // Auto-login demo user for testing
      try {
        const demoUsers = DataManager.addDemoUsers();
        if (demoUsers) {
          const loggedIn = DataManager.login('ali@giki.edu.pk', 'password123');
          setUser(loggedIn);
        }
      } catch (error) {
        console.log('Demo user already exists or error creating');
      }
    }
    setLoading(false);
  }, []);

  const signup = (email, password, name, university) => {
    try {
      setError(null);
      const newUser = DataManager.createUser(email, password, name, university);
      setUser(newUser);
      return newUser;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const login = (email, password) => {
    try {
      setError(null);
      const loggedInUser = DataManager.login(email, password);
      setUser(loggedInUser);
      return loggedInUser;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = () => {
    DataManager.logout();
    setUser(null);
    setError(null);
  };

  const updateProfile = (updates) => {
    if (!user) return;
    try {
      setError(null);
      const updatedUser = DataManager.updateUserProfile(user.id, updates);
      setUser(updatedUser);
      return updatedUser;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const saveSession = (sessionData) => {
    if (!user) throw new Error('No user logged in');
    try {
      setError(null);
      const session = DataManager.saveSession(user.id, sessionData);
      // Update current user with new stats
      const updatedUser = DataManager.getCurrentUser();
      setUser(updatedUser);
      return session;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = {
    user,
    loading,
    error,
    signup,
    login,
    logout,
    updateProfile,
    saveSession,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
