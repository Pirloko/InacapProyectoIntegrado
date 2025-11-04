import React, { useState, useEffect } from 'react';
import * as d from './DAO_API';

export const FormRegistrar = () => {
    // Datos del paciente
    const [rutPaciente, setRutPaciente] = useState("");
    const [nombrePaciente, setNombrePaciente] = useState("");
    const [edad, setEdad] = useState("");
    const [sexo, setSexo] = useState("");
    const [direccion, setDireccion] = useState("");
    const [telefonoPaciente, setTelefonoPaciente] = useState("");
    
    // Datos médicos
    const [prioridad, setPrioridad] = useState("MEDIA");
    const [diagnostico, setDiagnostico] = useState("");
    const [observaciones, setObservaciones] = useState("");
    
    // Signos vitales
    const [presionSistolica, setPresionSistolica] = useState("");
    const [presionDiastolica, setPresionDiastolica] = useState("");
    const [frecuenciaCardiaca, setFrecuenciaCardiaca] = useState("");
    const [frecuenciaRespiratoria, setFrecuenciaRespiratoria] = useState("");
    const [temperatura, setTemperatura] = useState("");
    const [saturacionOxigeno, setSaturacionOxigeno] = useState("");
    const [glucosa, setGlucosa] = useState("");
    const [observacionesSignos, setObservacionesSignos] = useState("");
    
    // Obtener rol del usuario actual
    const [userRol, setUserRol] = useState("");
    
    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
        setUserRol(userData.rol || '');
    }, []);

    const botonGuardar = async (e) => {
        e.preventDefault();
        
        try {
            // Validar RUT (básico)
            if (!rutPaciente || !nombrePaciente || !edad || !sexo) {
            const msg =`
                <div class="alert alert-warning alert-dismissible fade show" role="alert">
                    <h4>¡ Por favor complete todos los campos obligatorios (RUT, Nombre, Edad, Sexo) !</h4>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            `;
            document.getElementById("mensajes").innerHTML = msg;
                return;
            }

            // Preparar datos de la ficha médica
            const fichaData = {
                rut_paciente: rutPaciente.trim(),
                nombre_paciente: nombrePaciente.trim(),
                edad: parseInt(edad),
                sexo: sexo,
                direccion: direccion.trim() || null,
                telefono_paciente: telefonoPaciente.trim() || null,
                diagnostico: diagnostico.trim() || null,
                observaciones: observaciones.trim() || null,
                prioridad: prioridad
            };

            // Preparar datos de signos vitales (si hay alguno)
            const tieneSignosVitales = presionSistolica || presionDiastolica || 
                                       frecuenciaCardiaca || frecuenciaRespiratoria || 
                                       temperatura || saturacionOxigeno || glucosa;
            
            let signosVitalesData = null;
            if (tieneSignosVitales) {
                signosVitalesData = {
                    presion_arterial_sistolica: presionSistolica ? parseInt(presionSistolica) : null,
                    presion_arterial_diastolica: presionDiastolica ? parseInt(presionDiastolica) : null,
                    frecuencia_cardiaca: frecuenciaCardiaca ? parseInt(frecuenciaCardiaca) : null,
                    frecuencia_respiratoria: frecuenciaRespiratoria ? parseInt(frecuenciaRespiratoria) : null,
                    temperatura: temperatura ? parseFloat(temperatura) : null,
                    saturacion_oxigeno: saturacionOxigeno ? parseInt(saturacionOxigeno) : null,
                    glucosa: glucosa ? parseInt(glucosa) : null,
                    observaciones: observacionesSignos.trim() || null
                };
            }

            // Crear la ficha médica
            const res = await d.crearFichaMedica(fichaData, signosVitalesData);
            
            console.log('Respuesta del servidor:', res);
            
                if (res.success) {
                // Limpiar formulario
                setRutPaciente("");
                setNombrePaciente("");
                setEdad("");
                setSexo("");
                setDireccion("");
                setTelefonoPaciente("");
                setPrioridad("MEDIA");
                setDiagnostico("");
                setObservaciones("");
                setPresionSistolica("");
                setPresionDiastolica("");
                setFrecuenciaCardiaca("");
                setFrecuenciaRespiratoria("");
                setTemperatura("");
                setSaturacionOxigeno("");
                setGlucosa("");
                setObservacionesSignos("");
        
                const idFicha = res.data?.id_ficha || res.data?.data?.id_ficha;
                const nombrePac = res.data?.nombre_paciente || nombrePaciente;
                    const msg =`
                        <div class="alert alert-success alert-dismissible fade show" role="alert">
                    <h4>¡ Ficha Médica N° ${ idFicha || 'N/A' } Registrada Correctamente para ${ nombrePac } !</h4>
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    `;
                    document.getElementById("mensajes").innerHTML = msg;
                    document.getElementById("miFormulario").reset();
                } else {
                const errorMsg = res.error || 'Error desconocido';
                console.error('Error al crear ficha:', res);
                
                let detailsHtml = '';
                if (res.details) {
                    if (typeof res.details === 'object') {
                        detailsHtml = '<br><small>' + JSON.stringify(res.details, null, 2) + '</small>';
                    } else {
                        detailsHtml = '<br><small>' + res.details + '</small>';
                    }
                }
                
                const msg =`
                    <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <h4>¡ Error al Registrar Ficha: ${ errorMsg } !</h4>
                    ${detailsHtml}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                `;
                document.getElementById("mensajes").innerHTML = msg;
            }
            
        } catch (err) {
            const msg =`
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                <h4>¡ Error al Registrar Ficha: ${ err.message } !</h4>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            `;
            document.getElementById("mensajes").innerHTML = msg;
        }
    }

    return (
        <div className="container mt-3 pt-3 pb-3" style={{ backgroundColor: "lightgray" }}>
            <div id="mensajes" className="pt-2 pb-2"></div>
            
            <h1 className="text-center mb-4">
                <i className="bi bi-file-earmark-medical"></i> Formulario De Registro De Ficha Médica
            </h1>
            
            <form id="miFormulario" method="POST" onSubmit={botonGuardar} className="row g-3">
                {/* Sección: Datos del Paciente */}
                <div className="col-12">
                    <h3 className="border-bottom pb-2">
                        <i className="bi bi-person"></i> Datos del Paciente
                    </h3>
                </div>
                
                <div className="col-md-6">
                    <label className="form-label">RUT del Paciente <span className="text-danger">*</span></label>
                    <input 
                        type="text" 
                        onChange={(e) => setRutPaciente(e.target.value)} 
                        value={rutPaciente}
                        id="txtRut" 
                        className="form-control" 
                        placeholder="Ej: 12345678-9" 
                        required
                        maxLength="12"
                    />
                </div>
                
                <div className="col-md-6">
                    <label className="form-label">Nombre Completo <span className="text-danger">*</span></label>
                    <input 
                        type="text" 
                        onChange={(e) => setNombrePaciente(e.target.value)} 
                        value={nombrePaciente}
                        id="txtNombre" 
                        className="form-control" 
                        placeholder="Nombre y Apellidos" 
                        required
                    />
                </div>
                
                <div className="col-md-4">
                    <label className="form-label">Edad <span className="text-danger">*</span></label>
                    <input 
                        type="number" 
                        onChange={(e) => setEdad(e.target.value)} 
                        value={edad}
                        id="txtEdad" 
                        className="form-control" 
                        placeholder="Años" 
                        required
                        min="0"
                        max="150"
                    />
                </div>
                
                <div className="col-md-4">
                    <label className="form-label">Sexo <span className="text-danger">*</span></label>
                    <select 
                        onChange={(e) => setSexo(e.target.value)} 
                        value={sexo}
                        id="cbSexo" 
                        className="form-select" 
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
                        onChange={(e) => setPrioridad(e.target.value)} 
                        value={prioridad}
                        id="cbPrioridad" 
                        className="form-select" 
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
                        onChange={(e) => setDireccion(e.target.value)} 
                        value={direccion}
                        id="txtDireccion" 
                        className="form-control" 
                        placeholder="Dirección del paciente"
                    />
                </div>
                
                <div className="col-md-6">
                    <label className="form-label">Teléfono</label>
                    <input 
                        type="text" 
                        onChange={(e) => setTelefonoPaciente(e.target.value)} 
                        value={telefonoPaciente}
                        id="txtTelefono" 
                        className="form-control" 
                        placeholder="+56912345678"
                    />
                </div>

                {/* Sección: Signos Vitales */}
                <div className="col-12 mt-4">
                    <h3 className="border-bottom pb-2">
                        <i className="bi bi-heart-pulse"></i> Signos Vitales
                        <small className="text-muted ms-2">(Opcional)</small>
                    </h3>
                </div>
                
                <div className="col-md-3">
                    <label className="form-label">Presión Arterial</label>
                    <div className="input-group">
                        <input 
                            type="number" 
                            onChange={(e) => setPresionSistolica(e.target.value)} 
                            value={presionSistolica}
                            id="txtPresionSis" 
                            className="form-control" 
                            placeholder="Sistólica"
                            min="0"
                            max="300"
                        />
                        <span className="input-group-text">/</span>
                        <input 
                            type="number" 
                            onChange={(e) => setPresionDiastolica(e.target.value)} 
                            value={presionDiastolica}
                            id="txtPresionDia" 
                            className="form-control" 
                            placeholder="Diastólica"
                            min="0"
                            max="200"
                        />
                    </div>
                </div>
                
                <div className="col-md-3">
                    <label className="form-label">Frecuencia Cardíaca</label>
                    <input 
                        type="number" 
                        onChange={(e) => setFrecuenciaCardiaca(e.target.value)} 
                        value={frecuenciaCardiaca}
                        id="txtFrecCard" 
                        className="form-control" 
                        placeholder="lpm"
                        min="0"
                        max="300"
                    />
                </div>
                
                <div className="col-md-3">
                    <label className="form-label">Frecuencia Respiratoria</label>
                    <input 
                        type="number" 
                        onChange={(e) => setFrecuenciaRespiratoria(e.target.value)} 
                        value={frecuenciaRespiratoria}
                        id="txtFrecRes" 
                        className="form-control" 
                        placeholder="rpm"
                        min="0"
                        max="100"
                    />
                </div>
                
                <div className="col-md-3">
                    <label className="form-label">Temperatura</label>
                    <input 
                        type="number" 
                        step="0.1"
                        onChange={(e) => setTemperatura(e.target.value)} 
                        value={temperatura}
                        id="txtTemp" 
                        className="form-control" 
                        placeholder="°C"
                        min="30"
                        max="45"
                    />
                </div>
                
                <div className="col-md-4">
                    <label className="form-label">Saturación O₂</label>
                    <input 
                        type="number" 
                        onChange={(e) => setSaturacionOxigeno(e.target.value)} 
                        value={saturacionOxigeno}
                        id="txtSatOx" 
                        className="form-control" 
                        placeholder="%"
                        min="0"
                        max="100"
                    />
                </div>
                
                <div className="col-md-4">
                    <label className="form-label">Glucosa</label>
                    <input 
                        type="number" 
                        onChange={(e) => setGlucosa(e.target.value)} 
                        value={glucosa}
                        id="txtGlucosa" 
                        className="form-control" 
                        placeholder="mg/dL"
                        min="0"
                    />
                </div>
                
                <div className="col-md-4">
                    <label className="form-label">Observaciones Signos</label>
                    <input 
                        type="text" 
                        onChange={(e) => setObservacionesSignos(e.target.value)} 
                        value={observacionesSignos}
                        id="txtObsSignos" 
                        className="form-control" 
                        placeholder="Observaciones adicionales"
                    />
                </div>

                {/* Sección: Diagnóstico y Observaciones */}
                {userRol === 'DOCTOR' || userRol === 'ADMIN' ? (
                    <>
                        <div className="col-12 mt-4">
                            <h3 className="border-bottom pb-2">
                                <i className="bi bi-clipboard-pulse"></i> Diagnóstico Clínico
                            </h3>
                        </div>
                        
                        <div className="col-12">
                            <label className="form-label">Diagnóstico</label>
                            <textarea 
                                onChange={(e) => setDiagnostico(e.target.value)} 
                                value={diagnostico}
                                id="txtDiagnostico" 
                                className="form-control" 
                                placeholder="Diagnóstico del paciente"
                                rows="3"
                            ></textarea>
                        </div>
                    </>
                ) : null}
                
                <div className="col-12">
                    <label className="form-label">Observaciones Generales</label>
                    <textarea 
                        onChange={(e) => setObservaciones(e.target.value)} 
                        value={observaciones}
                        id="txtObservaciones" 
                        className="form-control" 
                        placeholder="Observaciones adicionales sobre el paciente"
                        rows="3"
                    ></textarea>
                </div>

                {/* Botón de guardar */}
                <div className="col-12 text-center mt-4">
                    <button type="submit" className="btn btn-primary btn-lg px-5">
                        <i className="bi bi-save"></i> Guardar Ficha Médica
                    </button>
                </div>
            </form>
    </div>
  )
}
