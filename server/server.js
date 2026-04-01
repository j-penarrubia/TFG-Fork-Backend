import express, { json, urlencoded } from 'express';
import cors from 'cors';
import { sequelize } from '../models/index.js';

import routes from '../routes/routes.js';
import { verificarAutenticacion } from '../middlewares/auth.middleware.js';

const app = express();

app.use(json());
app.use(urlencoded({ extended: true }));
app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use('/api', routes);

sequelize.authenticate()
  .then(() => {
    console.log('✅ Conexión a la base de datos establecida correctamente.');
    
    app.listen(3000, () => {
      console.log('🚀 Servidor API corriendo en http://localhost:3000');
    });
  })
  .catch((error) => {
    console.error('❌ Error al conectar con la base de datos:', error);
  });
