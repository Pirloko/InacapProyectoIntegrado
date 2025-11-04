// ========== CONFIGURACIÓN BASE ==========
const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Función auxiliar para obtener el token de autenticación
const getAuthToken = () => {
    return localStorage.getItem('access_token');
};

// Función auxiliar para hacer peticiones autenticadas
const fetchWithAuth = async (url, options = {}) => {
    const token = getAuthToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(url, {
        ...options,
        headers,
    });
    
    // Si el token expiró, intentar refrescarlo
    if (response.status === 401 && token) {
        const refreshed = await refreshToken();
        if (refreshed) {
            const newToken = getAuthToken();
            headers['Authorization'] = `Bearer ${newToken}`;
            return fetch(url, { ...options, headers });
        } else {
            // Si no se puede refrescar, cerrar sesión
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user_data');
            window.location.href = '/login';
        }
    }
    
    return response;
};

// ========== AUTENTICACIÓN ==========

export const login = async (username, password) => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });
        
        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            localStorage.setItem('user_data', JSON.stringify(data.user));
            return { success: true, data };
        } else {
            const errorData = await response.json().catch(() => ({}));
            return { 
                success: false, 
                error: errorData.detail || 'Credenciales inválidas' 
            };
        }
    } catch (error) {
        return { 
            success: false, 
            error: "Error de conexión. Verifique su conexión a internet." 
        };
    }
};

export const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_data');
};

export const refreshToken = async () => {
    try {
        const refresh = localStorage.getItem('refresh_token');
        if (!refresh) return false;
        
        const response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh }),
        });
        
        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('access_token', data.access);
            return true;
        }
        return false;
    } catch (error) {
        return false;
    }
};

// ========== FICHAS MÉDICAS ==========

