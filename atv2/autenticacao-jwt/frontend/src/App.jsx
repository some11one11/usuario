import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import ProtectedRoute from './ProtectedRoute';
import Cadastro from './cadastro';
import Configuracoes from './configuracoes';
import { useNavigate } from 'react-router-dom';
// tela pra mostra a info do usuario logado
function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const email = localStorage.getItem('email');
  const nome = localStorage.getItem('nome');
  const criado_em = localStorage.getItem('criado_em');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('nome');
    localStorage.removeItem('criado_em');
    window.location.reload();
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Bem-vindo ao Dashboard!</h2>
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
        <p><strong>Usuário logado:</strong> {nome} ({email})</p>
        <p>
          <strong>Criado em:</strong>{" "}
          {criado_em
            ? new Date(criado_em).toLocaleString('pt-BR')
            : 'Data não encontrada'}
        </p>
        <button onClick={() => navigate('/configuracoes')} style={{ padding: '10px 20px', cursor: 'pointer' }}>Configurações</button>
      </div>
      <button onClick={handleLogout} style={{ padding: '10px 20px', cursor: 'pointer' }}>Sair</button>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/configuracoes" element={
          <ProtectedRoute>
            <Configuracoes />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;