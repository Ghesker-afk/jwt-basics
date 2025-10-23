const jwt = require('jsonwebtoken');

// a ideia é você receber o bearer token do frontend e verificar se ele é válido ou não (se não for, o usuário não está autenticado)
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  console.log(authHeader);

  // vamos extrair o token separando a partir do espaço em branco " " e pegando ele criptografado (as informações do usuário estão embutidas nele)
  const token = authHeader && authHeader.split(" ")[1];

  // se nenhum token for encontrado, então o usuário não está autenticado
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided. Please login to continue.',
    })
  }

  // depois dessas verificações, precisamos decodificar o token para obter as informações do usuário
  try {
    const decodedTokenInfo = jwt.verify(token, process.env.JWT_SECRET_KEY);
    console.log(decodedTokenInfo);

    req.userInfo = decodedTokenInfo;

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Access denied. No token provided. Please login to continue.',
    });
  }
};

module.exports = authMiddleware;