const apiKeyAuth = (req, res, next) => {
  const provided = req.header('x-api-key');
  if (!provided || provided !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return next();
};

module.exports = apiKeyAuth;
