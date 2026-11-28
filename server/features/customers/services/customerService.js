const { handleMongooseError } = require('../../../utils/errorHandler');
const { logControllerError, notFoundMessage, failedToMessage } = require('../../../utils/controllerError');
const Customer = require('../model/Customer');
// ISS-033: import Sale to guard against orphaned customer references
const Sale     = require('../../sales/model/Sale');

function generateCustomerId(phone) {
  const cleaned = phone.replace(/\D/g, '').slice(0, 11);
  return `CUS-${cleaned}`;
}

const createCustomer = async (req, res) => {
  try {
    const { name, phone, address, note } = req.body;
    if (!name || !phone) return res.status(400).json({ message: 'Name and phone are required' });

    const trimmedPhone = phone.trim();

    // ISS-035: Use atomic findOneAndUpdate with upsert to eliminate the
    // read-then-write race condition where two concurrent requests with the
    // same phone number both pass the findOne check and then both attempt
    // Customer.create — the second would fail with a duplicate key error.
    // $setOnInsert only runs when upsert inserts a NEW document; if the
    // document already exists, the update is a no-op and we can detect it
    // by checking `lastErrorObject.updatedExisting`.
    const customerId = generateCustomerId(trimmedPhone);
    const result = await Customer.findOneAndUpdate(
      { phone: trimmedPhone },
      {
        $setOnInsert: {
          customerId,
          name: name.trim(),
          phone: trimmedPhone,
          address: address?.trim() || '',
          note: note?.trim() || '',
        },
      },
      { upsert: true, new: true, rawResult: true }
    );

    // rawResult.lastErrorObject.updatedExisting is true when the doc already existed
    if (result.lastErrorObject && result.lastErrorObject.updatedExisting) {
      return res.status(400).json({ message: 'Phone number already exists' });
    }

    res.status(201).json(result.value);
  } catch (error) {
    if (error.code === 11000) {
      // Concurrent upsert race: another request inserted the same phone between
      // our findOneAndUpdate filter evaluation and the insert — treat as duplicate.
      return res.status(400).json({ message: 'Phone number already exists' });
    }
    if (error.name === 'ValidationError') {
      const msg = handleMongooseError(error);
      return res.status(400).json({ message: msg });
    }
    logControllerError('CREATE_CUSTOMER', error);
    res.status(500).json(failedToMessage('create customer'));
  }
};

const updateCustomer = async (req, res) => {
  try {
    const { name, phone, address, note } = req.body;
    if (!name || !phone) return res.status(400).json({ message: 'Name and phone are required' });

    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json(notFoundMessage('Customer'));

    const trimmedPhone = phone.trim();
    const existingPhone = await Customer.findOne({ phone: trimmedPhone, _id: { $ne: req.params.id } });
    if (existingPhone) return res.status(400).json({ message: 'Phone number already exists' });

    customer.name    = name.trim();
    customer.phone   = trimmedPhone;
    customer.address = address?.trim() || '';
    customer.note    = note?.trim() || '';

    const updatedCustomer = await customer.save();
    res.status(200).json(updatedCustomer);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid customer ID: ${error.value}` });
    }
    if (error.code === 11000) {
      const msg = handleMongooseError(error);
      return res.status(409).json({ message: msg });
    }
    if (error.name === 'ValidationError') {
      const msg = handleMongooseError(error);
      return res.status(400).json({ message: msg });
    }
    logControllerError('UPDATE_CUSTOMER', error);
    res.status(500).json(failedToMessage('update customer'));
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json(notFoundMessage('Customer'));

    // ISS-033: Block deletion if this customer appears on any historical sale
    const isReferenced = await Sale.exists({ customer: customer._id });
    if (isReferenced) {
      return res.status(400).json({
        message: 'Cannot delete customer: they have one or more sales records. Deactivate them instead.',
      });
    }

    await customer.deleteOne();
    res.status(200).json({ message: 'Customer deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid customer ID: ${error.value}` });
    }
    logControllerError('DELETE_CUSTOMER', error);
    res.status(500).json(failedToMessage('delete customer'));
  }
};

module.exports = { createCustomer, updateCustomer, deleteCustomer };
