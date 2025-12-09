const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const jwt = require('../utils/jwt');

const usersPath = path.join(__dirname, '../storage/users.json');

function readUsers() {
  try {
    const txt = fs.readFileSync(usersPath, 'utf8');
    return JSON.parse(txt || '[]');
  } catch (err) {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
}

function validateEmail(email) {
  return typeof email === 'string' && /\S+@\S+\.\S+/.test(email);
}

exports.register = (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email e password são obrigatórios' });
  if (!validateEmail(email)) return res.status(400).json({ error: 'email inválido' });
  if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ error: 'password precisa ter ao menos 6 caracteres' });

  const users = readUsers();
  if (users.find(u => u.email === email)) return res.status(400).json({ error: 'Usuário já existe' });

  const hashed = bcrypt.hashSync(password, 8);
  const user = { id: uuidv4(), email, password: hashed, createdAt: new Date().toISOString() };
  users.push(user);
  writeUsers(users);

  const token = jwt.sign({ id: user.id, email: user.email });

  const respUser = { id: user.id, email: user.email, createdAt: user.createdAt };
  res.json({ user: respUser, token });
};

exports.login = (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email e password são obrigatórios' });

  const users = readUsers();
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Credenciais inválidas' });

  const ok = bcrypt.compareSync(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Credenciais inválidas' });

  const token = jwt.sign({ id: user.id, email: user.email });
  res.json({ token });
};

exports.me = (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  const respUser = { id: user.id, email: user.email, createdAt: user.createdAt };
  res.json({ user: respUser });
};
