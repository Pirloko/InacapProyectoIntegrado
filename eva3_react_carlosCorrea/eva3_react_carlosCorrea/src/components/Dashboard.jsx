import React, { useEffect, useState } from 'react';
import * as d from './DAO_API';

export const Dashboard = () => {
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [diasFiltro, setDiasFiltro] = useState(30);
  const [reporteFichas, setReporteFichas] = useState(null);

  useEffect(() => {
    cargarEstadisticas();
  }, [diasFiltro]);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      const data = await d.obtenerEstadisticasDashboard(diasFiltro);
      setEstadisticas(data);
    } catch (error) {
      const msg =`
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
        <h4>¡ Error al cargar estadísticas: ${ error.message } !</h4>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
      document.getElementById("mensajes").innerHTML = msg;
    } finally {
      setLoading(false);
    }
  };

  const generarReporte = async () => {
    try {
      const hoy = new Date();
      const hace30Dias = new Date();
      hace30Dias.setDate(hoy.getDate() - diasFiltro);
      
      const fechaDesde = hace30Dias.toISOString().split('T')[0];
      const fechaHasta = hoy.toISOString().split('T')[0];
      
      const reporte = await d.obtenerReporteFichas({
        fecha_desde: fechaDesde,
        fecha_hasta: fechaHasta
      });
      
      setReporteFichas(reporte);
      
      const msg =`
        <div class="alert alert-success alert-dismissible fade show" role="alert">
        <h4>¡ Reporte generado con ${ reporte.total_registros } fichas !</h4>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
      document.getElementById("mensajes").innerHTML = msg;
    } catch (error) {
      const msg =`
        <div class="alert alert-danger alert-dismissible fade show" role="alert">
        <h4>¡ Error al generar reporte: ${ error.message } !</h4>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      `;
      document.getElementById("mensajes").innerHTML = msg;
    }
  };

  const getPrioridadColor = (prioridad) => {
    const colores = {
      'BAJA': 'bg-secondary',
      'MEDIA': 'bg-info',
      'ALTA': 'bg-warning',
      'CRITICA': 'bg-danger'
    };
    return colores[prioridad] || 'bg-secondary';
  };

  const getAccionColor = (accion) => {
    const colores = {
      'CREAR': 'bg-success',
      'EDITAR': 'bg-warning',
      'ELIMINAR': 'bg-danger',
      'VISUALIZAR': 'bg-info',
      'LOGIN': 'bg-primary',
      'LOGOUT': 'bg-secondary',
      'EXPORTAR': 'bg-dark'
    };
    return colores[accion] || 'bg-secondary';
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3">Cargando estadísticas...</p>
      </div>
    );
  }

  if (!estadisticas) {
    return (
      <div className="container mt-5">
        <div className="alert alert-warning">
          No se pudieron cargar las estadísticas
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-3 pb-3" style={{ backgroundColor: "lightgray" }}>
      <div id="mensajes" className="pt-2 pb-2"></div>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>
          <i className="bi bi-speedometer2"></i> Dashboard Administrativo
        </h1>
        <div className="d-flex gap-2 align-items-center">
          <label className="form-label mb-0">Período:</label>
          <select 
            className="form-select form-select-sm" 
            style={{ width: 'auto' }}
            value={diasFiltro}
            onChange={(e) => setDiasFiltro(parseInt(e.target.value))}
          >
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
            <option value="365">Último año</option>
          </select>
          <button className="btn btn-primary btn-sm" onClick={cargarEstadisticas}>
            <i className="bi bi-arrow-clockwise"></i> Actualizar
          </button>
        </div>
      </div>

      {/* Tarjetas de Resumen */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <h5 className="card-title">
                <i className="bi bi-file-earmark-medical"></i> Total Fichas
              </h5>
              <h2 className="mb-0">{estadisticas.fichas_medicas?.total || 0}</h2>
              <small>Último mes: {estadisticas.fichas_medicas?.ultimo_mes || 0}</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <h5 className="card-title">
                <i className="bi bi-people"></i> Usuarios Activos
              </h5>
              <h2 className="mb-0">{estadisticas.usuarios?.total || 0}</h2>
              <small>Usuarios registrados</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <h5 className="card-title">
                <i className="bi bi-activity"></i> Acciones
              </h5>
              <h2 className="mb-0">{estadisticas.auditoria?.total_acciones_ultimo_mes || 0}</h2>
              <small>Últimos {diasFiltro} días</small>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <h5 className="card-title">
                <i className="bi bi-exclamation-triangle"></i> Fichas Críticas
              </h5>
              <h2 className="mb-0">
                {estadisticas.fichas_medicas?.por_prioridad?.find(p => p.prioridad === 'CRITICA')?.total || 0}
              </h2>
              <small>Requieren atención</small>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {/* Fichas por Prioridad */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-bar-chart"></i> Fichas por Prioridad
              </h5>
            </div>
            <div className="card-body">
              {estadisticas.fichas_medicas?.por_prioridad?.map((item) => (
                <div key={item.prioridad} className="mb-3">
                  <div className="d-flex justify-content-between mb-1">
                    <span>
                      <span className={`badge ${getPrioridadColor(item.prioridad)} me-2`}>
                        {item.prioridad}
                      </span>
                    </span>
                    <strong>{item.total}</strong>
                  </div>
                  <div className="progress" style={{ height: '20px' }}>
                    <div 
                      className={`progress-bar ${getPrioridadColor(item.prioridad)}`}
                      role="progressbar"
                      style={{ 
                        width: `${(item.total / estadisticas.fichas_medicas.total) * 100}%` 
                      }}
                    >
                      {Math.round((item.total / estadisticas.fichas_medicas.total) * 100)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Usuarios por Rol */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header bg-success text-white">
              <h5 className="mb-0">
                <i className="bi bi-person-badge"></i> Usuarios por Rol
              </h5>
            </div>
            <div className="card-body">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Rol</th>
                    <th className="text-end">Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  {estadisticas.usuarios?.por_rol?.map((item) => (
                    <tr key={item.rol}>
                      <td>{item.rol}</td>
                      <td className="text-end">
                        <span className="badge bg-secondary">{item.total}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Acciones de Auditoría */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header bg-info text-white">
              <h5 className="mb-0">
                <i className="bi bi-clipboard-check"></i> Actividad del Sistema
              </h5>
            </div>
            <div className="card-body">
              {estadisticas.auditoria?.acciones_por_tipo?.map((item) => (
                <div key={item.accion} className="mb-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <span>
                      <span className={`badge ${getAccionColor(item.accion)} me-2`}>
                        {item.accion}
                      </span>
                    </span>
                    <strong>{item.total}</strong>
                  </div>
                </div>
              ))}
              {(!estadisticas.auditoria?.acciones_por_tipo || estadisticas.auditoria.acciones_por_tipo.length === 0) && (
                <p className="text-muted text-center mb-0">No hay actividad registrada</p>
              )}
            </div>
          </div>
        </div>

        {/* Fichas Recientes */}
        <div className="col-md-6">
          <div className="card">
            <div className="card-header bg-warning text-dark">
              <h5 className="mb-0">
                <i className="bi bi-clock-history"></i> Fichas Recientes
              </h5>
            </div>
            <div className="card-body" style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {estadisticas.fichas_recientes?.length > 0 ? (
                <div className="list-group list-group-flush">
                  {estadisticas.fichas_recientes.map((ficha) => (
                    <div key={ficha.id_ficha} className="list-group-item px-0">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <strong>#{ficha.id_ficha}</strong> - {ficha.nombre_paciente}
                          <br />
                          <small className="text-muted">
                            {ficha.rut_paciente} - {new Date(ficha.fecha_creacion).toLocaleDateString('es-ES')}
                          </small>
                        </div>
                        <span className={`badge ${getPrioridadColor(ficha.prioridad)}`}>
                          {ficha.prioridad}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center mb-0">No hay fichas recientes</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sección de Reportes */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header bg-dark text-white">
              <h5 className="mb-0">
                <i className="bi bi-file-earmark-pdf"></i> Generar Reportes
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <button 
                    className="btn btn-success w-100" 
                    onClick={generarReporte}
                  >
                    <i className="bi bi-file-earmark-excel"></i> Generar Reporte de Fichas
                  </button>
                </div>
                <div className="col-md-4">
                  <button 
                    className="btn btn-info w-100"
                    onClick={() => window.print()}
                  >
                    <i className="bi bi-printer"></i> Imprimir Dashboard
                  </button>
                </div>
                <div className="col-md-4">
                  <button 
                    className="btn btn-secondary w-100"
                    onClick={cargarEstadisticas}
                  >
                    <i className="bi bi-arrow-clockwise"></i> Actualizar Datos
                  </button>
                </div>
              </div>

              {reporteFichas && (
                <div className="mt-3">
                  <div className="alert alert-success">
                    <h6>Reporte Generado</h6>
                    <p className="mb-0">
                      Total de registros: <strong>{reporteFichas.total_registros}</strong>
                    </p>
                    <small className="text-muted">
                      Período: {reporteFichas.filtros_aplicados?.fecha_desde} hasta {reporteFichas.filtros_aplicados?.fecha_hasta}
                    </small>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

