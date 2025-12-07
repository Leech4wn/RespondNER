import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Initialize state by trying to read from localStorage first
  const [authUser, setAuthUser] = useState(() => {
    const storedUser = localStorage.getItem('authUser');
    try {
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      // If parsing fails, return null
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(true); // Add a loading state for initialization

  // This effect runs only once when the app starts
  useEffect(() => {
    // This part is just to ensure we don't show a flicker.
    // The initial state is already set above.
    setIsLoading(false);
  }, []);
  
  const login = (userData) => {
    // Save to localStorage as a JSON string
    localStorage.setItem('authUser', JSON.stringify(userData));
    // Save to React state
    setAuthUser(userData);
  };

  const logout = () => {
    // Remove from localStorage
    localStorage.removeItem('authUser');
    // Remove from React state
    setAuthUser(null);
  };

  const value = {
    user: authUser,
    isLoading, // We can expose this if we want a global loading spinner
    login,
    logout,
  };

  // While initializing, you can show a blank screen or a global loader
  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};