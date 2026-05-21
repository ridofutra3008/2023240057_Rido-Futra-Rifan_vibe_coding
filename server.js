const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'database.sqlite');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS for development/local access
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Serve static frontend files
app.use(express.static(__dirname));

// Initialize Database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    initializeDatabase();
  }
});

// Create tables if they do not exist
function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      interest TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error initializing inquiries table:', err.message);
    } else {
      console.log('Inquiries table ready.');
    }
  });
}

// ==========================================================================
// REST API ENDPOINTS (CRUD)
// ==========================================================================

// 1. READ: Get all inquiries
app.get('/api/inquiries', (req, res) => {
  const sql = 'SELECT * FROM inquiries ORDER BY created_at DESC';
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      message: 'success',
      data: rows
    });
  });
});

// 2. CREATE: Add a new inquiry
app.post('/api/inquiries', (req, res) => {
  const { first_name, last_name, email, interest, message } = req.body;
  
  // Validation
  if (!first_name || !last_name || !email || !interest || !message) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }

  const sql = `INSERT INTO inquiries (first_name, last_name, email, interest, message) 
               VALUES (?, ?, ?, ?, ?)`;
  const params = [first_name, last_name, email, interest, message];

  db.run(sql, params, function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.status(201).json({
      message: 'success',
      data: {
        id: this.lastID,
        first_name,
        last_name,
        email,
        interest,
        message
      }
    });
  });
});

// 3. UPDATE: Modify an existing inquiry
app.put('/api/inquiries/:id', (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, email, interest, message } = req.body;

  // Validation
  if (!first_name || !last_name || !email || !interest || !message) {
    res.status(400).json({ error: 'All fields are required' });
    return;
  }

  const sql = `UPDATE inquiries 
               SET first_name = ?, last_name = ?, email = ?, interest = ?, message = ? 
               WHERE id = ?`;
  const params = [first_name, last_name, email, interest, message, id];

  db.run(sql, params, function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    res.json({
      message: 'success',
      data: { id, first_name, last_name, email, interest, message }
    });
  });
});

// 4. DELETE: Remove an inquiry
app.delete('/api/inquiries/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM inquiries WHERE id = ?';

  db.run(sql, id, function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    res.json({
      message: 'deleted',
      changes: this.changes
    });
  });
});

// Fallback: Send main index.html for undefined routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`EcoGenesis server running on: http://localhost:${PORT}`);
});
