const { getDueList, getDueReport } = require('../queries/saleQueries');
const { collectDuePayment } = require('../services/saleService');

module.exports = { getDueList, getDueReport, collectDuePayment };
