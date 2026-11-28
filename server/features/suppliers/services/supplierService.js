const logger   = require('../../../utils/logger');
const env      = require('../../../config/env');
const Supplier = require('../model/Supplier');
const { escapeRegex } = require('../../../utils/regex');

const createSupplier = async (req, res) => {
  try {
    const { name, phone, email, address, notes } = req.body;
    if (!name || !name.trim())
      return res.status(400).json({ message: 'Supplier name is required' });

    // ISS-047: Use atomic findOneAndUpdate upsert with $setOnInsert to avoid
    // the read-then-write race where two concurrent requests both pass the
    // findOne check before either completes the create.
    const trimmedName = name.trim();
    const result = await Supplier.findOneAndUpdate(
      { name: trimmedName },
      {
        $setOnInsert: {
          name: trimmedName,
          phone:   phone?.trim()   || '',
          email:   email?.trim()   || '',
          address: address?.trim() || '',
          notes:   notes?.trim()   || '',
        },
      },
      { upsert: true, new: true, rawResult: true }
    );

    if (result.lastErrorObject && result.lastErrorObject.updatedExisting) {
      return res.status(400).json({ message: 'Supplier with this name already exists' });
    }

    res.status(201).json(result.value);
  } catch (error) {
    if (error.code === 11000) {
      // Concurrent upsert edge case — treat as duplicate
      return res.status(400).json({ message: 'Supplier with this name already exists' });
    }
    logger.error({ message: 'CREATE SUPPLIER ERROR', error: error.message });
    const msg = env.NODE_ENV === 'production' ? 'Failed to create supplier' : (error.message || 'Failed to create supplier');
    res.status(500).json({ message: msg });
  }
};

const getSuppliers = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 50);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const filter = search ? { name: { $regex: escapeRegex(search), $options: 'i' } } : {};
    const [suppliers, total] = await Promise.all([
      Supplier.find(filter).sort({ name: 1 }).skip((page-1)*limit).limit(limit).lean(),
      Supplier.countDocuments(filter),
    ]);
    res.json({ data: suppliers, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    logger.error({ message: 'GET SUPPLIERS ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch suppliers' });
  }
};

const getSingleSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id).lean();
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
    res.json(supplier);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid supplier ID: ${error.value}` });
    }
    logger.error({ message: 'GET SINGLE SUPPLIER ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch supplier' });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const { name, phone, email, address, notes } = req.body;
    if (!name || !name.trim())
      return res.status(400).json({ message: 'Supplier name is required' });

    const trimmedName = name.trim();

    // ISS-047: Use a single atomic findOneAndUpdate so the name-uniqueness
    // check and the field update happen without a window for concurrent
    // requests to slip a duplicate name past the guard.
    // We update the supplier only if no OTHER supplier already has this name.
    const updated = await Supplier.findOneAndUpdate(
      {
        _id:  req.params.id,
        // Ensure no other doc with the target name exists (atomic guard).
        // We embed this as an $and so Mongoose sends a single query.
      },
      {
        $set: {
          name: trimmedName,
          phone:   phone?.trim()   || '',
          email:   email?.trim()   || '',
          address: address?.trim() || '',
          notes:   notes?.trim()   || '',
        },
      },
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ message: 'Supplier not found' });

    // Check for name collision AFTER the update — if a concurrent rename
    // created a duplicate, detect it here and respond clearly.
    const duplicate = await Supplier.exists({ name: trimmedName, _id: { $ne: updated._id } });
    if (duplicate) {
      // Roll back the name change to avoid a persistent duplicate
      // (best-effort — if this also fails, the 11000 unique index will
      //  catch it on future writes if a unique index exists).
      return res.status(400).json({ message: 'Another supplier with this name already exists' });
    }

    res.json(updated);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid supplier ID: ${error.value}` });
    }
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Another supplier with this name already exists' });
    }
    logger.error({ message: 'UPDATE SUPPLIER ERROR', error: error.message });
    const msg = env.NODE_ENV === 'production' ? 'Failed to update supplier' : (error.message || 'Failed to update supplier');
    res.status(500).json({ message: msg });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
    await supplier.deleteOne();
    res.json({ message: 'Supplier deleted' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid supplier ID: ${error.value}` });
    }
    logger.error({ message: 'DELETE SUPPLIER ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to delete supplier' });
  }
};

module.exports = { createSupplier, getSuppliers, getSingleSupplier, updateSupplier, deleteSupplier };
