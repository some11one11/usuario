import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Configuracoes() {
  const [nome, setNome] = useState('');
  const [novoNome, setNovoNome] = useState('');
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const token = localStorage.getItem('token');
        const resposta = await axios.get('http://localhost:3000/usuario', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setNome(resposta.data.nome);
        setNovoNome(resposta.data.nome);
      } catch (err) {
        console.error('Erro ao buscar dados do usuário:', err);
        setErro('Erro ao carregar dados do usuário');
      }
    };
    carregarDados();
  }, []);

  const handleAtualizarNome = async (e) => {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!novoNome || novoNome.trim() === '') {
      setErro('Nome não pode estar vazio');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const resposta = await axios.put('http://localhost:3000/usuario/nome', 
        { novoNome },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setNome(novoNome);
      localStorage.setItem('nome', novoNome);
      setMensagem('Nome atualizado com sucesso!');
      setTimeout(() => setMensagem(''), 3000);
    } catch (err) {
      if (err.response && err.response.data) {
        setErro(err.response.data.mensagem || 'Erro ao atualizar nome');
      } else {
        setErro('Erro ao conectar com o servidor');
      }
    }
  };

  const handleAtualizarSenha = async (e) => {
    e.preventDefault();
    setMensagem('');
    setErro('');

    if (!senhaAtual || !novaSenha || !confirmaSenha) {
      setErro('Todos os campos de senha são obrigatórios');
      return;
    }

    if (novaSenha !== confirmaSenha) {
      setErro('A nova senha e confirmação não coincidem');
      return;
    }

    if (novaSenha.length < 6) {
      setErro('A nova senha deve ter no mínimo 6 caracteres');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:3000/usuario/senha', 
        { senhaAtual, novaSenha },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmaSenha('');
      setMensagem('Senha atualizada com sucesso!');
      setTimeout(() => setMensagem(''), 3000);
    } catch (err) {
      if (err.response && err.response.data) {
        setErro(err.response.data.mensagem || 'Erro ao atualizar senha');
      } else {
        setErro('Erro ao conectar com o servidor');
      }
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
      <h2>Configurações</h2>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: '20px', padding: '10px 20px', cursor: 'pointer' }}>← Voltar</button>

      {mensagem && <p style={{ color: 'green', padding: '10px', backgroundColor: '#e8f5e9', borderRadius: '5px' }}>{mensagem}</p>}
      {erro && <p style={{ color: 'red', padding: '10px', backgroundColor: '#ffebee', borderRadius: '5px' }}>{erro}</p>}

      {/* Seção de Atualizar Nome */}
      <div style={{ marginBottom: '30px', padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
        <h3>Atualizar Nome</h3>
        <form onSubmit={handleAtualizarNome}>
          <div style={{ marginBottom: '10px' }}>
            <label><strong>Nome atual:</strong> {nome}</label>
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label>Novo nome:</label>
            <input 
              type="text" 
              value={novoNome} 
              onChange={(e) => setNovoNome(e.target.value)}
              style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }}
              placeholder="Digite o novo nome"
            />
          </div>
          <button type="submit" style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px' }}>Atualizar Nome</button>
        </form>
      </div>

      {/* Seção de Atualizar Senha */}
      <div style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
        <h3>Atualizar Senha</h3>
        <form onSubmit={handleAtualizarSenha}>
          <div style={{ marginBottom: '10px' }}>
            <label>Senha atual:</label>
            <input 
              type="password" 
              value={senhaAtual} 
              onChange={(e) => setSenhaAtual(e.target.value)}
              style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }}
              placeholder="Digite sua senha atual"
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label>Nova senha:</label>
            <input 
              type="password" 
              value={novaSenha} 
              onChange={(e) => setNovaSenha(e.target.value)}
              style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }}
              placeholder="Digite a nova senha"
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <label>Confirmar nova senha:</label>
            <input 
              type="password" 
              value={confirmaSenha} 
              onChange={(e) => setConfirmaSenha(e.target.value)}
              style={{ display: 'block', width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box' }}
              placeholder="Confirme a nova senha"
            />
          </div>
          <button type="submit" style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px' }}>Atualizar Senha</button>
        </form>
      </div>
    </div>
  );
}