export const obtenerFichasMedicas = async (filtros = {}) => {
    try {
        let url = `${API_BASE_URL}/fichas/`;
        const params = new URLSearchParams();
        
        if (filtros.rut) params.append('rut', filtros.rut);
        if (filtros.nombre) params.append('nombre', filtros.nombre);
        if (filtros.prioridad) params.append('prioridad', filtros.prioridad);
        
        if (params.toString()) {
            url += '?' + params.toString();
        }
        
        const response = await fetchWithAuth(url);
        
        if (!response.ok) {
            throw new Error(`Error del servidor: ${response.status} - ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error al obtener fichas médicas:', error);
        throw new Error("Error de conexión. Verifique su conexión a internet.");
    }
};

export const obtenerFichaMedica = async (idFicha) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/fichas/${idFicha}/`);
        
        if (!response.ok) {
            throw new Error(`Error del servidor: ${response.status} - ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error al obtener ficha médica:', error);
        throw new Error("Error de conexión. Verifique su conexión a internet.");
    }
};

export const crearFichaMedica = async (fichaData, signosVitalesData = null) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/fichas/`, {
            method: 'POST',
            body: JSON.stringify(fichaData),
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Si hay signos vitales, crearlos
            if (signosVitalesData && data.id_ficha) {
                try {
                    const signosRes = await crearSignosVitales(data.id_ficha, signosVitalesData);
                    if (!signosRes.success) {
                        // Si falla crear signos vitales, igual retornar éxito de la ficha
                        console.warn('Ficha creada pero signos vitales fallaron:', signosRes.error);
                    }
                    // Recargar la ficha con los signos vitales
                    const fichaCompleta = await obtenerFichaMedica(data.id_ficha);
                    return { success: true, data: fichaCompleta };
                } catch (signosError) {
                    // Si hay error con signos vitales, igual retornar éxito de la ficha
                    console.warn('Error al crear signos vitales:', signosError);
                    return { success: true, data };
                }
            }
            return { success: true, data };
        } else {
            // Extraer mensaje de error del backend
            let errorMessage = `Error del servidor: ${response.status} - ${response.statusText}`;
            if (data.error) {
                errorMessage = data.error;
            } else if (data.detail) {
                errorMessage = data.detail;
            } else if (typeof data === 'string') {
                errorMessage = data;
            } else if (data && Object.keys(data).length > 0) {
                // Mostrar el primer error de validación
                const firstError = Object.values(data)[0];
                if (Array.isArray(firstError)) {
                    errorMessage = firstError[0];
                } else if (typeof firstError === 'string') {
                    errorMessage = firstError;
                }
            }
            
            return { 
                success: false, 
                error: errorMessage,
                details: data
            };
        }
    } catch (error) {
        console.error('Error al crear ficha médica:', error);
        return { 
            success: false, 
            error: error.message || "Error de conexión. Verifique su conexión a internet." 
        };
    }
};

export const actualizarFichaMedica = async (idFicha, fichaData) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/fichas/${idFicha}/`, {
            method: 'PUT',
            body: JSON.stringify(fichaData),
        });
        
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { 
                success: false, 
                error: `Error del servidor: ${response.status} - ${response.statusText}`,
                details: data
            };
        }
    } catch (error) {
        return { 
            success: false, 
            error: "Error de conexión. Verifique su conexión a internet." 
        };
    }
};

export const eliminarFichaMedica = async (idFicha) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/fichas/${idFicha}/`, {
            method: 'DELETE',
        });
        
        if (response.ok) {
            const msg =`
                <div class="alert alert-success alert-dismissible fade show" role="alert">
                <h4>¡ Ficha Médica (${ idFicha }) Eliminada Correctamente !</h4>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            `;
            return msg;
        } else {
            const errorData = await response.json().catch(() => ({}));
            const msg =`
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                <h4>¡ Error al Eliminar Ficha: (${ response.status }) : ${ errorData.error || response.statusText } !</h4>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            `;
            return msg;
        }
    } catch (error) {
        const msg =`
            <div class="alert alert-danger alert-dismissible fade show" role="alert">
            <h4>¡ Error de Conexión al Eliminar Ficha. Verifique su conexión a internet !</h4>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
        return msg;
    }
};

// ========== SIGNOS VITALES ==========

export const crearSignosVitales = async (idFicha, signosData) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/fichas/${idFicha}/signos-vitales/`, {
            method: 'POST',
            body: JSON.stringify(signosData),
        });
        
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, data };
        } else {
            return { 
                success: false, 
                error: `Error del servidor: ${response.status} - ${response.statusText}`,
                details: data
            };
        }
    } catch (error) {
        return { 
            success: false, 
            error: "Error de conexión. Verifique su conexión a internet." 
        };
    }
};

// ========== DASHBOARD ==========

export const obtenerEstadisticasDashboard = async (dias = 30) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/dashboard/?dias=${dias}`);
        
        if (!response.ok) {
            throw new Error(`Error del servidor: ${response.status} - ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        throw new Error("Error de conexión. Verifique su conexión a internet.");
    }
};

export const obtenerReporteFichas = async (filtros = {}) => {
    try {
        let url = `${API_BASE_URL}/reportes/fichas/`;
        const params = new URLSearchParams();
        
        if (filtros.fecha_desde) params.append('fecha_desde', filtros.fecha_desde);
        if (filtros.fecha_hasta) params.append('fecha_hasta', filtros.fecha_hasta);
        if (filtros.prioridad) params.append('prioridad', filtros.prioridad);
        if (filtros.rol_creador) params.append('rol_creador', filtros.rol_creador);
        
        if (params.toString()) {
            url += '?' + params.toString();
        }
        
        const response = await fetchWithAuth(url);
        
        if (!response.ok) {
            throw new Error(`Error del servidor: ${response.status} - ${response.statusText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error al obtener reporte:', error);
        throw new Error("Error de conexión. Verifique su conexión a internet.");
    }
};

// ========== FUNCIONES COMPATIBLES CON EL CÓDIGO ACTUAL (para migración gradual) ==========

// Mantener estas funciones para compatibilidad durante la transición
export const obtenerMedicinas = obtenerFichasMedicas;
export const eliminarMedicina = eliminarFichaMedica;
export const registrarMedicina = crearFichaMedica;
