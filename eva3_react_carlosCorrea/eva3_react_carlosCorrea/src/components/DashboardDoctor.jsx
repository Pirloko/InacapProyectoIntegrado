import React, { useEffect, useState } from 'react';
import * as d from './DAO_API';

export const DashboardDoctor = () => {
  const [fichas, setFichas] = useState([]);
  const [fichaSeleccionada, setFichaSeleccionada] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    rut: '',
    nombre: '',
    prioridad: ''
  });
  
  // Datos para editar
  const [diagnostico, setDiagnostico] = useState('');
  const [tratamientos, setTratamientos] = useState('');
  const [insumosRequeridos, setInsumosRequeridos] = useState('');

  useEffect(() => {
    cargarFichas();
  }, []);

  const cargarFichas = async (filtrosAplicados = null) => {
    try {
      setLoading(true);
      const filtrosParaUsar = filtrosAplicados || filtros;
      const data = await d.obtenerFichasMedicas(filtrosParaUsar);
      setFichas(data);
    } catch (error) {
      const msg =`
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
        <h4>¡ Error al cargar fichas: ${ error.message } !</h4>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
      document.getElementById("mensajes").innerHTML = msg;
    } finally {
      setLoading(false);
    }
  };

  const aplicarFiltros = () => {
    cargarFichas(filtros);
  };

  const limpiarFiltros = () => {
    const filtrosVacios = { rut: '', nombre: '', prioridad: '' };
    setFiltros(filtrosVacios);
    cargarFichas(filtrosVacios);
  };

  const abrirModalEditar = async (ficha) => {
    try {
      // Obtener datos completos de la ficha
      const fichaCompleta = await d.obtenerFichaMedica(ficha.id_ficha);
      setFichaSeleccionada(fichaCompleta);
      setDiagnostico(fichaCompleta.diagnostico || '');
      setTratamientos(fichaCompleta.tratamientos || '');
      setInsumosRequeridos(fichaCompleta.insumos_requeridos || '');
      
      // Abrir modal
      const modal = new bootstrap.Modal(document.getElementById('modalEditarFicha'));
      modal.show();
    } catch (error) {
      const msg =`
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
        <h4>¡ Error al cargar ficha: ${ error.message } !</h4>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
      document.getElementById("mensajes").innerHTML = msg;
    }
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    
    if (!fichaSeleccionada) return;
    
    try {
      const datosActualizados = {
        diagnostico: diagnostico.trim(),
        tratamientos: tratamientos.trim(),
        insumos_requeridos: insumosRequeridos.trim()
      };
      
      const res = await d.actualizarFichaMedica(fichaSeleccionada.id_ficha, datosActualizados);
      
      if (res.success) {
        const msg =`
          <div class="alert alert-success alert-dismissible fade show" role="alert">
          <h4>¡ Ficha N° ${fichaSeleccionada.id_ficha} actualizada correctamente !</h4>
          <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
          </div>
        `;
        document.getElementById("mensajes").innerHTML = msg;
        
        // Cerrar modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('modalEditarFicha'));
        modal.hide();
        
        // Recargar fichas
        cargarFichas();
      } else {
        const msg =`
          <div class="alert alert-danger alert-dismissible fade show" role="alert">
          <h4>¡ Error al actualizar: ${ res.error } !</h4>
          <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
          </div>
        `;
        document.getElementById("mensajes").innerHTML = msg;
      }
    } catch (error) {
      const msg =`
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
        <h4>¡ Error: ${ error.message } !</h4>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
      document.getElementById("mensajes").innerHTML = msg;
    }
  };

  const getPrioridadBadge = (prioridad) => {
    const badges = {
      'BAJA': 'badge bg-secondary',
      'MEDIA': 'badge bg-info',
      'ALTA': 'badge bg-warning',
      'CRITICA': 'badge bg-danger'
    };
    return badges[prioridad] || 'badge bg-secondary';
  };

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return '-';
    const fecha = new Date(fechaStr);
    return fecha.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calcular estadísticas
  const totalFichas = fichas.length;
  const fichasActivas = fichas.filter(f => f.activa);
  const fichasPrioridadAlta = fichasActivas.filter(f => f.prioridad === 'ALTA' || f.prioridad === 'CRITICA');
  const fichasCriticas = fichasActivas.filter(f => f.prioridad === 'CRITICA');
  
  // Ordenar fichas por prioridad
  const ordenPrioridad = { 'CRITICA': 4, 'ALTA': 3, 'MEDIA': 2, 'BAJA': 1 };
  const fichasOrdenadas = [...fichas].sort((a, b) => {
    return (ordenPrioridad[b.prioridad] || 0) - (ordenPrioridad[a.prioridad] || 0);
  });
  
  // Fichas recientes (últimas 5)
  const fichasRecientes = [...fichas].sort((a, b) => 
    new Date(b.fecha_creacion) - new Date(a.fecha_creacion)
  ).slice(0, 5);

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3">Cargando fichas médicas...</p>
      </div>
    );
  }

  return (
    <div className="container mt-3 pb-3" style={{ backgroundColor: "lightgray" }}>
      <div id="mensajes" className="pt-2 pb-2"></div>

      <h1 className="text-center mb-4">
        <i className="bi bi-hospital"></i> Dashboard Médico
      </h1>

      {/* Tarjetas de Resumen */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-file-earmark-medical"></i> Total Fichas
              </h5>
              <h2 className="mb-0">{totalFichas}</h2>
              <small>Fichas activas: {fichasActivas.length}</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-warning text-dark">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-exclamation-triangle"></i> Prioridad Alta
              </h5>
              <h2 className="mb-0">{fichasPrioridadAlta.length}</h2>
              <small>Requieren atención urgente</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-danger text-white">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-exclamation-octagon"></i> Críticas
              </h5>
              <h2 className="mb-0">{fichasCriticas.length}</h2>
              <small>Atención inmediata</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-clock-history"></i> Recientes
              </h5>
              <h2 className="mb-0">{fichasRecientes.length}</h2>
              <small>Últimas fichas</small>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros de Búsqueda */}
      <div className="card mb-4">
        <div className="card-header bg-primary text-white">
          <h5 className="mb-0"><i className="bi bi-funnel"></i> Buscar y Filtrar Fichas</h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">RUT Paciente</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Buscar por RUT"
                value={filtros.rut}
                onChange={(e) => setFiltros({...filtros, rut: e.target.value})}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Nombre Paciente</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Buscar por nombre"
                value={filtros.nombre}
                onChange={(e) => setFiltros({...filtros, nombre: e.target.value})}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Prioridad</label>
              <select 
                className="form-select"
                value={filtros.prioridad}
                onChange={(e) => setFiltros({...filtros, prioridad: e.target.value})}
              >
                <option value="">Todas</option>
                <option value="CRITICA">Crítica</option>
                <option value="ALTA">Alta</option>
                <option value="MEDIA">Media</option>
                <option value="BAJA">Baja</option>
              </select>
            </div>
            <div className="col-12">
              <button className="btn btn-primary me-2" onClick={aplicarFiltros}>
                <i className="bi bi-search"></i> Buscar
              </button>
              <button className="btn btn-secondary" onClick={limpiarFiltros}>
                <i className="bi bi-x-circle"></i> Limpiar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de Fichas Ordenadas por Prioridad */}
      <div className="card mb-4">
        <div className="card-header bg-info text-white">
          <h5 className="mb-0"><i className="bi bi-sort-down"></i> Fichas Ordenadas por Prioridad</h5>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-dark">
                <tr className="text-center">
                  <th>ID</th>
                  <th>Prioridad</th>
                  <th>RUT</th>
                  <th>Nombre Paciente</th>
                  <th>Edad</th>
                  <th>Creada</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {fichasOrdenadas.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      <i className="bi bi-inbox"></i> No hay fichas médicas
                    </td>
                  </tr>
                ) : (
                  fichasOrdenadas.map((ficha) => (
                    <tr key={ficha.id_ficha}>
                      <td className="text-center"><strong>{ficha.id_ficha}</strong></td>
                      <td className="text-center">
                        <span className={getPrioridadBadge(ficha.prioridad)}>
                          {ficha.prioridad}
                        </span>
                      </td>
                      <td>{ficha.rut_paciente}</td>
                      <td><strong>{ficha.nombre_paciente}</strong></td>
                      <td className="text-center">{ficha.edad} años</td>
                      <td className="text-center">
                        <small>{formatearFecha(ficha.fecha_creacion)}</small>
                      </td>
                      <td className="text-center">
                        {ficha.diagnostico ? (
                          <span className="badge bg-success">
                            <i className="bi bi-check-circle"></i> Atendida
                          </span>
                        ) : (
                          <span className="badge bg-warning">
                            <i className="bi bi-clock"></i> Pendiente
                          </span>
                        )}
                      </td>
                      <td className="text-center">
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={() => abrirModalEditar(ficha)}
                          title="Editar Diagnóstico"
                        >
                          <i className="bi bi-pencil-square"></i> Atender
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Fichas Recientes */}
      <div className="card">
        <div className="card-header bg-success text-white">
          <h5 className="mb-0"><i className="bi bi-clock-history"></i> Fichas Recientes</h5>
        </div>
        <div className="card-body">
          {fichasRecientes.length === 0 ? (
            <p className="text-muted text-center mb-0">No hay fichas recientes</p>
          ) : (
            <div className="list-group">
              {fichasRecientes.map((ficha) => (
                <div key={ficha.id_ficha} className="list-group-item">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <h6 className="mb-1">
                        <span className="badge bg-dark me-2">#{ficha.id_ficha}</span>
                        {ficha.nombre_paciente}
                      </h6>
                      <p className="mb-1">
                        <small>
                          <strong>RUT:</strong> {ficha.rut_paciente} | 
                          <strong> Creada:</strong> {formatearFecha(ficha.fecha_creacion)} | 
                          <strong> Por:</strong> {ficha.usuario_creador_nombre}
                        </small>
                      </p>
                      {ficha.observaciones && (
                        <p className="mb-0"><small className="text-muted">{ficha.observaciones.substring(0, 100)}...</small></p>
                      )}
                    </div>
                    <div className="ms-3">
                      <span className={getPrioridadBadge(ficha.prioridad)}>
                        {ficha.prioridad}
                      </span>
                      <button 
                        className="btn btn-sm btn-outline-primary ms-2"
                        onClick={() => abrirModalEditar(ficha)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal para Editar Ficha */}
      <div className="modal fade" id="modalEditarFicha" tabIndex="-1" aria-labelledby="modalEditarFichaLabel" aria-hidden="true">
        <div className="modal-dialog modal-xl">
          <div className="modal-content">
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title" id="modalEditarFichaLabel">
                <i className="bi bi-clipboard-pulse"></i> Atender Ficha Médica #{fichaSeleccionada?.id_ficha}
              </h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form onSubmit={guardarCambios}>
              <div className="modal-body">
                {fichaSeleccionada && (
                  <>
                    {/* Información del Paciente */}
                    <div className="card mb-3">
                      <div className="card-header bg-light">
                        <h6 className="mb-0"><i className="bi bi-person"></i> Información del Paciente</h6>
                      </div>
                      <div className="card-body">
                        <div className="row">
                          <div className="col-md-6">
                            <p><strong>Nombre:</strong> {fichaSeleccionada.nombre_paciente}</p>
                            <p><strong>RUT:</strong> {fichaSeleccionada.rut_paciente}</p>
                            <p><strong>Edad:</strong> {fichaSeleccionada.edad} años</p>
                          </div>
                          <div className="col-md-6">
                            <p><strong>Sexo:</strong> {fichaSeleccionada.sexo === 'M' ? 'Masculino' : fichaSeleccionada.sexo === 'F' ? 'Femenino' : 'Otro'}</p>
                            <p><strong>Prioridad:</strong> <span className={getPrioridadBadge(fichaSeleccionada.prioridad)}>{fichaSeleccionada.prioridad}</span></p>
                            <p><strong>Creada por:</strong> {fichaSeleccionada.usuario_creador_nombre}</p>
                          </div>
                        </div>
                        
                        {/* Signos Vitales */}
                        {fichaSeleccionada.signos_vitales && fichaSeleccionada.signos_vitales.length > 0 && (
                          <div className="mt-3">
                            <h6><i className="bi bi-heart-pulse"></i> Signos Vitales</h6>
                            {fichaSeleccionada.signos_vitales.map((signos, index) => (
                              <div key={index} className="row g-2">
                                <div className="col-md-3">
                                  <small><strong>Presión:</strong> {signos.presion_arterial_sistolica}/{signos.presion_arterial_diastolica} mmHg</small>
                                </div>
                                <div className="col-md-3">
                                  <small><strong>FC:</strong> {signos.frecuencia_cardiaca} lpm</small>
                                </div>
                                <div className="col-md-3">
                                  <small><strong>FR:</strong> {signos.frecuencia_respiratoria} rpm</small>
                                </div>
                                <div className="col-md-3">
                                  <small><strong>Temp:</strong> {signos.temperatura} °C</small>
                                </div>
                                <div className="col-md-3">
                                  <small><strong>Sat O₂:</strong> {signos.saturacion_oxigeno}%</small>
                                </div>
                                <div className="col-md-3">
                                  <small><strong>Glucosa:</strong> {signos.glucosa} mg/dL</small>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {fichaSeleccionada.observaciones && (
                          <div className="mt-3">
                            <h6><i className="bi bi-chat-left-text"></i> Observaciones Iniciales</h6>
                            <p className="text-muted">{fichaSeleccionada.observaciones}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Formulario de Atención */}
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label">
                          <i className="bi bi-clipboard-check"></i> <strong>Diagnóstico Médico</strong> <span className="text-danger">*</span>
                        </label>
                        <textarea 
                          className="form-control" 
                          rows="4"
                          value={diagnostico}
                          onChange={(e) => setDiagnostico(e.target.value)}
                          placeholder="Ingrese el diagnóstico del paciente..."
                          required
                        ></textarea>
                      </div>
                      
                      <div className="col-12">
                        <label className="form-label">
                          <i className="bi bi-prescription2"></i> <strong>Tratamientos Indicados</strong> <span className="text-danger">*</span>
                        </label>
                        <textarea 
                          className="form-control" 
                          rows="4"
                          value={tratamientos}
                          onChange={(e) => setTratamientos(e.target.value)}
                          placeholder="Indique los tratamientos a seguir (medicamentos, procedimientos, etc.)..."
                          required
                        ></textarea>
                      </div>
                      
                      <div className="col-12">
                        <label className="form-label">
                          <i className="bi bi-box-seam"></i> <strong>Insumos a Preparar</strong>
                        </label>
                        <textarea 
                          className="form-control" 
                          rows="3"
                          value={insumosRequeridos}
                          onChange={(e) => setInsumosRequeridos(e.target.value)}
                          placeholder="Liste los insumos médicos que deben prepararse antes de la llegada de la ambulancia..."
                        ></textarea>
                        <small className="text-muted">
                          Ejemplo: Suero fisiológico, medicamentos, equipo de oxígeno, etc.
                        </small>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
                  <i className="bi bi-x-circle"></i> Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="bi bi-save"></i> Guardar Atención Médica
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

