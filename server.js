const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(express.json({ limit: '50mb' }));
app.use(express.static(__dirname));

// Инициализация базы данных
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({
    accounts: [], chats: [], channels: [], banned: [], deleted: [], blocked: [],
    pinned: [], seen: {}, reports: [], saved: {}, botInbox: {}, theme: 'light'
  }, null, 2));
}

// Получить всю базу
app.get('/api/db', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'DB read error' });
  }
});

// Сохранить базу
app.post('/api/db', (req, res) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(req.body, null, 2));
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'DB write error' });
  }
});

// Автосохранение раз в минуту на всякий случай
setInterval(() => {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (e) {}
  }
}, 60000);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`UnoGram Server running on port ${PORT}`);
});