
import React, { useState } from 'react';
import { useTier } from '../../hooks/useTier';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { PAYMENT_WEBHOOK_URL } from '../../constants';
import { Check, Loader2, ArrowRight, Mail, Clock, Shield, CreditCard, FileText } from 'lucide-react';

const PRICING = {
  2: { name: 'Professional', price: 2500, currency: 'PKR', features: ['2,000 leads/month', '6 AI agents active', 'Advanced analytics', 'Priority email support'] },
  3: { name: 'Enterprise', price: 7500, currency: 'PKR', features: ['Unlimited leads', '8 AI agents + custom workflows', 'WhatsApp channel', 'Voice AI integration', 'Dedicated support'] }
} as const;

export const PaymentSection: React.FC = () => {
  const { user } = useAuth();
  const { data: tierData, loading: tierLoading, refetch: refetchTier } = useTier();
  const { profile } = useProfile();
  const [upgrading, setUpgrading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpgrade = async (targetTier: 2 | 3) => {
    if (!user || !user.email) {
      setError("User email is required for payment.");
      return;
    }
    
    setUpgrading(targetTier);
    setError(null);

    try {
      const selectedPlan = PRICING[targetTier];
      
      const payload = {
          user_id: user.id,
          email: user.email,
          current_tier: String(tierData?.tier || 1),
          requested_tier: String(targetTier),
          amount: selectedPlan.price,
          currency: selectedPlan.currency,
          timestamp: new Date().toISOString()
      };
      
      console.log("Sending payment payload:", payload);

      // Use text/plain to avoid CORS preflight options request which often fails on webhooks
      const response = await fetch(PAYMENT_WEBHOOK_URL, {
        method: 'POST',
        headers: { 
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`System busy (${response.status}). Please try again.`);
      }

      // UX: Show immediate feedback
      alert("Upgrade request received. Invoice is being prepared and will be sent to your email.");
      
      // Trigger a refresh of the tier data
      refetchTier();
      
    } catch (err: any) {
      console.error("Payment upgrade error:", err);
      const message = err.message === 'Failed to fetch' 
        ? 'Unable to connect to payment server. This may be a CORS issue or network interruption.' 
        : (err.message || 'Unable to process request.');
      setError(message);
    } finally {
      setUpgrading(null);
    }
  };

  if (tierLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  // Pending Payment UX - Trust Safe
  if (tierData?.paymentStatus === 'Pending') {
    return (
        <div className="max-w-lg mx-auto text-center animate-fade-in">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-yellow-200 dark:border-yellow-900/50 p-8 shadow-lg">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full mb-6">
                    <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400 animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Payment Verification in Progress
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                    We’re confirming your payment. Your access will upgrade automatically once confirmed.
                </p>
                {tierData.invoiceUrl && (
                    <a href={tierData.invoiceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-blue-600 hover:underline mb-4">
                        <FileText size={16} /> View Invoice
                    </a>
                )}
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 text-sm text-gray-600 dark:text-gray-300">
                    <p>Usually takes 1-2 hours during business days.</p>
                </div>
                <button onClick={() => refetchTier()} className="mt-6 text-sm text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1 mx-auto transition-colors">
                    <Loader2 size={12} /> Check Status
                </button>
            </div>
        </div>
    );
  }

  const currentTier = tierData?.tier || 1;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Subscription & Billing</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Manage your plan and payment methods.</p>
        </div>
        {tierData?.accountStatus === 'trial' && (
            <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded dark:bg-blue-200 dark:text-blue-800">
                Trial Active
            </span>
        )}
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="font-bold text-blue-900 dark:text-blue-100 text-lg">
                {tierData?.tierName || 'Starter'} Plan
              </p>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                tierData?.paymentStatus === 'Paid' 
                  ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400'
                  : 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400'
              }`}>
                {tierData?.paymentStatus === 'Paid' ? 'Active' : 'Verification Needed'}
              </span>
            </div>
            {tierData?.subscriptionEndDate && (
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Valid until {new Date(tierData.subscriptionEndDate).toLocaleDateString()}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-sm text-blue-700 dark:text-blue-300">Secure Account</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm flex items-start gap-2">
          <span className="font-bold">Error:</span> {error}
        </div>
      )}

      {currentTier < 3 && (
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 dark:text-white">Upgrade Your Plan</h4>
          <div className="grid gap-4 md:grid-cols-2">
            {currentTier < 2 && (
              <PlanCard
                tier={2}
                name="Professional"
                price={2500}
                currency="PKR"
                features={PRICING[2].features}
                onUpgrade={() => handleUpgrade(2)}
                loading={upgrading === 2}
              />
            )}
            <PlanCard
              tier={3}
              name="Enterprise"
              price={7500}
              currency="PKR"
              features={PRICING[3].features}
              onUpgrade={() => handleUpgrade(3)}
              loading={upgrading === 3}
              highlighted
            />
          </div>
        </div>
      )}

      {currentTier === 3 && (
        <div className="text-center p-6 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
          <Check className="w-10 h-10 text-green-600 mx-auto mb-3" />
          <p className="font-semibold text-green-800 dark:text-green-200">You're on the Enterprise plan!</p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">Enjoy unlimited access to all features.</p>
        </div>
      )}
    </div>
  );
};

interface PlanCardProps {
  tier: 2 | 3;
  name: string;
  price: number;
  currency: string;
  features: readonly string[];
  onUpgrade: () => void;
  loading: boolean;
  highlighted?: boolean;
}

const PlanCard: React.FC<PlanCardProps> = ({ name, price, currency, features, onUpgrade, loading, highlighted }) => {
  return (
    <div className={`relative rounded-xl border p-5 ${
      highlighted 
        ? 'border-blue-300 dark:border-blue-600 bg-blue-50/50 dark:bg-blue-900/10' 
        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
    }`}>
      {highlighted && (
        <span className="absolute -top-3 left-4 bg-blue-600 text-white text-xs font-medium px-2 py-0.5 rounded-full">
          Recommended
        </span>
      )}
      <div className="mb-4">
        <h5 className="font-bold text-gray-900 dark:text-white text-lg">{name}</h5>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
          {currency} {price.toLocaleString()}<span className="text-sm font-normal text-gray-500">/mo</span>
        </p>
      </div>
      <ul className="space-y-2 mb-5">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
            <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
      <button
        onClick={onUpgrade}
        disabled={loading}
        className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 ${
          highlighted
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white'
        }`}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending Request...
          </>
        ) : (
          <>
            Upgrade to {name}
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  );
};
