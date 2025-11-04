import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as d from './DAO_API';

export const Login = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const navigate = useNavigate();

    const botonIniciarSesion = async (e) => {
        e.preventDefault();
        
        // Validación básica
        if (!username || !password) {
            const msg =`
                <div class="alert alert-warning alert-dismissible fade show" role="alert">
                <h4>¡ Por favor complete todos los campos !</h4>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            `;
            document.getElementById("mensajes").innerHTML = msg;
            return;
        }

        try {
            const res = await d.login(username, password);
            
            if (res.success) {
                // Guardar datos del usuario
                const userData = res.data.user;
                localStorage.setItem('user_data', JSON.stringify(userData));
                
                // Mensaje de éxito
                const msg =`
                    <div class="alert alert-success alert-dismissible fade show" role="alert">
                    <h4>¡ Bienvenido ${userData.username} (${res.data.user.rol}) !</h4>
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                `;
                document.getElementById("mensajes").innerHTML = msg;
                
                // Redirigir según el rol
                setTimeout(() => {
                    if (userData.rol === 'ADMIN') {
                        navigate('/dashboard');
                    } else if (userData.rol === 'DOCTOR') {
                        navigate('/dashboard-doctor');
                    } else if (userData.rol === 'TENS') {
                        navigate('/dashboard-tens');
                    } else {
                        navigate('/listado');
                    }
                }, 500);
            } else {
                const msg =`
                    <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <h4>¡ Error al iniciar sesión: ${ res.error } !</h4>
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                `;
                document.getElementById("mensajes").innerHTML = msg;
                
                // Limpiar campos en caso de error
                setPassword("");
                document.getElementById("txtPassword").focus();
            }
        } catch (err) {
            const msg =`
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                <h4>¡ Error de conexión: ${ err.message } !</h4>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            `;
            document.getElementById("mensajes").innerHTML = msg;
        }
    }

    return (
        <div className="container mt-5 pt-5 pb-5" style={{ maxWidth: '500px' }}>
            <div className="card shadow-lg">
                <div className="card-body p-5">
                    <div id="mensajes" className="pt-2 pb-2"></div>
                    
                    <div className="text-center mb-4">
                        <h1 className="text-primary">
                            <i className="bi bi-hospital"></i> Anamnesis PRO+
                        </h1>
                        <p className="text-muted">Sistema de Gestión Médica</p>
                    </div>
                    
                    <form id="miFormulario" method="POST" onSubmit={botonIniciarSesion}>
                        <div className="mb-3">
                            <label htmlFor="txtUsername" className="form-label">
                                <i className="bi bi-person-fill"></i> Usuario
                            </label>
                            <input 
                                type="text" 
                                id="txtUsername"
                                onChange={(e) => setUsername(e.target.value)} 
                                className="form-control form-control-lg" 
                                placeholder="Ingrese su usuario" 
                                required
                                autoFocus
                            />
                        </div>
                        
                        <div className="mb-3">
                            <label htmlFor="txtPassword" className="form-label">
                                <i className="bi bi-lock-fill"></i> Contraseña
                            </label>
                            <div className="input-group">
                                <input 
                                    type={mostrarPassword ? "text" : "password"} 
                                    id="txtPassword"
                                    onChange={(e) => setPassword(e.target.value)} 
                                    className="form-control form-control-lg" 
                                    placeholder="Ingrese su contraseña" 
                                    required
                                />
                                <button 
                                    type="button" 
                                    className="btn btn-outline-secondary" 
                                    onClick={() => setMostrarPassword(!mostrarPassword)}
                                >
                                    <i className={mostrarPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                                </button>
                            </div>
                        </div>
                        
                        <button 
                            type="submit" 
                            className="btn btn-primary btn-lg w-100 mb-3"
                        >
                            <i className="bi bi-box-arrow-in-right"></i> Iniciar Sesión
                        </button>
                    </form>
                    
                    <div className="text-center mt-3">
                        <small className="text-muted">
                            Sistema de Gestión Médica - Región de O'Higgins
                        </small>
                    </div>
                </div>
            </div>
        </div>
    )
}

