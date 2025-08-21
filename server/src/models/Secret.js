const mongoose = require("mongoose");

const EncSchema = new mongoose.Schema(
  {
    iv: { type: String, required: true },       // hex
    tag: { type: String, required: true },      // hex (auth tag)
    data: { type: String, required: true },     // hex (ciphertext)
    algo: { type: String, default: 'aes-256-gcm' }
  },
  { _id: false }
);

const SecretSchema = new mongoose.Schema(
  {
    secretId: { type: String, required: true, unique: true, index: true }, // public-facing id
    name: { type: String, required: true }, // label/alias
    enc: { type: EncSchema, required: true },
    oneTime: { type: Boolean, default: false },
    readAt: { type: Date },
    expiresAt: { type: Date }
  },
  { timestamps: true,
    versionKey: false
   }
);

// auto-expire if TTL set (requires MongoDB TTL index on expiresAt)
SecretSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Secret', SecretSchema);