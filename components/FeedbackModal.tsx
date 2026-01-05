
import React, { useState } from 'react';
import { X, MessageSquare, Star, Loader2, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { FEEDBACK_WEBHOOK_URL } from '@/constants';
import { useLocation } from 'react-router-dom';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();
  
  const [rating, setRating] = useState<number>(0);
  const [category, setCategory] = useState<string>('Suggestion');
  const [feedback, setFeedback] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!feedback.trim()) return;
    if (rating === 0) {
        alert("Please rate your experience.");
        return;
    }

    setStatus('submitting');

    try {
      const payload = {
        user_id: user?.id,
        email: user?.email,
        rating,
        category,
        feedback,
        page: location.pathname,
        timestamp: new Date().toISOString()
      };

      const response = await fetch(FEEDBACK_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Failed to submit');

      setStatus('success');
      
      // Auto close after a few seconds
      setTimeout(() => {
        handleClose();
      }, 4000);

    } catch (error) {
      setStatus('error');
    }
  };

  const handleClose = () => {
    onClose();
    // Reset state after transition
    setTimeout(() => {
        setStatus('idle');
        setFeedback('');
        setRating(0);
        setCategory('Suggestion');
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" 
        onClick={handleClose}
      ></div>
      
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-all animate-fade-in">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3 text-white">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
                    <MessageSquare size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-lg leading-tight">Product Feedback Loop</h3>
                    <p className="text-blue-100 text-xs opacity-90">Help us engineer a better Revenue OS.</p>
                </div>
            </div>
            <button 
                onClick={handleClose}
                className="text-white/70 hover:text-white hover:bg-white/10 rounded-full p-1 transition-colors"
            >
                <X size={20} />
            </button>
        </div>

        <div className="p-6">
            {status === 'success' ? (
                <div className="text-center py-8 animate-fade-in">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 size={32} />
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Thank You!</h4>
                    <p className="text-gray-600 dark:text-gray-300 max-w-xs mx-auto">
                        We have received your feedback and will take immediate action to improve your experience in the next update.
                    </p>
                    <button 
                        onClick={handleClose}
                        className="mt-6 text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                        Close Window
                    </button>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Rating */}
                    <div className="text-center">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            How is your experience with Lead Gen OS?
                        </label>
                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    onClick={() => setRating(star)}
                                    className={`p-1 transition-transform hover:scale-110 focus:outline-none ${rating >= star ? 'text-yellow-400 fill-current' : 'text-gray-300 dark:text-gray-600'}`}
                                >
                                    <Star size={32} fill={rating >= star ? "currentColor" : "none"} />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Category */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                            Feedback Type
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {['Bug Report', 'Feature Request', 'Suggestion', 'Other'].map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setCategory(cat)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                                        category === cat 
                                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' 
                                        : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Text Area */}
                    <div>
                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                            Your Thoughts
                        </label>
                        <textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Tell us what you love, what's broken, or what we should build next..."
                            className="w-full h-32 px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-sm text-gray-900 dark:text-white resize-none"
                        />
                    </div>

                    {status === 'error' && (
                        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                            <AlertCircle size={16} />
                            <span>Something went wrong. Please try again later.</span>
                        </div>
                    )}

                    <div className="pt-2">
                        <button
                            onClick={handleSubmit}
                            disabled={status === 'submitting' || !feedback.trim() || rating === 0}
                            className="w-full flex items-center justify-center gap-2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 py-3 rounded-xl font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gray-200/50 dark:shadow-none"
                        >
                            {status === 'submitting' ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Sending Feedback...
                                </>
                            ) : (
                                <>
                                    Submit Feedback
                                    <Send size={18} />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
