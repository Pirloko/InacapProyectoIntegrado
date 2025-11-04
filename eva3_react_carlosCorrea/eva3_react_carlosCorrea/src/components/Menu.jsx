import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import * as d from './DAO_API';

export const Menu = () => {
  const navigate = useNavigate();
  
  // Obtener datos del usuario del localStorage
  const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
  const rolNombre = {
    'ADMIN': 'Administrador',
    'DOCTOR': 'Doctor',
    'TENS': 'TENS',
    'PARAMEDICO': 'Paramédico'
  };

  const handleLogout = () => {
    if (window.confirm("¿Está seguro(a) de cerrar sesión?")) {
      d.logout();
      navigate('/login');
    }
  };

  return (
    <div>
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
            <div className="container-fluid">
                <NavLink className="navbar-brand" to="/">
                    <h2>
                        <i className="bi bi-hospital"></i> Anamnesis PRO+
                    </h2>
                </NavLink>

                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavAltMarkup" aria-controls="navbarNavAltMarkup" aria-expanded="false" aria-label="Toggle navigation">
                <span className="navbar-toggler-icon"></span>
                </button>
                
                <div className="collapse navbar-collapse" id="navbarNavAltMarkup">
                    <div className="navbar-nav ms-auto">
                        <NavLink className="nav-link" to="/formulario">
                            <strong>
                                <i className="bi bi-file-earmark-plus"></i> Nueva Ficha
                            </strong>
                        </NavLink>
                        <NavLink className="nav-link" to="/listado">
                            <strong>
                                <i className="bi bi-list-ul"></i> Listado
                            </strong>
                        </NavLink>
                        
                        {/* Mostrar Dashboard solo para Admin */}
                        {userData.rol === 'ADMIN' && (
                            <NavLink className="nav-link" to="/dashboard">
                                <strong>
                                    <i className="bi bi-speedometer2"></i> Dashboard Admin
                                </strong>
                            </NavLink>
                        )}
                        
                        {/* Mostrar Dashboard Doctor solo para Doctor */}
                        {userData.rol === 'DOCTOR' && (
                            <NavLink className="nav-link" to="/dashboard-doctor">
                                <strong>
                                    <i className="bi bi-hospital"></i> Dashboard Médico
                                </strong>
                            </NavLink>
                        )}
                        
                        {/* Mostrar Dashboard TENS solo para TENS */}
                        {userData.rol === 'TENS' && (
                            <NavLink className="nav-link" to="/dashboard-tens">
                                <strong>
                                    <i className="bi bi-clipboard-heart"></i> Dashboard TENS
                                </strong>
                            </NavLink>
                        )}
                        
                        {/* Mostrar Auditoría solo para Admin */}
                        {userData.rol === 'ADMIN' && (
                            <NavLink className="nav-link" to="/auditoria">
                                <strong>
                                    <i className="bi bi-shield-check"></i> Auditoría
                                </strong>
                            </NavLink>
                        )}
                        
                        {/* Información del usuario */}
                        <div className="nav-item dropdown">
                            <a className="nav-link dropdown-toggle text-light" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                <i className="bi bi-person-circle"></i> {userData.username || 'Usuario'}
                            </a>
                            <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                                <li>
                                    <span className="dropdown-item-text">
                                        <small><strong>Rol:</strong> {rolNombre[userData.rol] || userData.rol}</small>
                                    </span>
                                </li>
                                {userData.rut && (
                                    <li>
                                        <span className="dropdown-item-text">
                                            <small><strong>RUT:</strong> {userData.rut}</small>
                                        </span>
                                    </li>
                                )}
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <button className="dropdown-item" onClick={handleLogout}>
                                        <i className="bi bi-box-arrow-right"></i> Cerrar Sesión
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    </div>
  )
}
