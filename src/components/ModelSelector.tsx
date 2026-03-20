import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Sparkles, Zap } from 'lucide-react';
import { ModelOption, SubscriptionTier } from '../types';
import { cn } from '../utils/cn';

interface ModelSelectorProps {
  models: ModelOption[];
  selectedModel: ModelOption;
  onSelect: (model: ModelOption) => void;
  subscriptionTier: SubscriptionTier;
  onUpgradeClick: () => void;
}

export function ModelSelector({
  models,
  selectedModel,
  onSelect,
  subscriptionTier,
  onUpgradeClick,
}: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#2f2f2f] transition-colors text-lg font-semibold text-gray-200"
      >
        <span>Students AI</span>
        <span className="text-gray-400 font-normal text-sm ml-1 flex items-center gap-1">
          {selectedModel.name}
          <ChevronDown size={16} />
        </span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-[#2f2f2f] border border-white/10 rounded-2xl shadow-xl overflow-hidden z-50">
          <div className="p-2 space-y-1">
            {models.map((model) => {
              const requiresPro = model.requiresTier !== 'Free';
              const isLocked = requiresPro && subscriptionTier === 'Free';
              return (
                <button
                  key={model.id}
                  onClick={() => {
                    if (isLocked) {
                      onUpgradeClick();
                    } else {
                      onSelect(model);
                      setIsOpen(false);
                    }
                  }}
                  className={cn(
                    'w-full flex items-start gap-3 p-3 rounded-xl text-left transition-colors',
                    selectedModel.id === model.id
                      ? 'bg-[#424242]'
                      : 'hover:bg-[#424242]',
                    isLocked && 'opacity-70 hover:opacity-100'
                  )}
                >
                  <div className={cn(
                    'mt-0.5 p-1 rounded-lg',
                    requiresPro ? 'text-purple-400 bg-purple-400/10' : 'text-green-400 bg-green-400/10'
                  )}>
                    {requiresPro ? <Sparkles size={18} /> : <Zap size={18} />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-200">{model.name}</span>
                      {isLocked && (
                        <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-medium">
                          Upgrade
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{model.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
