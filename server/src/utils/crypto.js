const crypto = require("crypto");

const getKey = ()=>{
    const hex = process.env.MASTER_KEY;
     if (!hex || hex.length !== 64) {
    throw new Error('MASTER_KEY must be 64 hex chars (32 bytes). Run `npm run key:gen`.');
    }
    return Buffer.from(hex, 'hex');
}

const encrypt = (plaintext)=>{
    const key = getKey();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()])
    const tag = cipher.getAuthTag();
    return{
        iv: iv.toString("hex"),
        data: ciphertext.toString("hex"),
        tag: tag.toString("hex"),
        algo: "aes-256-gcm"
    }
}

const decrypt = ({ iv, data, tag }) => {
  const key = getKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'hex'));
  decipher.setAuthTag(Buffer.from(tag, 'hex'));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(data, 'hex')),
    decipher.final()
  ]);
  return plaintext.toString('utf8');
};

module.exports = { encrypt, decrypt };