
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { Menu, X, Bell, MessageSquarePlus } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTier } from '@/hooks/useTier';
import { useProfile } from '@/hooks/useProfile';
import { useNotifications } from '@/hooks/useNotifications';
import { FeedbackModal } from './FeedbackModal';
import { NotificationCenter } from './NotificationCenter';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  const { notifications, activeCount, hasHighPriority, loading: notificationsLoading } = useNotifications();

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
             (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  const location = useLocation();
  const { profile } = useProfile();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Overview';
    const title = path.substring(1).replace(/-/g, ' ');
    return title.charAt(0).toUpperCase() + title.slice(1);
  };

  const getInitials = () => {
    if (profile?.full_name) {
      const parts = profile.full_name.split(' ');
      return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2);
    }
    return 'U';
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />

      {/* Mobile Sidebar Overlay */}
      <div 
        className={`fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm transition-opacity md:hidden ${mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setMobileMenuOpen(false)}
      ></div>

      <Sidebar 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)} 
        isDark={isDark} 
        toggleTheme={toggleTheme}
        onOpenFeedback={() => {
            setMobileMenuOpen(false); // Close sidebar on mobile when opening modal
            setIsFeedbackOpen(true);
        }}
      />
      
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-30 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileMenuOpen(true)} className="p-1 -ml-1 text-gray-600 dark:text-gray-300">
            <Menu size={24} />
          </button>
          <span className="font-bold text-lg dark:text-white">Revenue OS</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsFeedbackOpen(true)} className="p-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400">
             <MessageSquarePlus size={20} />
          </button>
          <div className="relative">
             <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 relative"
             >
                <Bell size={20} />
                {activeCount > 0 && (
                    <span className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-white dark:border-gray-900 ${hasHighPriority ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`}></span>
                )}
             </button>
             {/* Mobile Notification Popover logic handles mostly same as desktop but positioned differently if needed, keeping unified for now */}
             <div className="absolute right-[-50px] top-10">
                 <NotificationCenter 
                    notifications={notifications} 
                    isOpen={isNotificationsOpen} 
                    onClose={() => setIsNotificationsOpen(false)} 
                    isLoading={notificationsLoading}
                 />
             </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400">
            {getInitials()}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-14 md:mt-0 transition-all duration-300">
        <header className="hidden md:flex justify-between items-center mb-8 relative">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{getPageTitle()}</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
                onClick={() => setIsFeedbackOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
            >
                <MessageSquarePlus size={16} />
                Feedback
            </button>
            <div className="relative">
                <button 
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors relative focus:outline-none"
                >
                    <Bell size={20} />
                    {activeCount > 0 && (
                        <span className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-white dark:border-gray-900 ${hasHighPriority ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`}></span>
                    )}
                </button>
                <NotificationCenter 
                    notifications={notifications} 
                    isOpen={isNotificationsOpen} 
                    onClose={() => setIsNotificationsOpen(false)} 
                    isLoading={notificationsLoading}
                />
            </div>
          </div>
        </header>
        
        {children}
      </main>
    </div>
  );
};

export default Layout;
