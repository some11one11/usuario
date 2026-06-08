import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // Importando o axios


export default function Cadastro() {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const navigate = useNavigate();
      const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post('http://localhost:3000/cadastro', {
        nome,
        email,
        senha
      });

      setErro('');
      navigate('/login'); 
    } catch (err) {
      if (err.response && err.response.data) {
        setErro(err.response.data.mensagem || 'Erro ao cadastrar usuário');
      } else {
        setErro('Erro ao conectar com o servidor');
      }
    }
  };

    return (
        <div>
            <h1>Cadastro</h1>
            <p>Faça seu cadastro para acessar o sistema.</p>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Nome:</label>
                    <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} required />
                </div>
                <div>
                    <label>Email:</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div>
                    <label>Senha:</label>
                    <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
                </div>
                {erro && <p style={{ color: 'red' }}>{erro}</p>}
                <button type="submit">Cadastrar</button>
            
            </form>
                <button onClick={() => navigate('/login')}>Voltar para Login</button>
             
        </div>
    );
}