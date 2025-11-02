const quoteService = require('../services/quoteService');

class QuoteController {
  async getQuotes(req, res) {
    try {
      const currency = req.query.currency || req.params.currency;
      const quotes = await quoteService.getQuotes(currency);
      res.json(quotes);
    } catch (error) {
      console.error('Error in getQuotes:', error);
      res.status(error.message.includes('Invalid currency') ? 400 : 500).json({ 
        error: 'Failed to fetch quotes',
        message: error.message 
      });
    }
  }

  async getAverage(req, res) {
    try {
      const currency = req.query.currency || req.params.currency;
      const average = await quoteService.getAverage(currency);
      res.json(average);
    } catch (error) {
      console.error('Error in getAverage:', error);
      res.status(error.message.includes('Invalid currency') ? 400 : 500).json({ 
        error: 'Failed to calculate average',
        message: error.message 
      });
    }
  }

  async getSlippage(req, res) {
    try {
      const currency = req.query.currency || req.params.currency;
      const slippage = await quoteService.getSlippage(currency);
      res.json(slippage);
    } catch (error) {
      console.error('Error in getSlippage:', error);
      res.status(error.message.includes('Invalid currency') ? 400 : 500).json({ 
        error: 'Failed to calculate slippage',
        message: error.message 
      });
    }
  }

  async healthCheck(req, res) {
    res.json({ 
      status: 'ok',
      timestamp: new Date().toISOString(),
      default_currency: process.env.CURRENCY || 'ARS',
      supported_currencies: ['ARS', 'BRL']
    });
  }
}

module.exports = new QuoteController();
