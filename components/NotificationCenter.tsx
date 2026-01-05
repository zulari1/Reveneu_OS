
import React from 'react';
import { AppNotification } from '../types';
import { Bell, AlertTriangle, Info, Zap, CreditCard, Clock, CheckCircle2, X } from 'lucide-react';

interface NotificationCenterProps {
  notifications: AppNotification[];
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications, isOpen, onClose, isLoading }) => {
  if (!isOpen) return null;

  const getIcon = (type: string, severity: string) => {
      if (type.includes('payment') || type.includes('tier')) return <CreditCard size={18} />;
      if (type.includes('feature')) return <Zap size={18} />;
      if (severity === 'error') return <AlertTriangle size={18} />;
      if (severity === 'warning') return <AlertTriangle size={18} />;
      return <Info size={18} />;
  };

  const getStyles = (severity: string) => {
      switch(severity) {
          case 'error': return 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900 text-red-700 dark:text-red-400';
          case 'warning': return 'bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900 text-amber-700 dark:text-amber-400';
          default: return 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900 text-blue-700 dark:text-blue-400';
      }
  };

  const formatDuration = (until: string) => {
      const now = new Date();
      const end = new Date(until);
      const diffMs = end.getTime() - now.getTime();
      
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) return `Expires in ${days} days`;
      if (hours > 0) return `Expires in ${hours}h ${minutes}m`;
      if (minutes > 0) return `Expires in ${minutes}m`;
      return "Expiring soon";
  };

  return (
    <>
        <div className="fixed inset-0 z-40 bg-transparent" onClick={onClose}></div>
        <div className="absolute right-0 top-12 w-80 md:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden animate-fade-in origin-top-right">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-750">
                <div className="flex items-center gap-2">
                    <Bell size={16} className="text-gray-500 dark:text-gray-400" />
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm">Notifications</h3>
                    <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full text-xs font-medium">
                        {notifications.length}
                    </span>
                </div>
                {/* Close for mobile */}
                <button onClick={onClose} className="md:hidden text-gray-400">
                    <X size={18} />
                </button>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
                {isLoading ? (
                    <div className="p-8 text-center text-gray-400 text-sm">Updating alerts...</div>
                ) : notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400 flex flex-col items-center">
                        <CheckCircle2 size={32} className="mb-2 text-green-500 opacity-50" />
                        <p className="text-sm">All caught up!</p>
                        <p className="text-xs text-gray-400">No active alerts at this time.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {notifications.map((note) => (
                            <div key={note.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors relative group">
                                <div className="flex gap-3">
                                    <div className={`p-2 rounded-lg h-fit ${getStyles(note.severity)}`}>
                                        {getIcon(note.type, note.severity)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-snug">
                                                {note.type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                                            </h4>
                                            {note.priority === 'high' && (
                                                <span className="text-[10px] font-bold bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-1.5 py-0.5 rounded uppercase">
                                                    High
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-600 dark:text-gray-300 mb-2 leading-relaxed">
                                            {note.message}
                                        </p>
                                        <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium">
                                            <Clock size={10} />
                                            {formatDuration(note.activeUntil)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            {notifications.length > 0 && (
                <div className="p-2 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750 text-center">
                    <button onClick={onClose} className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 font-medium transition-colors">
                        Close Notification Center
                    </button>
                </div>
            )}
        </div>
    </>
  );
};
