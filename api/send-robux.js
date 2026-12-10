module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { toUserId, amount } = req.body || {};
  if (!toUserId || !amount)
    return res.status(400).json({ error: 'Missing parameters' });

  return res.json({
    success: true,
    message: `Sent ${amount} Robux`
  });
};
