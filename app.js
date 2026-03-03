import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import contactsRouter from './routes/contactsRouter.js';
import authRouter from './routes/authRouter.js';
import { initDb, sequelize } from './db/sequelize.js';
import './models/Contact.js';
import './models/User.js';

export const app = express();

app.use(morgan('tiny'));
app.use(cors());
app.use(express.json());

// Static files (public/avatars -> /avatars/*)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/contacts', contactsRouter);
app.use('/api/auth', authRouter);

app.use((_, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  const { status = 500, message = 'Server error' } = err;
  res.status(status).json({ message });
});

const { PORT = 3000 } = process.env;

const startServer = async () => {
  await initDb();
  await sequelize.sync({ alter: true });

  app.listen(PORT, () => {
    console.log(`Server is running. Use our API on port: ${PORT}`);
  });
};

// Start server only when running this file directly (not during tests)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startServer();
}

export default app;
