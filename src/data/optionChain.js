// Mock NIFTY Option Chain Data with Implied Volatility
export const optionChain = [
  {
    strikePrice: 16800,
    CE: { lastPrice: 245, openInterest: 8500, impliedVolatility: 16.2 },
    PE: { lastPrice: 45, openInterest: 12000, impliedVolatility: 15.8 }
  },
  {
    strikePrice: 16900,
    CE: { lastPrice: 180, openInterest: 9200, impliedVolatility: 15.8 },
    PE: { lastPrice: 65, openInterest: 11500, impliedVolatility: 15.5 }
  },
  {
    strikePrice: 17000,
    CE: { lastPrice: 130, openInterest: 15000, impliedVolatility: 15.2 },
    PE: { lastPrice: 95, openInterest: 18000, impliedVolatility: 15.0 }
  },
  {
    strikePrice: 17100,
    CE: { lastPrice: 90, openInterest: 22000, impliedVolatility: 14.8 },
    PE: { lastPrice: 140, openInterest: 16500, impliedVolatility: 14.9 }
  },
  {
    strikePrice: 17200,
    CE: { lastPrice: 60, openInterest: 18500, impliedVolatility: 14.5 },
    PE: { lastPrice: 200, openInterest: 14200, impliedVolatility: 15.2 }
  },
  {
    strikePrice: 17300,
    CE: { lastPrice: 40, openInterest: 16800, impliedVolatility: 14.8 },
    PE: { lastPrice: 280, openInterest: 12800, impliedVolatility: 15.8 }
  },
  {
    strikePrice: 17400,
    CE: { lastPrice: 25, openInterest: 14200, impliedVolatility: 15.2 },
    PE: { lastPrice: 375, openInterest: 11200, impliedVolatility: 16.5 }
  },
  {
    strikePrice: 17500,
    CE: { lastPrice: 15, openInterest: 12500, impliedVolatility: 15.8 },
    PE: { lastPrice: 480, openInterest: 9800, impliedVolatility: 17.2 }
  }
];

export const currentSpot = 17050;
export const lotSize = 50;
export const defaultDaysToExpiry = 30;