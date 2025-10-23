const express = require('express');
const authMiddleware = require('../middleware/auth-middleware');
const router = express.Router();

// podemos passar middlewares para a rota que serão chamados antes de chegar no handler final

// com isso, vamos proteger essa rota com um auth middleware, que vai checar se o usuário em questão está autenticado ou não
router.get('/welcome', authMiddleware, (req, res) => {
  const { username, userId, role } = req.userInfo;

  res.json({
    message: 'Welcome to the home page',
    user: {
      _id: userId,
      username,
      role,
    }
  })
});

module.exports = router;