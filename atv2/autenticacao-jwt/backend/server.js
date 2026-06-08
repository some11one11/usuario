import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import pg from 'pg';
import pool from './db.js';


const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET = 'sua_chave_secreta_aqui';

// Middleware para verificar o token JWT
function verificarToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ mensagem: 'Token não fornecido' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ mensagem: 'Token inválido' });
  }
}


app.get('/home', (request, response) => {
    return response.send("Bem-vindo à nossa API!");
});
app.post('/cadastro', async (req, res) => {
    const { nome, email, senha } = req.body;


    if (!nome || !email || !senha) {
        return res.status(400).json({ mensagem: 'Nome, e-mail e senha são obrigatórios' });
    }

    try {

        const usuarioExistente = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        if (usuarioExistente.rows.length > 0) {
            return res.status(400).json({ mensagem: 'Este e-mail já está cadastrado' });
        }


        const salt = await bcrypt.genSalt(10);
        const senhaHash = await bcrypt.hash(senha, salt);


        await pool.query(
            'INSERT INTO usuarios (nome, email, senha_hash) VALUES ($1, $2, $3)',
            [nome, email, senhaHash]
        );

        return res.status(201).json({ mensagem: 'Usuário cadastrado com sucesso!' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ mensagem: 'Erro interno do servidor ao cadastrar' });
    }
});
app.post('/login', async (req, res) => {
    const { email, senha } = req.body;
    try {
        // CORREÇÃO: Adicionado senha_hash na consulta SQL abaixo
        const resultado = await pool.query('SELECT email, nome, criado_em, senha_hash FROM usuarios WHERE email = $1', [email]);

        if (resultado.rows.length === 0) {
            return res.status(401).json({ mensagem: 'Credenciais inválidas' });
        }

        const usuario = resultado.rows[0];
        
        // Agora o usuario.senha_hash existe e a comparação vai funcionar!
        const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);

        if (!senhaValida) {
            return res.status(401).json({ mensagem: 'Credenciais inválidas' });
        }

        const token = jwt.sign(
            {
                email: usuario.email,
                nome: usuario.nome,
                criado_em: usuario.criado_em
            },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        return res.json({
            token,
            nome: usuario.nome,
            email: usuario.email,
            criado_em: usuario.criado_em
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Erro interno do servidor');
    }
});

app.put('/usuario/nome', verificarToken, async (req, res) => {
    const { novoNome } = req.body;
    const email = req.usuario.email;

    if (!novoNome || novoNome.trim() === '') {
        return res.status(400).json({ mensagem: 'Nome não pode estar vazio' });
    }

    try {
        await pool.query(
            'UPDATE usuarios SET nome = $1 WHERE email = $2',
            [novoNome, email]
        );

        return res.json({ mensagem: 'Nome atualizado com sucesso!', nome: novoNome });
    } catch (err) {
        console.error(err);
        res.status(500).json({ mensagem: 'Erro ao atualizar nome' });
    }
});

// Endpoint para atualizar senha do usuário
app.put('/usuario/senha', verificarToken, async (req, res) => {
    const { senhaAtual, novaSenha } = req.body;
    const email = req.usuario.email;

    if (!senhaAtual || !novaSenha) {
        return res.status(400).json({ mensagem: 'Senha atual e nova senha são obrigatórias' });
    }

    if (novaSenha.length < 6) {
        return res.status(400).json({ mensagem: 'A nova senha deve ter no mínimo 6 caracteres' });
    }

    try {
        const resultado = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        
        if (resultado.rows.length === 0) {
            return res.status(401).json({ mensagem: 'Usuário não encontrado' });
        }

        const usuario = resultado.rows[0];
        const senhaValida = await bcrypt.compare(senhaAtual, usuario.senha_hash);

        if (!senhaValida) {
            return res.status(401).json({ mensagem: 'Senha atual incorreta' });
        }

        const salt = await bcrypt.genSalt(10);
        const novaSenhaHash = await bcrypt.hash(novaSenha, salt);

        await pool.query(
            'UPDATE usuarios SET senha_hash = $1 WHERE email = $2',
            [novaSenhaHash, email]
        );

        return res.json({ mensagem: 'Senha atualizada com sucesso!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ mensagem: 'Erro ao atualizar senha' });
    }
});

// Endpoint para obter dados do usuário
app.get('/usuario', verificarToken, async (req, res) => {
    const email = req.usuario.email;

    try {
        const resultado = await pool.query('SELECT email, nome FROM usuarios WHERE email = $1', [email]);
        
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensagem: 'Usuário não encontrado' });
        }

        return res.json(resultado.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ mensagem: 'Erro ao buscar dados do usuário' });
    }
});

app.listen(3000, () => console.log("Servidor rodando na porta 3000"));