import { useState } from 'react';
import { X, Check, CreditCard, Smartphone, Mail, Loader2, Clock, XCircle } from 'lucide-react';
import { SubscriptionTier } from '../types';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: SubscriptionTier;
  onUpgrade: (tier: SubscriptionTier) => void;
}

export function SubscriptionModal({ isOpen, onClose, currentTier, onUpgrade }: SubscriptionModalProps) {
  const [step, setStep] = useState<'plans' | 'payment' | 'processing' | 'approval_pending' | 'success' | 'declined'>('plans');
  const [selectedPlan, setSelectedPlan] = useState<{ tier: SubscriptionTier, price: number } | null>(null);

  if (!isOpen) return null;

  const handleInitiatePayment = (tier: SubscriptionTier, price: number) => {
    setSelectedPlan({ tier, price });
    setStep('payment');
  };

  const handleConfirmPayment = () => {
    setStep('processing');
    // Simulate payment processing
    setTimeout(() => {
      setStep('approval_pending');
    }, 2000);
  };

  const handleSimulateApprove = () => {
    setStep('success');
    setTimeout(() => {
      if (selectedPlan) {
        onUpgrade(selectedPlan.tier);
      }
      setStep('plans');
      onClose();
    }, 2500);
  };

  const handleSimulateDecline = () => {
    setStep('declined');
  };

  const handleClose = () => {
    setStep('plans');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl bg-[#131314] rounded-2xl shadow-2xl border border-white/10 overflow-hidden animate-in fade-in zoom-in duration-200">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors z-10"
        >
          <X size={20} />
        </button>

        {step === 'plans' && (
          <div className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Upgrade your plan</h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* Free Tier */}
              <div className="p-6 rounded-2xl border border-white/10 bg-[#1e1f20] flex flex-col">
                <h3 className="text-xl font-semibold text-white mb-2">Free</h3>
                <p className="text-gray-400 text-sm mb-6">For everyday tasks</p>
                <div className="text-3xl font-bold text-white mb-6">₹0<span className="text-lg text-gray-400 font-normal">/mo</span></div>
                
                <button
                  disabled
                  className="w-full py-3 rounded-xl font-medium bg-[#424242] text-gray-300 mb-6 cursor-not-allowed"
                >
                  {currentTier === 'Free' ? 'Current Plan' : 'Downgrade'}
                </button>

                <ul className="space-y-4 text-sm text-gray-300 flex-1">
                  <li className="flex items-start gap-3">
                    <Check size={18} className="text-gray-500 shrink-0 mt-0.5" />
                    <span>Access to basic models</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check size={18} className="text-gray-500 shrink-0 mt-0.5" />
                    <span>Standard response speed</span>
                  </li>
                </ul>
              </div>

              {/* Beta Tier */}
              <div className="p-6 rounded-2xl border border-blue-500/50 bg-gradient-to-b from-blue-500/10 to-transparent flex flex-col relative overflow-hidden">
                <h3 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
                  Beta
                </h3>
                <p className="text-blue-300 text-sm mb-6">For complex reasoning</p>
                <div className="text-3xl font-bold text-white mb-6">₹200<span className="text-lg text-gray-400 font-normal">/mo</span></div>
                
                <button
                  onClick={() => handleInitiatePayment('Beta', 200)}
                  disabled={currentTier === 'Beta' || currentTier === 'Gamma'}
                  className="w-full py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors mb-6 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <CreditCard size={18} />
                  {currentTier === 'Beta' || currentTier === 'Gamma' ? 'Current Plan' : 'Pay with GPay'}
                </button>

                <ul className="space-y-4 text-sm text-gray-200 flex-1">
                  <li className="flex items-start gap-3">
                    <Check size={18} className="text-blue-400 shrink-0 mt-0.5" />
                    <span>Access to Pro Chat</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check size={18} className="text-blue-400 shrink-0 mt-0.5" />
                    <span>Video Understanding</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check size={18} className="text-blue-400 shrink-0 mt-0.5" />
                    <span>Faster response speed</span>
                  </li>
                </ul>
              </div>

              {/* Gamma Tier */}
              <div className="p-6 rounded-2xl border-2 border-purple-500 bg-gradient-to-b from-purple-500/10 to-transparent flex flex-col relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                  MAX
                </div>
                <h3 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
                  Gamma
                </h3>
                <p className="text-purple-300 text-sm mb-6">Ultimate AI power</p>
                <div className="text-3xl font-bold text-white mb-6">₹500<span className="text-lg text-gray-400 font-normal">/mo</span></div>
                
                <button
                  onClick={() => handleInitiatePayment('Gamma', 500)}
                  disabled={currentTier === 'Gamma'}
                  className="w-full py-3 rounded-xl font-medium bg-purple-600 hover:bg-purple-700 text-white transition-colors mb-6 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <CreditCard size={18} />
                  {currentTier === 'Gamma' ? 'Current Plan' : 'Pay with GPay'}
                </button>

                <ul className="space-y-4 text-sm text-gray-200 flex-1">
                  <li className="flex items-start gap-3">
                    <Check size={18} className="text-purple-400 shrink-0 mt-0.5" />
                    <span>Access to Thinking Chat</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check size={18} className="text-purple-400 shrink-0 mt-0.5" />
                    <span>High-quality Image Gen</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check size={18} className="text-purple-400 shrink-0 mt-0.5" />
                    <span>Veo Video Generator</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {step === 'payment' && selectedPlan && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 shadow-lg">
              <Smartphone size={32} className="text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">GPay Banking</h2>
            <p className="text-gray-400 mb-8">Secure payment gateway</p>
            
            <div className="bg-[#1e1f20] border border-white/10 rounded-2xl p-6 w-full max-w-sm mb-8">
              <div className="text-sm text-gray-400 mb-1">Paying to</div>
              <div className="text-xl font-semibold text-white mb-4">Hiren Nahata (Owner)</div>
              
              <div className="h-px bg-white/10 w-full mb-4"></div>
              
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-300">Plan</span>
                <span className="text-white font-medium">{selectedPlan.tier}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Amount</span>
                <span className="text-2xl font-bold text-white">₹{selectedPlan.price}</span>
              </div>
            </div>

            <div className="flex gap-4 w-full max-w-sm">
              <button
                onClick={() => setStep('plans')}
                className="flex-1 py-3 rounded-xl font-medium bg-[#2a2b2c] hover:bg-[#3a3b3c] text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmPayment}
                className="flex-1 py-3 rounded-xl font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              >
                Confirm Pay
              </button>
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-center">
            <Loader2 size={48} className="text-blue-500 animate-spin mb-6" />
            <h2 className="text-2xl font-bold text-white mb-2">Processing Payment...</h2>
            <p className="text-gray-400">Please do not close this window.</p>
          </div>
        )}

        {step === 'approval_pending' && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mb-6">
              <Clock size={40} className="text-yellow-500" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Approval Pending</h2>
            <p className="text-gray-300 mb-6 text-lg max-w-md">
              Your payment was successful! An email has been sent to <strong>nahathiren@gmail.com</strong> (Hiren Nahata) for approval.
            </p>
            
            <div className="flex items-center gap-3 bg-yellow-500/10 text-yellow-400 px-6 py-4 rounded-xl border border-yellow-500/20 mb-8">
              <Mail size={24} />
              <span className="font-medium">Waiting for owner's response...</span>
            </div>

            {/* Simulated Admin Controls for Demo Purposes */}
            <div className="mt-8 pt-8 border-t border-white/10 w-full max-w-md">
              <p className="text-xs text-gray-500 mb-4 uppercase tracking-wider font-semibold">Demo: Simulate Owner Action</p>
              <div className="flex gap-4">
                <button
                  onClick={handleSimulateDecline}
                  className="flex-1 py-2 rounded-lg font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors border border-red-500/20"
                >
                  Decline
                </button>
                <button
                  onClick={handleSimulateApprove}
                  className="flex-1 py-2 rounded-lg font-medium bg-green-500/10 hover:bg-green-500/20 text-green-400 transition-colors border border-green-500/20"
                >
                  Approve
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
              <Check size={40} className="text-green-500" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Subscription Approved!</h2>
            <p className="text-gray-300 mb-6 text-lg">Hiren Nahata has approved your request. You are now upgraded to the {selectedPlan?.tier} plan.</p>
          </div>
        )}

        {step === 'declined' && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
              <XCircle size={40} className="text-red-500" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Subscription Declined</h2>
            <p className="text-gray-300 mb-6 text-lg">Hiren Nahata has declined your subscription request. Your payment will be refunded.</p>
            <button
              onClick={handleClose}
              className="px-8 py-3 rounded-xl font-medium bg-[#2a2b2c] hover:bg-[#3a3b3c] text-white transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
