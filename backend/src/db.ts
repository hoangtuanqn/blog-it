import mysql from 'mysql2/promise';
import { env } from './config/env';
import { DB_CHARSET, DB_CONNECTION_LIMIT } from './config/constants';

export default mysql.createPool({
  ...env.db,
  charset: DB_CHARSET,
  allowPublicKeyRetrieval: true,
  dateStrings: true,
  connectionLimit: DB_CONNECTION_LIMIT,
});
