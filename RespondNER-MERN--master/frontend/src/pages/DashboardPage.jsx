import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

import DashboardView from './DashboardView';
import SummaryView from './SummaryView';
import AboutUsView from './AboutUsView';
import AccountsView from './AccountsView';
import ValidationPage from './ValidationPage'; // NEW: Import ValidationPage
import SideMenu from '../components/SideMenu'; 

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [selectedIndex, setSelectedIndex] = useState(0);

  // --- NEW: Add state for the last update time HERE ---
  const [lastUpdateTime, setLastUpdateTime] = useState(null);
  const [timeAgo, setTimeAgo] = useState('N/A');

  // This ref will help our timer access the latest state
  const lastUpdateTimeRef = useRef(lastUpdateTime);
  lastUpdateTimeRef.current = lastUpdateTime;

  // Set the initial update time once the component mounts (after login)
  useEffect(() => {
    // Set the initial time when the component first loads
    const initialTimestamp = new Date();
    setLastUpdateTime(initialTimestamp);

    const timer = setInterval(() => {
      // The timer's callback now reads from the ref, which always has the latest value
      if (lastUpdateTimeRef.current) {
        setTimeAgo(formatDistanceToNow(lastUpdateTimeRef.current, { addSuffix: true }));
      }
    }, 10000); // Update every 10 seconds for a smoother experience

    // Cleanup function to clear the timer when DashboardPage unmounts (e.g., on logout)
    return () => {
      clearInterval(timer);
    };
  }, []); // Empty array ensures this runs only once on initial load

  // This separate effect updates the timeAgo string IMMEDIATELY when lastUpdateTime changes
  useEffect(() => {
    if (lastUpdateTime) {
      setTimeAgo(formatDistanceToNow(lastUpdateTime, { addSuffix: true }));
    }
  }, [lastUpdateTime]);

  // If the user data is not yet loaded (e.g., page refresh), show a loading spinner
  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // This function is now passed to the child to allow it to reset the timer
  const handleRefresh = () => {
    setLastUpdateTime(new Date());
  };

  const handleSignOut = () => {
    // In a real app, you might want a confirmation dialog
    logout();
    navigate('/');
  };

  const handleSelectItem = (index) => {
    if (index === 5) { // Sign Out index
      if (!window.confirm("Are you sure you want to sign out?")) {
      return;
    }
      handleSignOut();
    } else {
      setSelectedIndex(index);
    }
  };

  const renderCurrentScreen = () => {
    switch (selectedIndex) {
      case 0: return <DashboardView timeAgo={timeAgo} onRefresh={handleRefresh} />;
      case 1: return <SummaryView />;
      case 2: return <AboutUsView />;
      case 3: return user.is_admin ? <AccountsView /> : <DashboardView timeAgo={timeAgo} onRefresh={handleRefresh} />;
      case 4: return user.is_admin ? <ValidationPage /> : <DashboardView timeAgo={timeAgo} onRefresh={handleRefresh} />;
      default: return <DashboardView timeAgo={timeAgo} onRefresh={handleRefresh} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <SideMenu
        user={user}
        selectedIndex={selectedIndex}
        onSelectItem={handleSelectItem}
      />
      <main className="flex-1 flex flex-col">
        {renderCurrentScreen()}
      </main>
    </div>
  );
};

export default DashboardPage;