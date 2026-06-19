const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(express.json());

// Serve CSS, JS, imagens, HTML
app.use(express.static(__dirname)); 

// Banco de dados SQLite
const db = new sqlite3.Database(path.join(__dirname, 'os.db'), (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco:', err.message);
  } else {
    console.log('Conectado ao banco SQLite.');
  }
});

// Cria tabela ATUALIZADA com todos os campos do form
db.run(`
  CREATE TABLE IF NOT EXISTS ordens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT NOT NULL,
    contato TEXT,
    email TEXT,
    endereco TEXT,
    tipo TEXT,
    cpf_cnpj TEXT,
    equipamento TEXT,
    numeroSerie TEXT,
    defeito TEXT,
    prioridade TEXT,
    obs TEXT,
    whatsapp INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Aberta',
    data TEXT DEFAULT CURRENT_DATE
  )
`);

// Rota para cadastrar OS - ATUALIZADA
app.post('/cadastrar', (req, res) => {
  const { cliente, contato, email, endereco, tipo, cpf_cnpj, equipamento, numeroSerie, defeito, prioridade, obs, whatsapp } = req.body;

  if (!cliente || !equipamento || !defeito) {
    return res.status(400).json({ error: 'Campos obrigatórios: cliente, equipamento, defeito.' });
  }

  const sql = `INSERT INTO ordens (cliente, contato, email, endereco, tipo, cpf_cnpj, equipamento, numeroSerie, defeito, prioridade, obs, whatsapp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
  db.run(sql, [cliente, contato, email, endereco, tipo, cpf_cnpj, equipamento, numeroSerie, defeito, prioridade, obs, whatsapp ? 1 : 0], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao cadastrar OS.' });
    }
    res.status(201).json({ msg: 'OS cadastrada com sucesso!', id: this.lastID });
  });
});

// Rota para listar OS
app.get('/ordens', (req, res) => {
  const sql = `SELECT * FROM ordens ORDER BY id DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erro ao listar OS.' });
    }
    res.json(rows);
  });
});

// ROTAS DAS PÁGINAS PRA NAV-BAR FUNCIONAR
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'register.html'));
});

app.get('/sobre', (req, res) => {
  res.sendFile(path.join(__dirname, 'sobre.html'));
});

app.get('/contato', (req, res) => {
  res.sendFile(path.join(__dirname, 'contato.html'));
});

// Servidor na porta 5500
const PORT = 5500;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta http://localhost:${PORT}`);
});

// Fechar conexão com o banco ao encerrar o servidor
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Erro ao fechar banco de dados:', err.message);
    } else {
      console.log('Banco de dados fechado.');
    }
    process.exit(0);
  });
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'register.html'));
});