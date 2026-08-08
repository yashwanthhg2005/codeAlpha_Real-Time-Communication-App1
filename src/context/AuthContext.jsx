import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in (mock persistence)
    const storedUser = localStorage.getItem('connectsphere-user') || sessionStorage.getItem('connectsphere-user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Error parsing stored user data', e);
      }
    }
    setLoading(false);
  }, []);

  const login = (email, password, rememberMe) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simple mock validation
        if (!email.includes('@')) {
          reject(new Error('Invalid email address format.'));
          return;
        }
        if (password.length < 6) {
          reject(new Error('Password must be at least 6 characters.'));
          return;
        }

        // Generate user name from email
        const namePart = email.split('@')[0];
        const fullName = namePart.charAt(0).toUpperCase() + namePart.slice(1) + ' User';
        
        const userData = {
          email,
          fullName,
          avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${namePart}`,
        };

        setUser(userData);
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('connectsphere-user', JSON.stringify(userData));
        resolve(userData);
      }, 800);
    });
  };

  const signup = (fullName, email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!fullName || fullName.trim() === '') {
          reject(new Error('Full Name is required.'));
          return;
        }
        if (!email.includes('@')) {
          reject(new Error('Invalid email address.'));
          return;
        }
        if (password.length < 6) {
          reject(new Error('Password must be at least 6 characters.'));
          return;
        }

        const userData = {
          email,
          fullName,
          avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${email.split('@')[0]}`,
        };

        setUser(userData);
        sessionStorage.setItem('connectsphere-user', JSON.stringify(userData));
        resolve(userData);
      }, 800);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('connectsphere-user');
    sessionStorage.removeItem('connectsphere-user');
  };

  const updateProfile = (updatedData) => {
    setUser((prev) => {
      const newVal = { ...prev, ...updatedData };
      if (localStorage.getItem('connectsphere-user')) {
        localStorage.setItem('connectsphere-user', JSON.stringify(newVal));
      }
      if (sessionStorage.getItem('connectsphere-user')) {
        sessionStorage.setItem('connectsphere-user', JSON.stringify(newVal));
      }
      return newVal;
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
