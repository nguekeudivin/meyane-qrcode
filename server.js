require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const QRCode = require('qrcode');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'defaultsecret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Database connection
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'meyane_qr'
};

let db;

async function initDb() {
  try {
    db = mysql.createPool(dbConfig);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await db.execute(`
      CREATE TABLE IF NOT EXISTS qr_codes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        type VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    const defaultUsername = process.env.DEFAULT_USERNAME || 'meyane';
    const defaultPassword = process.env.DEFAULT_PASSWORD || 'intrepide';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    
    await db.execute(
      `INSERT IGNORE INTO users (username, password) VALUES (?, ?)`,
      [defaultUsername, hashedPassword]
    );
    
    console.log('Base de donnees initialisee');
  } catch (err) {
    console.error('Erreur DB:', err.message);
  }
}

// Auth middleware
function requireAuth(req, res, next) {
  if (req.session.userId) return next();
  res.redirect('/login');
}

// Routes
app.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/');
  res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) return res.render('login', { error: 'Identifiants invalides' });
    
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.render('login', { error: 'Identifiants invalides' });
    
    req.session.userId = user.id;
    req.session.username = user.username;
    res.redirect('/');
  } catch (err) {
    res.render('login', { error: 'Erreur serveur' });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

app.get('/', requireAuth, async (req, res) => {
  try {
    const [qrCodes] = await db.execute(
      'SELECT * FROM qr_codes WHERE user_id = ? ORDER BY created_at DESC',
      [req.session.userId]
    );
    res.render('dashboard', { username: req.session.username, qrCodes });
  } catch (err) {
    res.render('dashboard', { username: req.session.username, qrCodes: [] });
  }
});

app.post('/api/qr/generate', requireAuth, async (req, res) => {
  const { type, content, phone, message } = req.body;
  
  let qrContent = '';
  switch (type) {
    case 'text':
      qrContent = content;
      break;
    case 'link':
      qrContent = content;
      break;
    case 'phone':
      qrContent = `tel:${phone}`;
      break;
    case 'whatsapp':
      qrContent = `https://wa.me/${phone}`;
      break;
    case 'whatsapp_message':
      const encodedMsg = encodeURIComponent(message || '');
      qrContent = `https://wa.me/${phone}?text=${encodedMsg}`;
      break;
    default:
      return res.status(400).json({ error: 'Type invalide' });
  }
  
  try {
    const dataUrl = await QRCode.toDataURL(qrContent, { width: 400, margin: 2 });
    await db.execute(
      'INSERT INTO qr_codes (user_id, type, content) VALUES (?, ?, ?)',
      [req.session.userId, type, qrContent]
    );
    res.json({ success: true, qrCode: dataUrl, content: qrContent });
  } catch (err) {
    res.status(500).json({ error: 'Erreur generation QR code' });
  }
});

app.delete('/api/qr/:id', requireAuth, async (req, res) => {
  try {
    const [result] = await db.execute(
      'DELETE FROM qr_codes WHERE id = ? AND user_id = ?',
      [req.params.id, req.session.userId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'QR code non trouve' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur suppression' });
  }
});

app.get('/qr/:id', requireAuth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM qr_codes WHERE id = ? AND user_id = ?',
      [req.params.id, req.session.userId]
    );
    if (rows.length === 0) return res.status(404).send('QR code non trouve');

    const qr = rows[0];
    const dataUrl = await QRCode.toDataURL(qr.content, { width: 400, margin: 2 });
    res.render('qr-detail', { qr, qrCode: dataUrl });
  } catch (err) {
    res.status(500).send('Erreur serveur');
  }
});

app.get('/api/qr/:id/regenerate', requireAuth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM qr_codes WHERE id = ? AND user_id = ?',
      [req.params.id, req.session.userId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'QR code non trouve' });
    
    const qr = rows[0];
    const dataUrl = await QRCode.toDataURL(qr.content, { width: 400, margin: 2 });
    res.json({ success: true, qrCode: dataUrl, content: qr.content, type: qr.type });
  } catch (err) {
    res.status(500).json({ error: 'Erreur regeneration QR code' });
  }
});

app.listen(PORT, () => {
  initDb();
  console.log(`Serveur demarre sur http://localhost:${PORT}`);
});
