const express = require('express');
const { registerUser, loginUser, changePassword } = require('../controllers/auth-controller');

// o nosso flow até agora foi: criar a conexão com o banco de dados -> criar os models (estrutura dos dados no nosso banco) -> criar os controllers -> criar as routes, e mapear elas de acordo com os controllers.

const router = express.Router();
const authMiddleware = require('../middleware/auth-middleware');

// todas as rotas são relacionadas com o processo de autenticação e autorização
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/change-password', authMiddleware, changePassword);

module.exports = router;