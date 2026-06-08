import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const resposta = await axios.post('http://localhost:3000/login', {
        email,
        senha
      });

      const token = resposta.data.token;

      if (token) {
        localStorage.setItem('nome', resposta.data.nome);
        localStorage.setItem('token', token);
        localStorage.setItem('email', email);

        localStorage.setItem('criado_em', resposta.data.criado_em);

        setErro('');
        navigate('/dashboard');
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setErro(err.response.data.mensagem || 'Credenciais inválidas');
      } else {
        setErro('Erro ao conectar com o servidor');
      }
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2> Tela de Login</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', maxWidth: '300px', gap: '10px' }}>
        <div>
          <label>E-mail:</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label>Senha:</label>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        </div>
        {erro && <p style={{ color: 'red' }}>{erro}</p>}
        <button type="submit">Entrar</button>
      </form>
      <button onClick={() => navigate('/cadastro')}>Cadastrar-se</button>
    </div>
  );
}

export default Login;