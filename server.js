require('dotenv').config();
const express = require('express');
const connectToDB = require('./db/db');
const authRoutes = require('./routes/auth-routes');
const homeRoutes = require('./routes/home-routes');
const adminRoutes = require('./routes/admin-routes');

connectToDB();

const app = express();
const PORT = process.env.PORT || 3000;

// middlewares
app.use(express.json());

// para todas as rotas dentro desse router, a rota principal (início) será /api/auth, como em /api/auth/register e /api/auth/login
app.use('/api/auth', authRoutes);
app.use('/api/home', homeRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Server is now listening to port ${PORT}`);
})