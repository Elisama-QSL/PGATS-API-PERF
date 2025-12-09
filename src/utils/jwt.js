const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET || 'trocar_para_uma_chave_secreta';
const expiresIn = process.env.JWT_EXPIRES_IN || '1h';

exports.sign = (payload) => {
  return jwt.sign(payload, secret, { expiresIn });
};
