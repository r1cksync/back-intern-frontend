const db = require('../config/database');

class Quote {
  static async createTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS quotes (
        id SERIAL PRIMARY KEY,
        buy_price DECIMAL(10, 2) NOT NULL,
        sell_price DECIMAL(10, 2) NOT NULL,
        source VARCHAR(255) NOT NULL,
        currency VARCHAR(3) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_quotes_currency ON quotes(currency);
      CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes(created_at);
    `;
    
    try {
      await db.query(query);
      console.log('✓ Quotes table created successfully');
    } catch (error) {
      console.error('Error creating quotes table:', error);
      throw error;
    }
  }

  static async insert(quoteData) {
    const { buy_price, sell_price, source, currency } = quoteData;
    const query = `
      INSERT INTO quotes (buy_price, sell_price, source, currency)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    
    try {
      const result = await db.query(query, [buy_price, sell_price, source, currency]);
      return result.rows[0];
    } catch (error) {
      console.error('Error inserting quote:', error);
      throw error;
    }
  }

  static async getRecent(currency, maxAgeSeconds = 60) {
    const query = `
      SELECT * FROM quotes
      WHERE currency = $1
      AND created_at > NOW() - INTERVAL '${maxAgeSeconds} seconds'
      ORDER BY created_at DESC;
    `;
    
    try {
      const result = await db.query(query, [currency]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching recent quotes:', error);
      throw error;
    }
  }

  static async deleteOld(maxAgeSeconds = 3600) {
    const query = `
      DELETE FROM quotes
      WHERE created_at < NOW() - INTERVAL '${maxAgeSeconds} seconds';
    `;
    
    try {
      const result = await db.query(query);
      return result.rowCount;
    } catch (error) {
      console.error('Error deleting old quotes:', error);
      throw error;
    }
  }

  static async getLatestBatch(currency) {
    const query = `
      SELECT DISTINCT ON (source) *
      FROM quotes
      WHERE currency = $1
      ORDER BY source, created_at DESC;
    `;
    
    try {
      const result = await db.query(query, [currency]);
      return result.rows;
    } catch (error) {
      console.error('Error fetching latest batch:', error);
      throw error;
    }
  }
}

module.exports = Quote;
