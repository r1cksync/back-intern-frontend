const Quote = require('../models/Quote');
const scraperService = require('./scraperService');

class QuoteService {
  constructor() {
    this.cacheTTL = parseInt(process.env.CACHE_TTL_SECONDS) || 60;
    this.defaultCurrency = process.env.CURRENCY || 'ARS';
  }

  async getQuotes(currency = null) {
    const curr = currency || this.defaultCurrency;
    
    // Validate currency
    if (!['ARS', 'BRL'].includes(curr.toUpperCase())) {
      throw new Error('Invalid currency. Supported: ARS, BRL');
    }

    // Check if we have recent quotes in cache
    const recentQuotes = await Quote.getRecent(curr.toUpperCase(), this.cacheTTL);
    
    if (recentQuotes.length >= 3) {
      console.log(`Using cached quotes for ${curr}`);
      return this.formatQuotes(recentQuotes);
    }

    // Fetch fresh quotes
    console.log(`Fetching fresh quotes from sources for ${curr}`);
    const results = await scraperService.scrapeAll(curr.toUpperCase());
    
    const quotes = [];
    for (const result of results) {
      if (result.status === 'fulfilled') {
        const quoteData = {
          ...result.value,
          currency: curr.toUpperCase()
        };
        
        // Save to database
        const savedQuote = await Quote.insert(quoteData);
        quotes.push(savedQuote);
      }
    }

    return this.formatQuotes(quotes);
  }

  formatQuotes(quotes) {
    return quotes.map(quote => ({
      buy_price: parseFloat(quote.buy_price),
      sell_price: parseFloat(quote.sell_price),
      source: quote.source,
      currency: quote.currency
    }));
  }

  async getAverage(currency = null) {
    const curr = currency || this.defaultCurrency;
    const quotes = await this.getQuotes(curr);
    
    if (quotes.length === 0) {
      throw new Error('No quotes available');
    }

    const totalBuy = quotes.reduce((sum, q) => sum + q.buy_price, 0);
    const totalSell = quotes.reduce((sum, q) => sum + q.sell_price, 0);

    return {
      average_buy_price: parseFloat((totalBuy / quotes.length).toFixed(2)),
      average_sell_price: parseFloat((totalSell / quotes.length).toFixed(2)),
      currency: curr.toUpperCase(),
      sources_count: quotes.length
    };
  }

  async getSlippage(currency = null) {
    const curr = currency || this.defaultCurrency;
    const quotes = await this.getQuotes(curr);
    const average = await this.getAverage(curr);

    if (quotes.length === 0) {
      throw new Error('No quotes available');
    }

    return quotes.map(quote => {
      const buySlippage = ((quote.buy_price - average.average_buy_price) / average.average_buy_price);
      const sellSlippage = ((quote.sell_price - average.average_sell_price) / average.average_sell_price);

      return {
        buy_price_slippage: parseFloat(buySlippage.toFixed(4)),
        sell_price_slippage: parseFloat(sellSlippage.toFixed(4)),
        source: quote.source,
        currency: quote.currency
      };
    });
  }
}

module.exports = new QuoteService();
