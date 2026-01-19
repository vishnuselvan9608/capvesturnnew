import mysql from 'mysql2/promise';

export const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '199625@viji',
  database: 'tradingapp',
  port: 3307
});

