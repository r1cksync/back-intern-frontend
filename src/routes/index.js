const express = require('express');
const router = express.Router();
const quoteController = require('../controllers/quoteController');

// Health check endpoint
router.get('/health', quoteController.healthCheck);

// Main endpoints - support both query param (?currency=ARS) and path param
router.get('/quotes', quoteController.getQuotes);
router.get('/quotes/:currency', quoteController.getQuotes);

router.get('/average', quoteController.getAverage);
router.get('/average/:currency', quoteController.getAverage);

router.get('/slippage', quoteController.getSlippage);
router.get('/slippage/:currency', quoteController.getSlippage);

module.exports = router;
