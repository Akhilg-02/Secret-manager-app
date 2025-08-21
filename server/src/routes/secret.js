const express = require('express');
const apiKeyAuth = require("../middleware/auth");
const { createSecret, getSecret, deleteSecret } = require("../controllers/secretControllers");

const router = express.Router();
// Write requires API key (to avoid anyone uploading junk)
router.post('/', apiKeyAuth, createSecret);

// Read also requires API key (you can relax this if you want)
router.get('/:secretId', apiKeyAuth, getSecret);

// Optional: delete explicitly
router.delete('/:secretId', apiKeyAuth, deleteSecret);

module.exports = router;

