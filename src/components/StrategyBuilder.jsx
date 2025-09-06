import React, { useState } from 'react';
import { Trash2, Play, RotateCcw, Calendar, Settings } from 'lucide-react';
import { lotSize, defaultDaysToExpiry } from '../data/optionChain.js';
import { calculatePayoff, calculatePayoffWithTimeDecay } from '../utils/payoffCalculator.js';

const StrategyBuilder = ({ legs, onRemoveLeg, onClearStrategy, onGeneratePayoff }) => {
  const [daysToExpiry, setDaysToExpiry] = useState(defaultDaysToExpiry);
  const [includeTimeDecay, setIncludeTimeDecay] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const updateQuantity = (id, quantity) => {
    // This would typically update the leg quantity
    // For now, assuming legs are updated externally
  };

  const handleGeneratePayoff = () => {
    if (legs.length === 0) return;
    
    if (includeTimeDecay) {
      const timeDecayData = calculatePayoffWithTimeDecay(legs, daysToExpiry);
      const expiryData = calculatePayoff(legs);
      onGeneratePayoff(expiryData, timeDecayData);
    } else {
      const payoffData = calculatePayoff(legs);
      onGeneratePayoff(payoffData, null);
    }
  };

  const getTotalPremium = () => {
    return legs.reduce((total, leg) => {
      const premium = leg.action === 'BUY' ? -leg.premium : leg.premium;
      return total + (premium * leg.quantity * lotSize);
    }, 0);
  };

  return (
    <div className="space-y-4">
      {legs.length === 0 ? (
        <div className="text-center py-8 text-slate-400">
          <div className="w-16 h-16 mx-auto mb-4 bg-slate-700 rounded-full flex items-center justify-center">
            <Play className="w-8 h-8" />
          </div>
          <p>Select options from the chain to build your strategy</p>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {legs.map((leg) => (
              <div key={leg.id} className="bg-slate-700/50 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    leg.action === 'BUY' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                  }`}>
                    {leg.action}
                  </span>
                  <span className="text-white font-medium">
                    {leg.strikePrice} {leg.optionType}
                  </span>
                  <span className="text-slate-300 text-sm">
                    @₹{leg.premium}
                  </span>
                  <span className="text-slate-400 text-xs">
                    IV: {(leg.impliedVolatility * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    defaultValue={leg.quantity}
                    className="w-16 bg-slate-600 text-white text-sm rounded px-2 py-1"
                    onChange={(e) => updateQuantity(leg.id, parseInt(e.target.value))}
                  />
                  <span className="text-xs text-slate-400">lots</span>
                  <button
                    onClick={() => onRemoveLeg(leg.id)}
                    className="text-red-400 hover:text-red-300 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Strategy Settings */}
          <div className="border-t border-slate-600 pt-4">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors mb-3"
            >
              <Settings className="w-4 h-4" />
              <span className="text-sm">Strategy Settings</span>
            </button>
            
            {showSettings && (
              <div className="bg-slate-700/30 rounded-lg p-3 mb-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 text-sm">Include Time Decay Analysis</label>
                  <button
                    onClick={() => setIncludeTimeDecay(!includeTimeDecay)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      includeTimeDecay ? 'bg-blue-600' : 'bg-slate-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        includeTimeDecay ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                {includeTimeDecay && (
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <label className="text-slate-300 text-sm">Days to Expiry:</label>
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={daysToExpiry}
                      onChange={(e) => setDaysToExpiry(parseInt(e.target.value))}
                      className="w-20 bg-slate-600 text-white text-sm rounded px-2 py-1"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-300">Net Premium:</span>
              <span className={`font-bold ${
                getTotalPremium() >= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}>
                ₹{getTotalPremium().toLocaleString()}
              </span>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={handleGeneratePayoff}
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Simulate Strategy</span>
              </button>
              <button
                onClick={onClearStrategy}
                className="bg-slate-600 hover:bg-slate-500 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StrategyBuilder;