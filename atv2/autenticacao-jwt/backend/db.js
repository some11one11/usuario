import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',      
  database: 'atividade2',
  password: 'senai',
  port: 5433, 
});

pool.connect((err, client, release) => {
  if (err) {
    return console.error('Erro ao conectar ao banco de dados atividade2:', err.stack);
  }
  console.log('Conexão com o PostgreSQL (atividade2) estabelecida com sucesso!');
  release();
});

export default pool;