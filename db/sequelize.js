import 'dotenv/config';
import { Sequelize } from 'sequelize';

const { DATABASE_URL } = process.env;

if (!DATABASE_URL) {
  console.log('Missing DATABASE_URL in environment');
  process.exit(1);
}

export const sequelize = new Sequelize(DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});

export const initDb = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection successful');
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};
