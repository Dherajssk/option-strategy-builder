// Black-Scholes Option Pricing Model with Greeks
export class BlackScholesCalculator {
  constructor() {
    this.riskFreeRate = 0.06; // 6% risk-free rate
  }

  // Standard normal cumulative distribution function
  normalCDF(x) {
    const a1 =  0.254829592;
    const a2 = -0.284496736;
    const a3 =  1.421413741;
    const a4 = -1.453152027;
    const a5 =  1.061405429;
    const p  =  0.3275911;

    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x) / Math.sqrt(2.0);

    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

    return 0.5 * (1.0 + sign * y);
  }

  // Standard normal probability density function
  normalPDF(x) {
    return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  }

  // Calculate d1 and d2 for Black-Scholes
  calculateD1D2(spot, strike, timeToExpiry, volatility, riskFreeRate = this.riskFreeRate) {
    if (timeToExpiry <= 0) {
      return { d1: 0, d2: 0 };
    }

    const d1 = (Math.log(spot / strike) + (riskFreeRate + 0.5 * volatility * volatility) * timeToExpiry) / 
               (volatility * Math.sqrt(timeToExpiry));
    const d2 = d1 - volatility * Math.sqrt(timeToExpiry);
    
    return { d1, d2 };
  }

  // Calculate Call option price
  callPrice(spot, strike, timeToExpiry, volatility, riskFreeRate = this.riskFreeRate) {
    if (timeToExpiry <= 0) {
      return Math.max(spot - strike, 0);
    }

    const { d1, d2 } = this.calculateD1D2(spot, strike, timeToExpiry, volatility, riskFreeRate);
    
    return spot * this.normalCDF(d1) - strike * Math.exp(-riskFreeRate * timeToExpiry) * this.normalCDF(d2);
  }

  // Calculate Put option price
  putPrice(spot, strike, timeToExpiry, volatility, riskFreeRate = this.riskFreeRate) {
    if (timeToExpiry <= 0) {
      return Math.max(strike - spot, 0);
    }

    const { d1, d2 } = this.calculateD1D2(spot, strike, timeToExpiry, volatility, riskFreeRate);
    
    return strike * Math.exp(-riskFreeRate * timeToExpiry) * this.normalCDF(-d2) - spot * this.normalCDF(-d1);
  }

  // Calculate Delta (price sensitivity to underlying)
  delta(spot, strike, timeToExpiry, volatility, optionType, riskFreeRate = this.riskFreeRate) {
    if (timeToExpiry <= 0) {
      if (optionType === 'CE') {
        return spot > strike ? 1 : 0;
      } else {
        return spot < strike ? -1 : 0;
      }
    }

    const { d1 } = this.calculateD1D2(spot, strike, timeToExpiry, volatility, riskFreeRate);
    
    if (optionType === 'CE') {
      return this.normalCDF(d1);
    } else {
      return this.normalCDF(d1) - 1;
    }
  }

  // Calculate Theta (time decay)
  theta(spot, strike, timeToExpiry, volatility, optionType, riskFreeRate = this.riskFreeRate) {
    if (timeToExpiry <= 0) {
      return 0;
    }

    const { d1, d2 } = this.calculateD1D2(spot, strike, timeToExpiry, volatility, riskFreeRate);
    
    const term1 = -(spot * this.normalPDF(d1) * volatility) / (2 * Math.sqrt(timeToExpiry));
    
    if (optionType === 'CE') {
      const term2 = -riskFreeRate * strike * Math.exp(-riskFreeRate * timeToExpiry) * this.normalCDF(d2);
      return (term1 + term2) / 365; // Convert to daily theta
    } else {
      const term2 = riskFreeRate * strike * Math.exp(-riskFreeRate * timeToExpiry) * this.normalCDF(-d2);
      return (term1 + term2) / 365; // Convert to daily theta
    }
  }

  // Calculate Gamma (delta sensitivity)
  gamma(spot, strike, timeToExpiry, volatility, riskFreeRate = this.riskFreeRate) {
    if (timeToExpiry <= 0) {
      return 0;
    }

    const { d1 } = this.calculateD1D2(spot, strike, timeToExpiry, volatility, riskFreeRate);
    
    return this.normalPDF(d1) / (spot * volatility * Math.sqrt(timeToExpiry));
  }

  // Calculate Vega (volatility sensitivity)
  vega(spot, strike, timeToExpiry, volatility, riskFreeRate = this.riskFreeRate) {
    if (timeToExpiry <= 0) {
      return 0;
    }

    const { d1 } = this.calculateD1D2(spot, strike, timeToExpiry, volatility, riskFreeRate);
    
    return spot * this.normalPDF(d1) * Math.sqrt(timeToExpiry) / 100; // Divide by 100 for 1% change
  }
}