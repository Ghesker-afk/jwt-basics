const express = require('express');
const authMiddleware = require('../middleware/auth-middleware');
const adminMiddleware = require('../middleware/admin-middleware');

const router = express.Router();

// temos que ter duas camadas de validação para essa rota: primeiro, garantir que o usuário está autenticado, e segundo, garantir que ele seja de nível 'admin'

// vamos ter que criar um middleware
router.get('/welcome', authMiddleware, adminMiddleware, (req, res) => {
  res.json({
    message: 'Welcome to the admin page',
  })
});

module.exports = router;