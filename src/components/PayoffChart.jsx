import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts';
import { Clock, TrendingUp } from 'lucide-react';

const PayoffChart = ({ data, timeDecayData }) => {
  const [showTimeDecay, setShowTimeDecay] = useState(true);
  
  // Use time decay data if available, otherwise fall back to regular data
  const chartData = timeDecayData && Object.keys(timeDecayData).length > 0 ? timeDecayData : null;
  const regularData = data || [];

  const breakEvenPoints = regularData.filter(point => Math.abs(point.pnl) < 50);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-600 rounded-lg p-3 shadow-xl">
          <p className="text-white font-medium">Spot: ₹{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className={`font-bold ${entry.value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {entry.name}: ₹{entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Colors for different time periods
  const timeColors = {
    0: '#EF4444',      // Red - At expiry
    1: '#F97316',      // Orange - 1 day
    3: '#F59E0B',      // Amber - 3 days
    7: '#10B981',      // Emerald - 1 week
    15: '#3B82F6',     // Blue - 2 weeks
    30: '#8B5CF6'      // Purple - 1 month
  };

  const timeLabels = {
    0: 'At Expiry',
    1: '1 Day Left',
    3: '3 Days Left',
    7: '1 Week Left',
    15: '2 Weeks Left',
    30: '1 Month Left'
  };

  if (!chartData && regularData.length === 0) {
    return (
      <div className="h-96 flex items-center justify-center text-slate-400">
        <div className="text-center">
          <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p>Generate a strategy to see the payoff chart</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Chart Controls */}
      {chartData && (
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-blue-400" />
            <span className="text-white font-medium">Time Decay Analysis</span>
          </div>
          <button
            onClick={() => setShowTimeDecay(!showTimeDecay)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              showTimeDecay 
                ? 'bg-blue-600 text-white' 
                : 'bg-slate-600 text-slate-300 hover:bg-slate-500'
            }`}
          >
            {showTimeDecay ? 'Hide Time Decay' : 'Show Time Decay'}
          </button>
        </div>
      )}

      {/* Main Chart */}
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="spot" 
              stroke="#9CA3AF"
              tick={{ fill: '#9CA3AF' }}
              type="number"
              scale="linear"
              domain={['dataMin', 'dataMax']}
            />
            <YAxis 
              stroke="#9CA3AF"
              tick={{ fill: '#9CA3AF' }}
              tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Zero line */}
            <ReferenceLine 
              y={0} 
              stroke="#6B7280" 
              strokeDasharray="2 2"
              strokeWidth={2}
            />
            
            {/* Breakeven points */}
            {breakEvenPoints.map((point, index) => (
              <ReferenceLine
                key={index}
                x={point.spot}
                stroke="#F59E0B"
                strokeDasharray="4 4"
                label={{ value: `BE: ${point.spot}`, position: 'topLeft', fill: '#F59E0B' }}
              />
            ))}
            
            {/* Time decay lines */}
            {chartData && showTimeDecay ? (
              Object.entries(chartData).map(([days, data]) => (
                <Line
                  key={days}
                  data={data}
                  type="monotone"
                  dataKey="pnl"
                  stroke={timeColors[days]}
                  strokeWidth={days === '0' ? 3 : 2}
                  dot={false}
                  name={timeLabels[days]}
                  connectNulls={false}
                />
              ))
            ) : (
              /* Regular payoff line */
              <Line
                data={regularData}
                type="monotone"
                dataKey="pnl"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6, fill: '#3B82F6' }}
                name="At Expiry"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      {/* Chart Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        {chartData && showTimeDecay ? (
          Object.entries(timeLabels).map(([days, label]) => (
            <div key={days} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded"
                style={{ backgroundColor: timeColors[days] }}
              ></div>
              <span className="text-slate-300">{label}</span>
            </div>
          ))
        ) : (
          <>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span className="text-slate-300">Payoff Line</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded"></div>
              <span className="text-slate-300">Breakeven</span>
            </div>
          </>
        )}
      </div>

      {/* Time Decay Explanation */}
      {chartData && showTimeDecay && (
        <div className="bg-slate-700/50 rounded-lg p-4">
          <h4 className="text-white font-medium mb-2">Understanding Time Decay</h4>
          <div className="text-slate-300 text-sm space-y-1">
            <p>• <strong className="text-red-400">Red line (At Expiry):</strong> Final payoff based on intrinsic value only</p>
            <p>• <strong className="text-purple-400">Purple line (1 Month):</strong> Current theoretical value with full time premium</p>
            <p>• <strong className="text-blue-400">Blue/Green lines:</strong> Intermediate time periods showing theta decay</p>
            <p>• Options lose value over time due to theta (time decay), especially near expiry</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayoffChart;