import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as d from './DAO_API';

export const DashboardTens = () => {
  const [fichas, setFichas] = useState([]);
  const [fichaSeleccionada, setFichaSeleccionada] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    rut: '',
    nombre: '',
    prioridad: ''
  });
  const navigate = useNavigate();
  
  // Estados para edición - TODOS los campos de la ficha
  const [modoEdicion, setModoEdicion] = useState(false);
  const [rutEdit, setRutEdit] = useState('');
  const [nombreEdit, setNombreEdit] = useState('');
  const [edadEdit, setEdadEdit] = useState('');
  const [sexoEdit, setSexoEdit] = useState('');
  const [direccionEdit, setDireccionEdit] = useState('');
  const [telefonoEdit, setTelefonoEdit] = useState('');
  const [prioridadEdit, setPrioridadEdit] = useState('');
  const [observacionesEdit, setObservacionesEdit] = useState('');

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

  const verDetalle = async (idFicha) => {
    try {
      const ficha = await d.obtenerFichaMedica(idFicha);
      setFichaSeleccionada(ficha);
      setModoEdicion(false);
      
      // Cargar todos los campos para edición
      setRutEdit(ficha.rut_paciente || '');
      setNombreEdit(ficha.nombre_paciente || '');
      setEdadEdit(ficha.edad || '');
      setSexoEdit(ficha.sexo || '');
      setDireccionEdit(ficha.direccion || '');
      setTelefonoEdit(ficha.telefono_paciente || '');
      setPrioridadEdit(ficha.prioridad || 'MEDIA');
      setObservacionesEdit(ficha.observaciones || '');
      
      const modal = new bootstrap.Modal(document.getElementById('modalDetalle'));
      modal.show();
    } catch (error) {
      const msg =`
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
        <h4>¡ Error al cargar detalle: ${ error.message } !</h4>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
      document.getElementById("mensajes").innerHTML = msg;
    }
  };

  const activarEdicion = () => {
    setModoEdicion(true);
  };

  const cancelarEdicion = () => {
    setModoEdicion(false);
    // Restaurar todos los valores originales
    if (fichaSeleccionada) {
      setRutEdit(fichaSeleccionada.rut_paciente || '');
      setNombreEdit(fichaSeleccionada.nombre_paciente || '');
      setEdadEdit(fichaSeleccionada.edad || '');
      setSexoEdit(fichaSeleccionada.sexo || '');
      setDireccionEdit(fichaSeleccionada.direccion || '');
      setTelefonoEdit(fichaSeleccionada.telefono_paciente || '');
      setPrioridadEdit(fichaSeleccionada.prioridad || 'MEDIA');
      setObservacionesEdit(fichaSeleccionada.observaciones || '');
    }
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    
    if (!fichaSeleccionada) return;
    
    // Validar campos obligatorios
    if (!rutEdit || !nombreEdit || !edadEdit || !sexoEdit) {
      alert('Por favor complete todos los campos obligatorios (RUT, Nombre, Edad, Sexo)');
      return;
    }
    
    try {
      const datosActualizados = {
        rut_paciente: rutEdit.trim(),
        nombre_paciente: nombreEdit.trim(),
        edad: parseInt(edadEdit),
        sexo: sexoEdit,
        direccion: direccionEdit.trim() || null,
        telefono_paciente: telefonoEdit.trim() || null,
        prioridad: prioridadEdit,
        observaciones: observacionesEdit.trim() || null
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
        const modal = bootstrap.Modal.getInstance(document.getElementById('modalDetalle'));
        modal.hide();
        setModoEdicion(false);
        
        // Recargar fichas
        cargarFichas();
      } else {
        alert('Error al actualizar: ' + res.error);
      }
    } catch (error) {
      alert('Error: ' + error.message);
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
  const fichasParamedicos = fichas.filter(f => 
    f.usuario_creador_nombre && f.usuario_creador_nombre.toLowerCase().includes('paramedico')
  );
  const fichasPendientes = fichas.filter(f => !f.diagnostico);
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
        <i className="bi bi-clipboard-heart"></i> Dashboard TENS
      </h1>

      {/* Tarjetas de Resumen */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card bg-primary text-white">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-file-earmark-medical"></i> Total Fichas
              </h5>
              <h2 className="mb-0">{totalFichas}</h2>
              <small>Fichas registradas</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="card bg-info text-white">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-person-check"></i> De Paramédicos
              </h5>
              <h2 className="mb-0">{fichasParamedicos.length}</h2>
              <small>Fichas para revisar</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-4">
          <div className="card bg-warning text-dark">
            <div className="card-body text-center">
              <h5 className="card-title">
                <i className="bi bi-hourglass-split"></i> Pendientes
              </h5>
              <h2 className="mb-0">{fichasPendientes.length}</h2>
              <small>Sin diagnóstico</small>
            </div>
          </div>
        </div>
      </div>

      {/* Botón para crear nueva ficha */}
      <div className="row mb-4">
        <div className="col-12">
          <button 
            className="btn btn-success btn-lg w-100"
            onClick={() => navigate('/formulario')}
          >
            <i className="bi bi-plus-circle"></i> Crear Nueva Ficha Médica
          </button>
        </div>
      </div>

      {/* Filtros de Búsqueda */}
      <div className="card mb-4">
        <div className="card-header bg-primary text-white">
          <h5 className="mb-0"><i className="bi bi-funnel"></i> Buscar Fichas Médicas</h5>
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

      {/* Tabla de Todas las Fichas */}
      <div className="card mb-4">
        <div className="card-header bg-success text-white">
          <h5 className="mb-0"><i className="bi bi-list-ul"></i> Todas las Fichas Médicas</h5>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-dark">
                <tr className="text-center">
                  <th>ID</th>
                  <th>RUT</th>
                  <th>Nombre Paciente</th>
                  <th>Edad</th>
                  <th>Prioridad</th>
                  <th>Creada Por</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {fichas.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center py-4">
                      <i className="bi bi-inbox"></i> No hay fichas médicas registradas
                    </td>
                  </tr>
                ) : (
                  fichas.map((ficha) => (
                    <tr key={ficha.id_ficha}>
                      <td className="text-center"><strong>{ficha.id_ficha}</strong></td>
                      <td>{ficha.rut_paciente}</td>
                      <td><strong>{ficha.nombre_paciente}</strong></td>
                      <td className="text-center">{ficha.edad} años</td>
                      <td className="text-center">
                        <span className={getPrioridadBadge(ficha.prioridad)}>
                          {ficha.prioridad}
                        </span>
                      </td>
                      <td>{ficha.usuario_creador_nombre || '-'}</td>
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
                          className="btn btn-sm btn-info me-1"
                          onClick={() => verDetalle(ficha.id_ficha)}
                          title="Ver Detalle"
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button 
                          className="btn btn-sm btn-warning"
                          onClick={() => verDetalle(ficha.id_ficha)}
                          title="Editar"
                        >
                          <i className="bi bi-pencil"></i>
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
        <div className="card-header bg-info text-white">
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
                    </div>
                    <div className="ms-3">
                      <span className={getPrioridadBadge(ficha.prioridad)}>
                        {ficha.prioridad}
                      </span>
                      <button 
                        className="btn btn-sm btn-outline-info ms-2"
                        onClick={() => verDetalle(ficha.id_ficha)}
                      >
                        <i className="bi bi-eye"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalle */}
      <div className="modal fade" id="modalDetalle" tabIndex="-1" aria-labelledby="modalDetalleLabel" aria-hidden="true">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header bg-primary text-white">
              <h5 className="modal-title" id="modalDetalleLabel">
                <i className="bi bi-file-earmark-medical"></i> Detalle de Ficha Médica
              </h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              {fichaSeleccionada ? (
                <>
                  {/* Datos del Paciente */}
                  <h5 className="border-bottom pb-2">Datos del Paciente</h5>
                  {!modoEdicion ? (
                    <div className="row mb-3">
                      <div className="col-md-6"><strong>ID Ficha:</strong> {fichaSeleccionada.id_ficha}</div>
                      <div className="col-md-6"><strong>RUT:</strong> {fichaSeleccionada.rut_paciente}</div>
                      <div className="col-md-6"><strong>Nombre:</strong> {fichaSeleccionada.nombre_paciente}</div>
                      <div className="col-md-3"><strong>Edad:</strong> {fichaSeleccionada.edad} años</div>
                      <div className="col-md-3"><strong>Sexo:</strong> {fichaSeleccionada.sexo}</div>
                      <div className="col-md-6"><strong>Dirección:</strong> {fichaSeleccionada.direccion || '-'}</div>
                      <div className="col-md-6"><strong>Teléfono:</strong> {fichaSeleccionada.telefono_paciente || '-'}</div>
                      <div className="col-md-6">
                        <strong>Prioridad:</strong>{' '}
                        <span className={getPrioridadBadge(fichaSeleccionada.prioridad)}>
                          {fichaSeleccionada.prioridad}
                        </span>
                      </div>
                      <div className="col-md-6"><strong>Creada por:</strong> {fichaSeleccionada.usuario_creador_nombre}</div>
                      <div className="col-md-6"><strong>Fecha creación:</strong> {formatearFecha(fichaSeleccionada.fecha_creacion)}</div>
                    </div>
                  ) : (
                    <div className="row g-3 mb-3">
                      <div className="col-12"><strong>ID Ficha:</strong> {fichaSeleccionada.id_ficha}</div>
                      
                      <div className="col-md-6">
                        <label className="form-label">RUT Paciente <span className="text-danger">*</span></label>
                        <input 
                          type="text" 
                          className="form-control"
                          value={rutEdit}
                          onChange={(e) => setRutEdit(e.target.value)}
                          required
                        />
                      </div>
                      
                      <div className="col-md-6">
                        <label className="form-label">Nombre Completo <span className="text-danger">*</span></label>
                        <input 
                          type="text" 
                          className="form-control"
                          value={nombreEdit}
                          onChange={(e) => setNombreEdit(e.target.value)}
                          required
                        />
                      </div>
                      
                      <div className="col-md-4">
                        <label className="form-label">Edad <span className="text-danger">*</span></label>
                        <input 
                          type="number" 
                          className="form-control"
                          value={edadEdit}
                          onChange={(e) => setEdadEdit(e.target.value)}
                          required
                        />
                      </div>
                      
                      <div className="col-md-4">
                        <label className="form-label">Sexo <span className="text-danger">*</span></label>
                        <select 
                          className="form-select"
                          value={sexoEdit}
                          onChange={(e) => setSexoEdit(e.target.value)}
                          required
                        >
                          <option value="">Seleccione...</option>
                          <option value="M">Masculino</option>
                          <option value="F">Femenino</option>
                          <option value="O">Otro</option>
                        </select>
                      </div>
                      
                      <div className="col-md-4">
                        <label className="form-label">Prioridad <span className="text-danger">*</span></label>
                        <select 
                          className="form-select"
                          value={prioridadEdit}
                          onChange={(e) => setPrioridadEdit(e.target.value)}
                          required
                        >
                          <option value="BAJA">Baja</option>
                          <option value="MEDIA">Media</option>
                          <option value="ALTA">Alta</option>
                          <option value="CRITICA">Crítica</option>
                        </select>
                      </div>
                      
                      <div className="col-md-6">
                        <label className="form-label">Dirección</label>
                        <input 
                          type="text" 
                          className="form-control"
                          value={direccionEdit}
                          onChange={(e) => setDireccionEdit(e.target.value)}
                        />
                      </div>
                      
                      <div className="col-md-6">
                        <label className="form-label">Teléfono</label>
                        <input 
                          type="text" 
                          className="form-control"
                          value={telefonoEdit}
                          onChange={(e) => setTelefonoEdit(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {/* Signos Vitales */}
                  {fichaSeleccionada.signos_vitales && fichaSeleccionada.signos_vitales.length > 0 && (
                    <>
                      <h5 className="border-bottom pb-2 mt-4">Signos Vitales</h5>
                      {fichaSeleccionada.signos_vitales.map((signos, index) => (
                        <div key={index} className="row mb-3">
                          <div className="col-md-3"><strong>Presión:</strong> {signos.presion_arterial_sistolica}/{signos.presion_arterial_diastolica} mmHg</div>
                          <div className="col-md-3"><strong>Frec. Cardíaca:</strong> {signos.frecuencia_cardiaca} lpm</div>
                          <div className="col-md-3"><strong>Temperatura:</strong> {signos.temperatura} °C</div>
                          <div className="col-md-3"><strong>Sat. O₂:</strong> {signos.saturacion_oxigeno}%</div>
                        </div>
                      ))}
                    </>
                  )}

                  {/* Diagnóstico y Tratamiento */}
                  {fichaSeleccionada.diagnostico && (
                    <>
                      <h5 className="border-bottom pb-2 mt-4">Atención Médica</h5>
                      <div className="mb-3">
                        <strong>Diagnóstico:</strong>
                        <p>{fichaSeleccionada.diagnostico}</p>
                      </div>
                      {fichaSeleccionada.tratamientos && (
                        <div className="mb-3">
                          <strong>Tratamientos:</strong>
                          <p>{fichaSeleccionada.tratamientos}</p>
                        </div>
                      )}
                      {fichaSeleccionada.insumos_requeridos && (
                        <div className="mb-3">
                          <strong>Insumos Requeridos:</strong>
                          <p>{fichaSeleccionada.insumos_requeridos}</p>
                        </div>
                      )}
                      {fichaSeleccionada.medico_tratante_nombre && (
                        <p><small><strong>Médico tratante:</strong> {fichaSeleccionada.medico_tratante_nombre}</small></p>
                      )}
                    </>
                  )}

                  {/* Observaciones - Editable */}
                  <h5 className="border-bottom pb-2 mt-4">Observaciones del TENS</h5>
                  {!modoEdicion ? (
                    <p>{fichaSeleccionada.observaciones || 'Sin observaciones'}</p>
                  ) : (
                    <div className="mb-3">
                      <label className="form-label">Observaciones Generales</label>
                      <textarea 
                        className="form-control" 
                        rows="4"
                        value={observacionesEdit}
                        onChange={(e) => setObservacionesEdit(e.target.value)}
                        placeholder="Agregue observaciones sobre el paciente..."
                      ></textarea>
                    </div>
                  )}
                </>
              ) : (
                <p>Cargando...</p>
              )}
            </div>
            <div className="modal-footer">
              {!modoEdicion ? (
                <>
                  <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                  <button type="button" className="btn btn-warning" onClick={activarEdicion}>
                    <i className="bi bi-pencil"></i> Editar Ficha
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="btn btn-secondary" onClick={cancelarEdicion}>
                    <i className="bi bi-x-circle"></i> Cancelar
                  </button>
                  <button type="button" className="btn btn-primary" onClick={guardarCambios}>
                    <i className="bi bi-save"></i> Guardar Cambios
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

