import { lotSize } from '../data/optionChain.js';
import { BlackScholesCalculator } from './blackScholes.js';

const bs = new BlackScholesCalculator();

export const calculatePayoff = (legs, spotRange = { min: 16000, max: 19000, step: 50 }) => {
  const payoffData = [];
  
  for (let spot = spotRange.min; spot <= spotRange.max; spot += spotRange.step) {
    let totalPnL = 0;
    
    for (const leg of legs) {
      const { strikePrice, optionType, action, premium, quantity } = leg;
      let legPnL = 0;
      
      if (optionType === 'CE') {
        // Call Option
        if (action === 'BUY') {
          // Call Buy: PnL = max(spot - strike, 0) - premium
          legPnL = Math.max(spot - strikePrice, 0) - premium;
        } else {
          // Call Sell: PnL = premium - max(spot - strike, 0)
          legPnL = premium - Math.max(spot - strikePrice, 0);
        }
      } else {
        // Put Option
        if (action === 'BUY') {
          // Put Buy: PnL = max(strike - spot, 0) - premium
          legPnL = Math.max(strikePrice - spot, 0) - premium;
        } else {
          // Put Sell: PnL = premium - max(strike - spot, 0)
          legPnL = premium - Math.max(strikePrice - spot, 0);
        }
      }
      
      // Multiply by quantity and lot size
      totalPnL += legPnL * quantity * lotSize;
    }
    
    payoffData.push({
      spot,
      pnl: Math.round(totalPnL)
    });
  }
  
  return payoffData;
};

export const calculatePayoffWithTimeDecay = (legs, daysToExpiry = 30, spotRange = { min: 16000, max: 19000, step: 50 }) => {
  const timeDecayData = {};
  const timePoints = [0, 1, 3, 7, 15, daysToExpiry]; // Days before expiry
  
  // Initialize data structure
  timePoints.forEach(days => {
    timeDecayData[days] = [];
  });
  
  for (let spot = spotRange.min; spot <= spotRange.max; spot += spotRange.step) {
    timePoints.forEach(daysBeforeExpiry => {
      let totalPnL = 0;
      const timeToExpiry = daysBeforeExpiry / 365; // Convert to years
      
      for (const leg of legs) {
        const { strikePrice, optionType, action, premium, quantity, impliedVolatility = 0.15 } = leg;
        let currentOptionPrice;
        let legPnL = 0;
        
        if (daysBeforeExpiry === 0) {
          // At expiry - use intrinsic value
          if (optionType === 'CE') {
            currentOptionPrice = Math.max(spot - strikePrice, 0);
          } else {
            currentOptionPrice = Math.max(strikePrice - spot, 0);
          }
        } else {
          // Before expiry - use Black-Scholes
          if (optionType === 'CE') {
            currentOptionPrice = bs.callPrice(spot, strikePrice, timeToExpiry, impliedVolatility);
          } else {
            currentOptionPrice = bs.putPrice(spot, strikePrice, timeToExpiry, impliedVolatility);
          }
        }
        
        if (action === 'BUY') {
          legPnL = currentOptionPrice - premium;
        } else {
          legPnL = premium - currentOptionPrice;
        }
        
        // Multiply by quantity and lot size
        totalPnL += legPnL * quantity * lotSize;
      }
      
      timeDecayData[daysBeforeExpiry].push({
        spot,
        pnl: Math.round(totalPnL),
        daysToExpiry: daysBeforeExpiry
      });
    });
  }
  
  return timeDecayData;
};

export const calculateGreeks = (legs, currentSpot, daysToExpiry = 30) => {
  let totalDelta = 0;
  let totalGamma = 0;
  let totalTheta = 0;
  let totalVega = 0;
  
  const timeToExpiry = daysToExpiry / 365;
  
  for (const leg of legs) {
    const { strikePrice, optionType, action, quantity, impliedVolatility = 0.15 } = leg;
    
    if (timeToExpiry > 0) {
      const delta = bs.delta(currentSpot, strikePrice, timeToExpiry, impliedVolatility, optionType);
      const gamma = bs.gamma(currentSpot, strikePrice, timeToExpiry, impliedVolatility);
      const theta = bs.theta(currentSpot, strikePrice, timeToExpiry, impliedVolatility, optionType);
      const vega = bs.vega(currentSpot, strikePrice, timeToExpiry, impliedVolatility);
      
      const multiplier = (action === 'BUY' ? 1 : -1) * quantity * lotSize;
      
      totalDelta += delta * multiplier;
      totalGamma += gamma * multiplier;
      totalTheta += theta * multiplier;
      totalVega += vega * multiplier;
    }
  }
  
  return {
    delta: Math.round(totalDelta * 100) / 100,
    gamma: Math.round(totalGamma * 100) / 100,
    theta: Math.round(totalTheta * 100) / 100,
    vega: Math.round(totalVega * 100) / 100
  };
};

export const calculateBreakEvenPoints = (payoffData) => {
  const breakEvenPoints = [];
  
  for (let i = 1; i < payoffData.length; i++) {
    const prev = payoffData[i - 1];
    const curr = payoffData[i];
    
    // Check if PnL crosses zero
    if ((prev.pnl <= 0 && curr.pnl >= 0) || (prev.pnl >= 0 && curr.pnl <= 0)) {
      // Linear interpolation to find exact breakeven point
      const ratio = Math.abs(prev.pnl) / (Math.abs(prev.pnl) + Math.abs(curr.pnl));
      const breakEven = prev.spot + (curr.spot - prev.spot) * ratio;
      breakEvenPoints.push(Math.round(breakEven));
    }
  }
  
  return [...new Set(breakEvenPoints)]; // Remove duplicates
};

export const calculateMaxProfitLoss = (payoffData) => {
  if (!payoffData || payoffData.length === 0) {
    return { maxProfit: 0, maxLoss: 0 };
  }
  
  const pnlValues = payoffData.map(d => d.pnl);
  return {
    maxProfit: Math.max(...pnlValues),
    maxLoss: Math.min(...pnlValues)
  };
};