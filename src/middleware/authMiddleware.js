const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const usersPath = path.join(__dirname, '../storage/users.json');

module.exports = (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!authHeader) return res.status(401).json({ error: 'Token não enviado' });
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'Formato do token inválido' });
  const token = parts[1];

  const secret = process.env.JWT_SECRET || 'trocar_para_uma_chave_secreta';
  try {
    const payload = jwt.verify(token, secret);
    // opcional: conferir existência do usuário
    try {
      const txt = fs.readFileSync(usersPath, 'utf8');
      const users = JSON.parse(txt || '[]');
      const found = users.find(u => u.id === payload.id);
      if (!found) return res.status(401).json({ error: 'Usuário do token não existe' });
    } catch (err) {
      // ignore storage read error
    }
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};
