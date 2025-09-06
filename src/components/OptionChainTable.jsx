import React from 'react';
import { Plus } from 'lucide-react';
import { optionChain, currentSpot } from '../data/optionChain.js';

const OptionChainTable = ({ onAddLeg }) => {
  const handleAddLeg = (strike, type, action, price, iv) => {
    const leg = {
      strikePrice: strike,
      optionType: type, // 'CE' or 'PE'
      action: action, // 'BUY' or 'SELL'
      premium: price,
      quantity: 1, // default to 1 lot
      impliedVolatility: iv / 100 // Convert percentage to decimal
    };
    onAddLeg(leg);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-600">
            <th className="text-left py-3 px-2 text-slate-300 font-medium">CE Actions</th>
            <th className="text-right py-3 px-2 text-slate-300 font-medium">CE Price</th>
            <th className="text-right py-3 px-2 text-slate-300 font-medium">CE IV</th>
            <th className="text-right py-3 px-2 text-slate-300 font-medium">CE OI</th>
            <th className="text-center py-3 px-2 text-slate-300 font-medium">Strike</th>
            <th className="text-right py-3 px-2 text-slate-300 font-medium">PE OI</th>
            <th className="text-right py-3 px-2 text-slate-300 font-medium">PE IV</th>
            <th className="text-right py-3 px-2 text-slate-300 font-medium">PE Price</th>
            <th className="text-left py-3 px-2 text-slate-300 font-medium">PE Actions</th>
          </tr>
        </thead>
        <tbody>
          {optionChain.map((option) => {
            const isATM = Math.abs(option.strikePrice - currentSpot) <= 50;
            const isITM_CE = option.strikePrice < currentSpot;
            const isITM_PE = option.strikePrice > currentSpot;
            
            return (
              <tr 
                key={option.strikePrice} 
                className={`border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors ${
                  isATM ? 'bg-blue-900/20' : ''
                }`}
              >
                {/* CE Actions */}
                <td className="py-3 px-2">
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleAddLeg(option.strikePrice, 'CE', 'BUY', option.CE.lastPrice, option.CE.impliedVolatility)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2 py-1 rounded flex items-center space-x-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      <span>B</span>
                    </button>
                    <button
                      onClick={() => handleAddLeg(option.strikePrice, 'CE', 'SELL', option.CE.lastPrice, option.CE.impliedVolatility)}
                      className="bg-red-600 hover:bg-red-500 text-white text-xs px-2 py-1 rounded flex items-center space-x-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      <span>S</span>
                    </button>
                  </div>
                </td>
                
                {/* CE Price */}
                <td className={`text-right py-3 px-2 font-mono ${isITM_CE ? 'text-yellow-400' : 'text-slate-300'}`}>
                  ₹{option.CE.lastPrice}
                </td>
                
                {/* CE IV */}
                <td className="text-right py-3 px-2 text-slate-400 text-xs">
                  {option.CE.impliedVolatility.toFixed(1)}%
                </td>
                
                {/* CE OI */}
                <td className="text-right py-3 px-2 text-slate-400 text-xs">
                  {(option.CE.openInterest / 1000).toFixed(1)}K
                </td>
                
                {/* Strike Price */}
                <td className={`text-center py-3 px-2 font-bold ${
                  isATM ? 'text-blue-400' : 'text-white'
                }`}>
                  {option.strikePrice}
                </td>
                
                {/* PE OI */}
                <td className="text-right py-3 px-2 text-slate-400 text-xs">
                  {(option.PE.openInterest / 1000).toFixed(1)}K
                </td>
                
                {/* PE IV */}
                <td className="text-right py-3 px-2 text-slate-400 text-xs">
                  {option.PE.impliedVolatility.toFixed(1)}%
                </td>
                
                {/* PE Price */}
                <td className={`text-right py-3 px-2 font-mono ${isITM_PE ? 'text-yellow-400' : 'text-slate-300'}`}>
                  ₹{option.PE.lastPrice}
                </td>
                
                {/* PE Actions */}
                <td className="py-3 px-2">
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleAddLeg(option.strikePrice, 'PE', 'BUY', option.PE.lastPrice, option.PE.impliedVolatility)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2 py-1 rounded flex items-center space-x-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      <span>B</span>
                    </button>
                    <button
                      onClick={() => handleAddLeg(option.strikePrice, 'PE', 'SELL', option.PE.lastPrice, option.PE.impliedVolatility)}
                      className="bg-red-600 hover:bg-red-500 text-white text-xs px-2 py-1 rounded flex items-center space-x-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      <span>S</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      
      <div className="mt-4 p-3 bg-slate-700/50 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-300">Current NIFTY Spot:</span>
          <span className="text-blue-400 font-bold">₹{currentSpot}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
          <span>Lot Size: 50</span>
          <span>B=Buy, S=Sell, IV=Implied Volatility</span>
        </div>
      </div>
    </div>
  );
};

export default OptionChainTable;