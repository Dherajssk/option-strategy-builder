import React, { useState } from 'react';
import { TrendingUp, BarChart3, Target } from 'lucide-react';
import OptionChainTable from './components/OptionChainTable.jsx';
import StrategyBuilder from './components/StrategyBuilder.jsx';
import PayoffChart from './components/PayoffChart.jsx';
import StrategyMetrics from './components/StrategyMetrics.jsx';

function App() {
  const [selectedLegs, setSelectedLegs] = useState([]);
  const [payoffData, setPayoffData] = useState([]);
  const [timeDecayData, setTimeDecayData] = useState(null);
  const [showChart, setShowChart] = useState(false);

  const addLeg = (leg) => {
    setSelectedLegs(prev => [...prev, { ...leg, id: Date.now() + Math.random() }]);
  };

  const removeLeg = (id) => {
    setSelectedLegs(prev => prev.filter(leg => leg.id !== id));
  };

  const clearStrategy = () => {
    setSelectedLegs([]);
    setPayoffData([]);
    setTimeDecayData(null);
    setShowChart(false);
  };

  const handleGeneratePayoff = (payoff, timeDecay = null) => {
    setPayoffData(payoff);
    setTimeDecayData(timeDecay);
    setShowChart(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Options Strategy Builder</h1>
              <p className="text-slate-300 mt-1">Build and analyze NIFTY options strategies with time decay</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Option Chain */}
          <div className="xl:col-span-2">
            <div className="bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700">
              <div className="flex items-center space-x-2 mb-6">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                <h2 className="text-xl font-semibold text-white">NIFTY Option Chain</h2>
                <span className="text-sm text-slate-400 bg-slate-700 px-2 py-1 rounded">Live Data</span>
              </div>
              <OptionChainTable onAddLeg={addLeg} />
            </div>
          </div>

          {/* Strategy Builder */}
          <div className="space-y-6">
            <div className="bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700">
              <div className="flex items-center space-x-2 mb-6">
                <Target className="w-5 h-5 text-emerald-400" />
                <h2 className="text-xl font-semibold text-white">Strategy Builder</h2>
              </div>
              <StrategyBuilder 
                legs={selectedLegs}
                onRemoveLeg={removeLeg}
                onClearStrategy={clearStrategy}
                onGeneratePayoff={handleGeneratePayoff}
              />
            </div>

            {selectedLegs.length > 0 && (
              <StrategyMetrics 
                legs={selectedLegs} 
                payoffData={payoffData}
                timeDecayData={timeDecayData}
              />
            )}
          </div>
        </div>

        {/* Payoff Chart */}
        {showChart && (payoffData.length > 0 || timeDecayData) && (
          <div className="mt-8 bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-6">Payoff Analysis</h2>
            <PayoffChart 
              data={payoffData} 
              timeDecayData={timeDecayData}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;