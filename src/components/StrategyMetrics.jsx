import React from 'react';
import { TrendingUp, TrendingDown, Target, DollarSign, Activity, Zap } from 'lucide-react';
import { calculateGreeks } from '../utils/payoffCalculator.js';
import { currentSpot, defaultDaysToExpiry } from '../data/optionChain.js';

const StrategyMetrics = ({ legs, payoffData, timeDecayData }) => {
  const calculateMetrics = () => {
    if (!payoffData || payoffData.length === 0) {
      return {
        maxProfit: 0,
        maxLoss: 0,
        breakEvenPoints: [],
        riskReward: 0,
        netPremium: 0
      };
    }

    const maxProfit = Math.max(...payoffData.map(d => d.pnl));
    const maxLoss = Math.min(...payoffData.map(d => d.pnl));
    
    // Find breakeven points (where PnL crosses zero)
    const breakEvenPoints = [];
    for (let i = 1; i < payoffData.length; i++) {
      const prev = payoffData[i - 1];
      const curr = payoffData[i];
      
      if ((prev.pnl <= 0 && curr.pnl >= 0) || (prev.pnl >= 0 && curr.pnl <= 0)) {
        // Linear interpolation to find exact breakeven point
        const ratio = Math.abs(prev.pnl) / (Math.abs(prev.pnl) + Math.abs(curr.pnl));
        const breakEven = prev.spot + (curr.spot - prev.spot) * ratio;
        breakEvenPoints.push(Math.round(breakEven));
      }
    }

    const netPremium = legs.reduce((total, leg) => {
      const premium = leg.action === 'BUY' ? -leg.premium : leg.premium;
      return total + (premium * leg.quantity * 50); // 50 is lot size
    }, 0);

    const riskReward = maxLoss < 0 ? Math.abs(maxProfit / maxLoss) : 0;

    return {
      maxProfit: maxProfit === Infinity ? 'Unlimited' : maxProfit,
      maxLoss: maxLoss === -Infinity ? 'Unlimited' : maxLoss,
      breakEvenPoints: [...new Set(breakEvenPoints)], // Remove duplicates
      riskReward,
      netPremium
    };
  };

  const metrics = calculateMetrics();
  const greeks = legs.length > 0 ? calculateGreeks(legs, currentSpot, defaultDaysToExpiry) : null;

  const MetricCard = ({ icon: Icon, title, value, color, subtitle }) => (
    <div className="bg-slate-700/50 rounded-lg p-4">
      <div className="flex items-center space-x-3 mb-2">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <span className="text-slate-300 text-sm">{title}</span>
      </div>
      <div className="text-white font-bold text-lg">{value}</div>
      {subtitle && <div className="text-slate-400 text-xs mt-1">{subtitle}</div>}
    </div>
  );

  const GreekCard = ({ title, value, description, color }) => (
    <div className="bg-slate-700/30 rounded-lg p-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-slate-300 text-sm font-medium">{title}</span>
        <span className={`font-bold ${color}`}>{value}</span>
      </div>
      <div className="text-slate-400 text-xs">{description}</div>
    </div>
  );

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700">
      <h3 className="text-lg font-semibold text-white mb-4">Strategy Metrics</h3>
      
      <div className="grid grid-cols-1 gap-4 mb-6">
        <MetricCard
          icon={TrendingUp}
          title="Max Profit"
          value={typeof metrics.maxProfit === 'number' ? `₹${metrics.maxProfit.toLocaleString()}` : metrics.maxProfit}
          color="bg-emerald-600"
        />
        
        <MetricCard
          icon={TrendingDown}
          title="Max Loss"
          value={typeof metrics.maxLoss === 'number' ? `₹${metrics.maxLoss.toLocaleString()}` : metrics.maxLoss}
          color="bg-red-600"
        />
        
        <MetricCard
          icon={Target}
          title="Breakeven Points"
          value={metrics.breakEvenPoints.length > 0 ? metrics.breakEvenPoints.join(', ') : 'None'}
          color="bg-yellow-600"
          subtitle={`${metrics.breakEvenPoints.length} point(s)`}
        />
        
        <MetricCard
          icon={DollarSign}
          title="Net Premium"
          value={`₹${metrics.netPremium.toLocaleString()}`}
          color={metrics.netPremium >= 0 ? 'bg-emerald-600' : 'bg-red-600'}
          subtitle={metrics.netPremium >= 0 ? 'Credit received' : 'Debit paid'}
        />
        
        {metrics.riskReward > 0 && (
          <div className="bg-slate-700/50 rounded-lg p-4">
            <div className="text-slate-300 text-sm mb-1">Risk-Reward Ratio</div>
            <div className="text-white font-bold text-lg">
              1:{metrics.riskReward.toFixed(2)}
            </div>
          </div>
        )}
      </div>

      {/* Greeks Section */}
      {greeks && (
        <div className="border-t border-slate-600 pt-4">
          <div className="flex items-center space-x-2 mb-4">
            <Activity className="w-5 h-5 text-purple-400" />
            <h4 className="text-white font-medium">Greeks Analysis</h4>
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            <GreekCard
              title="Delta (Δ)"
              value={greeks.delta.toFixed(2)}
              description="Price sensitivity to ₹1 move in underlying"
              color={greeks.delta >= 0 ? 'text-emerald-400' : 'text-red-400'}
            />
            
            <GreekCard
              title="Gamma (Γ)"
              value={greeks.gamma.toFixed(3)}
              description="Rate of change of delta"
              color="text-blue-400"
            />
            
            <GreekCard
              title="Theta (Θ)"
              value={greeks.theta.toFixed(0)}
              description="Daily time decay (₹ per day)"
              color={greeks.theta >= 0 ? 'text-emerald-400' : 'text-red-400'}
            />
            
            <GreekCard
              title="Vega (ν)"
              value={greeks.vega.toFixed(0)}
              description="Sensitivity to 1% volatility change"
              color="text-purple-400"
            />
          </div>
          
          <div className="mt-3 p-3 bg-slate-700/30 rounded-lg">
            <div className="text-slate-300 text-xs space-y-1">
              <p><strong>Delta:</strong> {greeks.delta > 0 ? 'Long' : 'Short'} bias - strategy {greeks.delta > 0 ? 'benefits' : 'suffers'} from upward moves</p>
              <p><strong>Theta:</strong> {greeks.theta < 0 ? 'Time decay hurts' : 'Time decay helps'} this strategy</p>
              <p><strong>Vega:</strong> {greeks.vega > 0 ? 'Benefits from' : 'Hurt by'} volatility increases</p>
            </div>
          </div>
        </div>
      )}
      
      {legs.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-600">
          <div className="text-slate-300 text-sm mb-2">Strategy Summary:</div>
          <div className="text-slate-400 text-xs">
            {legs.length} leg{legs.length > 1 ? 's' : ''} • 
            {legs.filter(l => l.action === 'BUY').length} Buy • 
            {legs.filter(l => l.action === 'SELL').length} Sell • 
            {legs.filter(l => l.optionType === 'CE').length} Calls • 
            {legs.filter(l => l.optionType === 'PE').length} Puts
          </div>
        </div>
      )}
    </div>
  );
};

export default StrategyMetrics;