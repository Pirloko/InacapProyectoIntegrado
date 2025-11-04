import React, { useEffect, useState } from 'react';
import * as d from './DAO_API';

export const ListarMedicinas = () => {
  const [fichas, setFichas] = useState([]);
  const [filtros, setFiltros] = useState({
    rut: '',
    nombre: '',
    prioridad: ''
  });
  const [userRol, setUserRol] = useState('');
  const [fichaSeleccionada, setFichaSeleccionada] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
    setUserRol(userData.rol || '');
    listarFichas();
  }, []);

  const listarFichas = async (filtrosAplicados = null) => {
    try {
      const filtrosParaUsar = filtrosAplicados || filtros;
      const res = await d.obtenerFichasMedicas(filtrosParaUsar);
      setFichas(res);
      
      if (res.length === 0) {
        const msg =`
          <div class="alert alert-info alert-dismissible fade show" role="alert">
          <h4>¡ No hay fichas médicas registradas !</h4>
          <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
          </div>
        `;
        document.getElementById("mensajes").innerHTML = msg;
      }
    } catch (error) {
      const msg =`
        <div class="alert alert-warning alert-dismissible fade show" role="alert">
        <h4>¡ Error al Cargar Fichas: ${ error.message } !</h4>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
      document.getElementById("mensajes").innerHTML = msg;
      setFichas([]);
    }
  };

  const aplicarFiltros = () => {
    listarFichas(filtros);
  };

  const limpiarFiltros = () => {
    const filtrosVacios = { rut: '', nombre: '', prioridad: '' };
    setFiltros(filtrosVacios);
    listarFichas(filtrosVacios);
  };

  const botonEliminar = async (idFicha, nombrePaciente) => {
    if(window.confirm(`¿Está Seguro(a) De Querer Eliminar La Ficha N° ${idFicha} del paciente ${nombrePaciente}?`)){
      const msg = await d.eliminarFichaMedica(idFicha);
      document.getElementById("mensajes").innerHTML = msg;
      listarFichas();
    }
  };

  const verDetalle = async (idFicha) => {
    try {
      const ficha = await d.obtenerFichaMedica(idFicha);
      setFichaSeleccionada(ficha);
      // Abrir modal de Bootstrap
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

  return (
    <div className="container mt-3 pb-3" style={{ backgroundColor: "lightgray" }}>
      <div id="mensajes" className="pt-2 pb-2"></div>

      <h1 className="text-center mb-4">
        <i className="bi bi-list-ul"></i> Listado de Fichas Médicas
      </h1>

      {/* Filtros */}
      <div className="card mb-4">
        <div className="card-header bg-primary text-white">
          <h5 className="mb-0"><i className="bi bi-funnel"></i> Filtros de Búsqueda</h5>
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
                <option value="BAJA">Baja</option>
                <option value="MEDIA">Media</option>
                <option value="ALTA">Alta</option>
                <option value="CRITICA">Crítica</option>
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

      {/* Tabla de fichas */}
      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr className="text-center">
              <th>ID</th>
              <th>RUT</th>
              <th>Nombre Paciente</th>
              <th>Edad</th>
              <th>Sexo</th>
              <th>Prioridad</th>
              <th>Creada Por</th>
              <th>Fecha</th>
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
                  <td className="text-center">{ficha.id_ficha}</td>
                  <td>{ficha.rut_paciente}</td>
                  <td>{ficha.nombre_paciente}</td>
                  <td className="text-center">{ficha.edad} años</td>
                  <td className="text-center">
                    {ficha.sexo === 'M' ? '♂' : ficha.sexo === 'F' ? '♀' : '⚧'}
                  </td>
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
                    <button 
                      className="btn btn-sm btn-info me-1" 
                      onClick={() => verDetalle(ficha.id_ficha)}
                      title="Ver Detalle"
                    >
                      <i className="bi bi-eye"></i>
                    </button>
                    {(userRol === 'ADMIN' || (userRol === 'DOCTOR' && !ficha.diagnostico)) && (
                      <button 
                        className="btn btn-sm btn-outline-dark ms-1" 
                        onClick={() => botonEliminar(ficha.id_ficha, ficha.nombre_paciente)}
                        title="Eliminar"
                      >
                        <i className="bi bi-trash3-fill"></i>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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
                    <div className="col-md-6"><strong>Última actualización:</strong> {formatearFecha(fichaSeleccionada.fecha_actualizacion)}</div>
                  </div>

                  {/* Signos Vitales */}
                  {fichaSeleccionada.signos_vitales && fichaSeleccionada.signos_vitales.length > 0 && (
                    <>
                      <h5 className="border-bottom pb-2 mt-4">Signos Vitales</h5>
                      {fichaSeleccionada.signos_vitales.map((signos, index) => (
                        <div key={index} className="row mb-3">
                          <div className="col-md-3"><strong>Presión:</strong> {signos.presion_arterial_sistolica}/{signos.presion_arterial_diastolica} mmHg</div>
                          <div className="col-md-3"><strong>Frec. Cardíaca:</strong> {signos.frecuencia_cardiaca} lpm</div>
                          <div className="col-md-3"><strong>Frec. Respiratoria:</strong> {signos.frecuencia_respiratoria} rpm</div>
                          <div className="col-md-3"><strong>Temperatura:</strong> {signos.temperatura} °C</div>
                          <div className="col-md-4"><strong>Sat. O₂:</strong> {signos.saturacion_oxigeno}%</div>
                          <div className="col-md-4"><strong>Glucosa:</strong> {signos.glucosa} mg/dL</div>
                          <div className="col-md-4"><strong>Fecha:</strong> {formatearFecha(signos.fecha_registro)}</div>
                          {signos.observaciones && (
                            <div className="col-12"><strong>Observaciones:</strong> {signos.observaciones}</div>
                          )}
                        </div>
                      ))}
                    </>
                  )}

                  {/* Diagnóstico y Atención Médica */}
                  {fichaSeleccionada.diagnostico && (
                    <>
                      <h5 className="border-bottom pb-2 mt-4">Atención Médica</h5>
                      <div className="mb-3">
                        <strong>Diagnóstico:</strong>
                        <p>{fichaSeleccionada.diagnostico}</p>
                      </div>
                      {fichaSeleccionada.tratamientos && (
                        <div className="mb-3">
                          <strong>Tratamientos Indicados:</strong>
                          <p>{fichaSeleccionada.tratamientos}</p>
                        </div>
                      )}
                      {fichaSeleccionada.insumos_requeridos && (
                        <div className="mb-3">
                          <strong>Insumos a Preparar:</strong>
                          <p>{fichaSeleccionada.insumos_requeridos}</p>
                        </div>
                      )}
                      {fichaSeleccionada.medico_tratante_nombre && (
                        <p><small><strong>Médico tratante:</strong> {fichaSeleccionada.medico_tratante_nombre}</small></p>
                      )}
                    </>
                  )}

                  {fichaSeleccionada.observaciones && (
                    <>
                      <h5 className="border-bottom pb-2 mt-4">Observaciones</h5>
                      <p>{fichaSeleccionada.observaciones}</p>
                    </>
                  )}
                </>
              ) : (
                <p>Cargando...</p>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
