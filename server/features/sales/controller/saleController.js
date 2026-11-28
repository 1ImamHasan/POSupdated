const { getSales, getSingleSale } = require('../queries/saleQueries');
const { createSale, updateSale, deleteSale } = require('../services/saleService');

module.exports = { getSales, getSingleSale, createSale, updateSale, deleteSale };
