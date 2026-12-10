module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const userId = req.query.userId;
  if (!/^\d+$/.test(String(userId || ''))) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  try {
    const lookup = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(userId)}&size=150x150&format=Png&isCircular=true`
    );
    if (!lookup.ok) throw new Error('Roblox thumbnail lookup failed');
    const data = await lookup.json();
    const imageUrl = data.data?.[0]?.imageUrl;
    if (!imageUrl) throw new Error('Avatar not found');

    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) throw new Error('Avatar image fetch failed');
    const contentType = imageResponse.headers.get('content-type') || 'image/png';
    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).send(imageBuffer);
  } catch (error) {
    res.setHeader('Location', '/bacon-avatar.png');
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.status(302).end();
  }
};
