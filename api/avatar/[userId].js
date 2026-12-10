module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const userId = req.query.userId;
  if (!/^\d+$/.test(String(userId || '')))
    return res.status(400).json({ error: 'Invalid user ID' });

  try {
    const response = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(userId)}&size=150x150&format=Png&isCircular=true`
    );
    const data = await response.json();

    if (!data.data?.[0]?.imageUrl) throw new Error('Avatar not found');

    return res.json({ imageUrl: data.data[0].imageUrl });
  } catch (e) {
    return res.json({ imageUrl: '/bacon-avatar.png' });
  }
};
