
import React, { useState, useMemo } from 'react';
import { PARKING_RATES, ADMIN_FEE_RULES } from './constants';
import { ParkingState, ParkingCalculation } from './types';

const App: React.FC = () => {
  // Set default date to 2 weeks from now
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 15);
  
  const [state, setState] = useState<ParkingState>({
    vehicles: 0,
    hours: 4,
    eventDate: defaultDate.toISOString().split('T')[0]
  });

  const calculation = useMemo((): ParkingCalculation => {
    const { vehicles, hours, eventDate } = state;
    
    // 1. Determine Tier
    const tier = PARKING_RATES.find(r => vehicles <= r.maxVehicles) || PARKING_RATES[PARKING_RATES.length - 1];
    
    // 2. Base Calculation
    const hourlyBase = tier.costPerHour * hours;
    const isMinimumApplied = hourlyBase < tier.minCost && vehicles > 0;
    const baseParkingFee = vehicles > 0 ? Math.max(hourlyBase, tier.minCost) : 0;
    
    // 3. Notice Admin Fee
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const event = new Date(eventDate);
    event.setHours(0, 0, 0, 0);
    
    const diffTime = event.getTime() - today.getTime();
    const noticeDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let adminFee = 0;
    if (vehicles > 0) {
      if (noticeDays < ADMIN_FEE_RULES.URGENT_NOTICE.days) {
        adminFee = ADMIN_FEE_RULES.URGENT_NOTICE.fee;
      } else if (noticeDays < ADMIN_FEE_RULES.SHORT_NOTICE.days) {
        adminFee = ADMIN_FEE_RULES.SHORT_NOTICE.fee;
      }
    }

    return {
      baseParkingFee,
      adminFee,
      total: baseParkingFee + adminFee,
      tierUsed: tier,
      noticeDays,
      isMinimumApplied
    };
  }, [state]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-3xl w-full">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 overflow-hidden">
          
          {/* Header */}
          <div className="bg-slate-900 p-8 text-white">
            <h1 className="text-3xl font-bold mb-2">Calculate the cost of your special event parking.</h1>
            <p className="text-slate-400 text-sm">Official Parking Fee Estimator</p>
          </div>

          <div className="p-8 space-y-8">
            {/* Information Section (The "Blurr") */}
            <div className="text-slate-600 space-y-4">
              <p className="text-sm leading-relaxed">
                <strong>Please note:</strong> the costs for securing Cambridge permits, providing passenger transport, or offering valet service will be charged in addition to the event parking fees. We require two weeks notice. Requests made less than 14 days before the event will incur a <strong>$175 Admin fee</strong>. Requests made less than 7 days before the event will incur a <strong>$300 Admin fee</strong>.
              </p>
              
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Event Fee Structure (Effective July 1, 2025)</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="pb-2 font-semibold text-slate-700"># of Vehicles</th>
                        <th className="pb-2 font-semibold text-slate-700 text-center">Cost Per Hour</th>
                        <th className="pb-2 font-semibold text-slate-700 text-right">Minimum Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr><td className="py-2 text-slate-500">0–10</td><td className="py-2 text-center text-slate-900 font-medium">$50</td><td className="py-2 text-right text-slate-900 font-medium">$200</td></tr>
                      <tr><td className="py-2 text-slate-500">11–25</td><td className="py-2 text-center text-slate-900 font-medium">$65</td><td className="py-2 text-right text-slate-900 font-medium">$260</td></tr>
                      <tr><td className="py-2 text-slate-500">26–75</td><td className="py-2 text-center text-slate-900 font-medium">$75</td><td className="py-2 text-right text-slate-900 font-medium">$300</td></tr>
                      <tr><td className="py-2 text-slate-500">76–150</td><td className="py-2 text-center text-slate-900 font-medium">$125</td><td className="py-2 text-right text-slate-900 font-medium">$500</td></tr>
                      <tr><td className="py-2 text-slate-500">151–250</td><td className="py-2 text-center text-slate-900 font-medium">$165</td><td className="py-2 text-right text-slate-900 font-medium">$660</td></tr>
                      <tr><td className="py-2 text-slate-500">251+</td><td className="py-2 text-center text-slate-900 font-medium">$190</td><td className="py-2 text-right text-slate-900 font-medium">$760</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Inputs Group */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Event Date</label>
                <input 
                  type="date"
                  value={state.eventDate}
                  onChange={(e) => setState(prev => ({ ...prev, eventDate: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider"># of Vehicles</label>
                <input 
                  type="number"
                  min="0"
                  placeholder="0"
                  value={state.vehicles || ''}
                  onChange={(e) => setState(prev => ({ ...prev, vehicles: parseInt(e.target.value) || 0 }))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hours Needed</label>
                <input 
                  type="number"
                  min="0"
                  placeholder="0"
                  value={state.hours || ''}
                  onChange={(e) => setState(prev => ({ ...prev, hours: parseInt(e.target.value) || 0 }))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                />
              </div>
            </div>

            {/* Total Display */}
            <div className="bg-indigo-600 rounded-2xl p-8 text-white text-center shadow-lg shadow-indigo-100 relative overflow-hidden">
               <div className="relative z-10">
                 <div className="text-indigo-100 text-sm font-medium uppercase tracking-widest mb-1">Estimated Total Cost</div>
                 <div className="text-5xl font-extrabold">${calculation.total.toLocaleString()}</div>
               </div>
               <div className="absolute top-[-20px] left-[-20px] w-32 h-32 bg-white opacity-5 rounded-full"></div>
               <div className="absolute bottom-[-10px] right-[-10px] w-24 h-24 bg-indigo-400 opacity-20 rounded-full"></div>
            </div>

            {/* Breakdown */}
            {state.vehicles > 0 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500 bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">Calculation Details</h3>
                
                <div className="flex justify-between items-center py-1">
                  <div className="text-slate-600 text-sm">
                    Parking Base Fee
                    <div className="text-[11px] text-slate-400">Tier: ${calculation.tierUsed.costPerHour}/hr for {state.hours}hrs</div>
                  </div>
                  <div className="font-bold text-slate-900">${calculation.baseParkingFee.toLocaleString()}</div>
                </div>

                {calculation.isMinimumApplied && (
                   <div className="bg-amber-50 text-amber-700 text-[11px] px-3 py-1.5 rounded-lg border border-amber-100 italic">
                     * Minimum cost of ${calculation.tierUsed.minCost} applied based on structure rules.
                   </div>
                )}

                {calculation.adminFee > 0 && (
                  <div className="flex justify-between items-center py-1">
                    <div className="text-orange-600 text-sm font-medium">
                      Admin Fee
                      <div className="text-[11px] text-orange-400">Applied for notice under {calculation.noticeDays < 7 ? '7' : '14'} days ({calculation.noticeDays} days)</div>
                    </div>
                    <div className="font-bold text-orange-600">+${calculation.adminFee}</div>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-900">Final Estimate</span>
                  <span className="text-2xl font-black text-indigo-600">${calculation.total.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
            <button 
              onClick={() => window.print()}
              className="text-indigo-600 text-xs font-bold uppercase tracking-widest hover:text-indigo-800 transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
              Print This Quote
            </button>
          </div>
        </div>
        
        <p className="mt-8 text-center text-slate-400 text-[10px] uppercase tracking-widest font-medium">
          Cambridge Special Event Parking • July 2025 Rates
        </p>
      </div>
    </div>
  );
};

export default App;
