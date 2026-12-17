import React from 'react';
import { ProcurementNetworkBackground } from './ProcurementNetworkBackground';
import { ShieldCheck } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = 'Loading VendorLens Intelligence...' }) => {
  return (
    <div className="min-h-[60vh] w-full flex items-center justify-center relative overflow-hidden bg-white py-20 rounded-2xl border border-gray-200 shadow-xs my-4">
      <ProcurementNetworkBackground />
      <div className="relative z-10 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-2xl p-8 shadow-2xl shadow-black/5 text-center space-y-4 max-w-sm mx-auto">
        <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center mx-auto shadow-md animate-pulse">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-black text-base tracking-tight">VendorLens</h3>
          <p className="text-xs text-gray-500 font-medium">{message}</p>
        </div>
        <div className="flex items-center justify-center gap-1.5 pt-1">
          <span className="w-2 h-2 rounded-full bg-black animate-bounce" style={{ animationDelay: '0ms' }}></span>
          <span className="w-2 h-2 rounded-full bg-black animate-bounce" style={{ animationDelay: '150ms' }}></span>
          <span className="w-2 h-2 rounded-full bg-black animate-bounce" style={{ animationDelay: '300ms' }}></span>
        </div>
      </div>
    </div>
  );
};
