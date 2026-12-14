import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [vendorProfile, setVendorProfile] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('vc_token')));

  const saveSession = (token, nextUser, vendor = null) => {
    localStorage.setItem('vc_token', token);
    localStorage.setItem('vc_user', JSON.stringify(nextUser));
    setUser(nextUser);
    if (vendor) setVendorProfile(vendor);
  };

  const logout = () => {
    localStorage.removeItem('vc_token');
    localStorage.removeItem('vc_user');
    setUser(null);
    setVendorProfile(null);
  };

  const refreshProfile = async () => {
    const token = localStorage.getItem('vc_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.getMe();
      setUser(data.user);
      localStorage.setItem('vc_user', JSON.stringify(data.user));
      if (data.vendor) setVendorProfile(data.vendor);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        vendorProfile,
        setVendorProfile,
        loading,
        saveSession,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
