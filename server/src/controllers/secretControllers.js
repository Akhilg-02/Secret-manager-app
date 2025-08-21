const Secret = require("../models/Secret");
const { encrypt, decrypt } = require("../utils/crypto");
const {v4: uuidv4}  = require("uuid");



// POST /api/secrets
// body: { name, value, oneTime?, ttlSeconds? }
const createSecret = async (req, res, next) => {
  try {
    const { name, value, oneTime = false, ttlSeconds } = req.body || {};

    if (!name || typeof name !== 'string' || !value || typeof value !== 'string') {
      return res.status(400).json({ error: 'name and value are required as strings' });
    }

    const secretId = uuidv4();
    const enc = encrypt(value);

    const doc = new Secret({
      secretId,
      name: name.trim(),
      enc,
      oneTime: Boolean(oneTime),
      expiresAt: ttlSeconds ? new Date(Date.now() + Number(ttlSeconds) * 1000) : undefined
    });

    await doc.save();

    // Return only metadata + secretId — never echo the value
    res.status(201).json({
      secretId,
      name: doc.name,
      oneTime: doc.oneTime,
      expiresAt: doc.expiresAt,
      createdAt: doc.createdAt
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/secrets/:secretId
// header: x-api-key
const getSecret = async (req, res, next) => {
  try {
    const { secretId } = req.params;

    const doc = await Secret.findOne({ secretId }).lean();
    if (!doc) return res.status(404).json({ error: 'Not found' });

    // TTL check (Mongo TTL will delete eventually; this is a proactive check)
    if (doc.expiresAt && new Date(doc.expiresAt) < new Date()) {
      return res.status(410).json({ error: 'Secret expired' });
    }

    const value = decrypt(doc.enc);

    // If one-time, mark as read then delete for safety
    if (doc.oneTime) {
      await Secret.deleteOne({ secretId });
    } else {
      await Secret.updateOne({ secretId }, { $set: { readAt: new Date() } });
    }

    res.json({ secretId, value });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/secrets/:secretId
const deleteSecret = async (req, res, next) => {
  try {
    const { secretId } = req.params;
    const result = await Secret.deleteOne({ secretId });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

module.exports = { createSecret, getSecret, deleteSecret }