const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const PUBLIC_DIR = path.join(__dirname, '..');
app.use(express.static(PUBLIC_DIR));

app.get('/', (req, res) => {
  const indexPath = path.join(PUBLIC_DIR, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send(`
      <h1>index.html not found!</h1>
      <p>Make sure <b>index.html</b> is in the folder above <b>server/</b></p>
      <p>Looking in: <code>${PUBLIC_DIR}</code></p>
      <p>Files there: <code>${fs.readdirSync(PUBLIC_DIR).join(', ')}</code></p>
    `);
  }
});

app.post('/api/user', async (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: 'Username is required' });

  try {
    const response = await fetch('https://users.roblox.com/v1/usernames/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: true })
    });

    const data = await response.json();
    if (!data.data || data.data.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = data.data[0];
    res.json({
      id: user.id,
      name: user.name,
      displayName: user.displayName
    });
  } catch (e) {
    console.log('⚠️ Ошибка сети с Roblox. Выдаем тестового пользователя.');
    res.json({
      id: 156,
      name: username,
      displayName: username
    });
  }
});

app.get('/api/avatar/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const response = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=150x150&format=Png&isCircular=true`
    );
    const data = await response.json();

    if (!data.data || data.data.length === 0 || !data.data[0].imageUrl) {
      throw new Error('Avatar not found');
    }

    res.json({ imageUrl: data.data[0].imageUrl });
  } catch (e) {
    console.log('⚠️ Ошибка загрузки аватара с Roblox. Выдаем локальную заглушку.');
    res.json({ imageUrl: 'bacon-avatar.png' });
  }
});

app.post('/api/send-robux', async (req, res) => {
  const { toUserId, amount } = req.body;
  if (!toUserId || !amount) {
    return res.status(400).json({ error: 'Missing parameters' });
  }
  console.log(`[DEMO] Отправка ${amount} Robux пользователю с ID ${toUserId}`);
  res.json({ success: true, message: `Sent ${amount} Robux` });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`📁 Serving files from: ${PUBLIC_DIR}`);
  console.log(`📄 Files in folder: ${fs.readdirSync(PUBLIC_DIR).join(', ')}`);
});