module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { username } = req.body || {};
  if (!username) return res.status(400).json({ error: 'Username is required' });

  try {
    const response = await fetch('https://users.roblox.com/v1/usernames/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: true })
    });
    const data = await response.json();

    if (!data.data || !data.data.length)
      return res.status(404).json({ error: 'User not found' });

    const user = data.data[0];
    return res.json({
      id: user.id,
      name: user.name,
      displayName: user.displayName
    });
  } catch (e) {
    return res.json({ id: 156, name: username, displayName: username });
  }
};
