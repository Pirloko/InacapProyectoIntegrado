import { useState, useEffect } from 'react'
import './App.css'
import { FormRegistrar } from './components/FormRegistrar';
import { ListarMedicinas} from './components/ListarMedicina';
import { Menu } from './components/Menu';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { DashboardDoctor } from './components/DashboardDoctor';
import { DashboardTens } from './components/DashboardTens';
import { DashboardParamedico } from './components/DashboardParamedico';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Componente para proteger rutas
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access_token');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Componente para redirigir si ya está autenticado
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('access_token');
  
    if (token) {
      const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
      if (userData.rol === 'ADMIN') {
        return <Navigate to="/dashboard" replace />;
      } else if (userData.rol === 'DOCTOR') {
        return <Navigate to="/dashboard-doctor" replace />;
      } else if (userData.rol === 'TENS') {
        return <Navigate to="/dashboard-tens" replace />;
      } else if (userData.rol === 'PARAMEDICO') {
        return <Navigate to="/dashboard-paramedico" replace />;
      }
      return <Navigate to="/listado" replace />;
    }
  
  return children;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Verificar si hay token al cargar la app
    const checkAuth = () => {
      const token = localStorage.getItem('access_token');
      setIsAuthenticated(!!token);
    };
    
    checkAuth();
    
    // Escuchar cambios en localStorage (para cuando se hace login/logout)
    window.addEventListener('storage', checkAuth);
    
    // Verificar cada segundo si hay cambios (por si el login se hace en la misma ventana)
    const interval = setInterval(checkAuth, 1000);
    
    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, []);

  return (
    <>
      <BrowserRouter>
        {/* Solo mostrar el menú si está autenticado */}
        {isAuthenticated && <Menu/>}
        
        <Routes>
          {/* Rutas públicas */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          
          {/* Rutas protegidas - Mantener compatibilidad con rutas antiguas */}
          <Route 
            path="/formulario" 
            element={
              <ProtectedRoute>
                <FormRegistrar/>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/listado" 
            element={
              <ProtectedRoute>
                <ListarMedicinas/>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard/>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard-doctor" 
            element={
              <ProtectedRoute>
                <DashboardDoctor/>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard-tens" 
            element={
              <ProtectedRoute>
                <DashboardTens/>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard-paramedico" 
            element={
              <ProtectedRoute>
                <DashboardParamedico/>
              </ProtectedRoute>
            } 
          />
          
          {/* Redirigir raíz a login si no está autenticado, o a dashboard/listado si lo está */}
          <Route 
            path="/" 
            element={
              isAuthenticated ? (
                <Navigate to="/listado" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          
          {/* Redirección por defecto */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
