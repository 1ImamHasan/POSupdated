const { getCustomers, getCustomerById } = require('../queries/customerQueries');
const { createCustomer, updateCustomer, deleteCustomer } = require('../services/customerService');

module.exports = { getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer };
