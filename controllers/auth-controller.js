const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// precisamos de um controller para fazer o registro do usuário

// certifique-se de ter campos que sejam ÚNICOS (no mínimo 1) na sua aplicação para que possamos identificar quem é o usuário (autenticação) em questão sem ambiguidade 
const registerUser = async(req, res) => {
  try {
    // primeiro vamos extrair as informações do usuário que vem no corpo da requisição (request body)

    // lembrando: essas informações vem do nosso frontend, onde o usuário preenche os campos num form e os envia para nós
    const {username, email, password, role} = req.body;

    // vamos checar se o usuário já existe no nosso banco de dados (se ele der o mesmo nome/usuário, seja qual for o campo único, de alguém usuário já registrado no db, precisamos gerar um erro)
    const checkExistingUser = await User.findOne({$or: [{username}, {email}]});
    if (checkExistingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists either with same username or same email. Please try with a different username or email',
      });
    }

    // agora precisamos hashear a senha do usuário para garantir maior segurança no nosso db
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // vamos criar um novo usuário e salvar no nosso banco de dados
    const newlyCreatedUser = new User({
      username,
      email,
      password: hashedPassword,
      role: role || 'user',
    });

    await newlyCreatedUser.save();

    // também podemos fazer isso de uma vez usando o método create do mongoose, e nesse caso não precisamos usar o save. Mas, no final, o resultado é exatamente o mesmo!

    if (newlyCreatedUser) {
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
      })
    } else {
      res.status(400).json({
        success: false,
        message: 'Unable to register user! Please try again.',
      })
    }

  } catch(error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: 'Something went wrong! Please, try again',
    })
  }
};

// e precisamos também de um controller para o login do usuário (depois do registro)

const loginUser = async(req, res) => {
  try {
    // vamos obter o campo único e a senha a partir do corpo da requisição (ela é enviada a partir de uma interação com o frontend da nossa aplicação)
    const { username, password } = req.body;

    // agora, precisamos checar se o usuário realmente existe no nosso banco de dados para que ele possa efetuar o login
    const user = await User.findOne({username});

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User doesn't exists",
      });
    }

    // agora, precisamos checar se a senha passada pelo usuário é condizente com a senha encriptada guardada no banco de dados - vamos comparar as senhas (a digitada pelo usuário e a guardada no db)

    // o user.password é o que está guardado no banco de dados (por isso que buscamos o usuário acima)
    const isPasswordMatch = await bcrypt.compare(password, user.password)

    if (!isPasswordMatch) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // bearer token -> ele porta os dados/informações sobre o usuário que está logado/autenticado - pegamos as credenciais dele e guardamos num token

    // agora, vamos criar o token do usuário (e nunca guarde a senha no corpo do token!!)
    const accessToken = jwt.sign({
      userId: user._id,
      username: user.username,
      role: user.role,
    }, process.env.JWT_SECRET_KEY, {
      expiresIn: '15m',
    });

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      accessToken,
    })
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: 'Something went wrong! Please, try again',
    })
  }
};

const changePassword = async(req, res) => {
  try {
    // primeiro, precisamos pegar o id do usuário (que precisa estar logado, autenticado)
    const userId = req.userInfo.userId;

    // vamos extrair a senha antiga e a nova
    const { oldPassword, newPassword } = req.body;

    // agora, vamos achar o usuário que está alterando a senha
    const user = await User.findById(userId);

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found',
      });
    }

    // verificar se a antiga senha é correta
    const isPasswordMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isPasswordMatch) {
      return res.status(400).json({
        success: false,
        message: 'Old password is not correct! Please try again',
      });
    }

    // agora vamos encriptar a senha nova para guardar no banco de dados
    const salt = await bcrypt.genSalt(10);
    const newHashedPassword = await bcrypt.hash(newPassword, salt);

    // vamos atualizar a senha do usuário
    user.password = newHashedPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: 'Some error occured! Please try again',
    });
  }
};

module.exports = {registerUser, loginUser, changePassword};

