const apiMedicos = 'http://localhost:3333/medicos';
const apiPacientes = 'http://localhost:3333/pacientes';

const btnCargarMedicos = document.getElementById('btnCargarMedicos');
const btnCargarPacientes = document.getElementById('btnCargarPacientes');

const tablaEncabezados = document.getElementById('tabla-encabezados');
const tablaCuerpo = document.getElementById('tabla-cuerpo');

const modalMedico = document.getElementById('modal-medico');
const tituloModalMedico = document.getElementById('modal-titulo-medico');

const modalPaciente = document.getElementById('modal-paciente');
const tituloModalPaciente = document.getElementById('modal-titulo-paciente');

let modo = '';
let medicoEditando = null;
let pacienteEditando = null;
let tipoActual = 'medicos';

btnCargarMedicos.addEventListener('click', () => cargarDatos('medicos'));
btnCargarPacientes.addEventListener('click', () => cargarDatos('pacientes'));

// Cargar datos médicos o pacientes
async function cargarDatos(tipo) {
  tipoActual = tipo;
  let data = [];
  try {
    if (tipo === 'medicos') {
      const res = await fetch(apiMedicos);
      data = await res.json();
      construirTabla(data, tipo);
    } else if (tipo === 'pacientes') {
      const res = await fetch(apiPacientes);
      data = await res.json();
      construirTabla(data, tipo);
    }
  } catch (error) {
    tablaCuerpo.innerHTML = `<tr><td colspan="7">Error al cargar datos: ${error.message}</td></tr>`;
    tablaEncabezados.innerHTML = '';
  }
}

// Construir tabla con datos
function construirTabla(items, tipo) {
  if (items.length === 0) {
    tablaCuerpo.innerHTML = `<tr><td colspan="7">No hay ${tipo} para mostrar.</td></tr>`;
    tablaEncabezados.innerHTML = '';
    return;
  }
  if (tipo === 'medicos') {
    tablaEncabezados.innerHTML = `
      <th>ID</th><th>Nombre</th><th>Especialidad</th><th>Teléfono</th><th>Correo</th><th>Dirección</th><th>Acciones</th>
    `;
  } else {
    tablaEncabezados.innerHTML = `
      <th>ID</th><th>Documento</th><th>Nombre</th><th>Teléfono</th><th>Correo</th><th>Dirección</th><th>Acciones</th>
    `;
  }
  tablaCuerpo.innerHTML = '';

  items.forEach(item => {
    const fila = document.createElement('tr');
    if (tipo === 'medicos') {
      fila.innerHTML = `
        <td>${item.idmedico}</td>
        <td>${item.nombres}</td>
        <td>${item.especialidad}</td>
        <td>${item.telefono}</td>
        <td>${item.correo}</td>
        <td>${item.direccion}</td>
        <td>
          <button class="btn-editar" onclick="abrirModalEditarMedico(${item.idmedico})">✏️</button>
          <button class="btn-eliminar" onclick="eliminarMedico(${item.idmedico})">🗑️</button>
        </td>
      `;
    } else {
      fila.innerHTML = `
        <td>${item.idpaciente}</td>
        <td>${item.documento}</td>
        <td>${item.nombres}</td>
        <td>${item.telefono}</td>
        <td>${item.correo}</td>
        <td>${item.direccion}</td>
        <td>
          <button class="btn-editar" onclick="abrirModalEditarPaciente(${item.idpaciente})">✏️</button>
          <button class="btn-eliminar" onclick="eliminarPaciente(${item.idpaciente})">🗑️</button>
        </td>
      `;
    }
    tablaCuerpo.appendChild(fila);
  });
}

// ------- MEDICOS --------

function abrirModalCrearMedico() {
  modo = 'crear-medico';
  medicoEditando = null;
  tituloModalMedico.textContent = 'Crear Médico';
  limpiarFormularioMedico();
  modalMedico.style.display = 'flex';
}

async function abrirModalEditarMedico(id) {
  modo = 'editar-medico';
  tituloModalMedico.textContent = 'Editar Médico';
  const res = await fetch(`${apiMedicos}/${id}`);
  const medico = await res.json();
  medicoEditando = id;

  document.getElementById('nombre-medico').value = medico.nombres;
  document.getElementById('especialidad-medico').value = medico.especialidad;
  document.getElementById('telefono-medico').value = medico.telefono;
  document.getElementById('correo-medico').value = medico.correo;
  document.getElementById('direccion-medico').value = medico.direccion;

  modalMedico.style.display = 'flex';
}

function cerrarModalMedico() {
  modalMedico.style.display = 'none';
}

function limpiarFormularioMedico() {
  document.getElementById('nombre-medico').value = '';
  document.getElementById('especialidad-medico').value = '';
  document.getElementById('telefono-medico').value = '';
  document.getElementById('correo-medico').value = '';
  document.getElementById('direccion-medico').value = '';
}

async function guardarMedico() {
  const nombre = document.getElementById('nombre-medico').value;
  const especialidad = document.getElementById('especialidad-medico').value;
  const telefono = document.getElementById('telefono-medico').value;
  const correo = document.getElementById('correo-medico').value;
  const direccion = document.getElementById('direccion-medico').value;

  const datos = { t1: nombre, t2: especialidad, t3: telefono, t4: correo, t5: direccion };

  try {
    if (modo === 'crear-medico') {
      await fetch(apiMedicos, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
    } else {
      await fetch(`${apiMedicos}/${medicoEditando}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
    }
    cerrarModalMedico();
    cargarDatos('medicos');
  } catch (error) {
    alert('Error al guardar médico: ' + error.message);
  }
}

async function eliminarMedico(id) {
  if (!confirm('¿Confirmas eliminar este médico?')) return;
  try {
    await fetch(`${apiMedicos}/${id}`, { method: 'DELETE' });
    cargarDatos('medicos');
  } catch (error) {
    alert('Error al eliminar médico: ' + error.message);
  }
}

// ------- PACIENTES --------

function abrirModalCrearPaciente() {
  modo = 'crear-paciente';
  pacienteEditando = null;
  tituloModalPaciente.textContent = 'Crear Paciente';
  limpiarFormularioPaciente();
  modalPaciente.style.display = 'flex';
}

async function abrirModalEditarPaciente(id) {
  modo = 'editar-paciente';
  tituloModalPaciente.textContent = 'Editar Paciente';
  const res = await fetch(`${apiPacientes}/${id}`);
  const paciente = await res.json();
  pacienteEditando = id;

  document.getElementById('documento-paciente').value = paciente.documento;
  document.getElementById('nombre-paciente').value = paciente.nombres;
  document.getElementById('telefono-paciente').value = paciente.telefono;
  document.getElementById('correo-paciente').value = paciente.correo;
  document.getElementById('direccion-paciente').value = paciente.direccion;

  modalPaciente.style.display = 'flex';
}

function cerrarModalPaciente() {
  modalPaciente.style.display = 'none';
}

function limpiarFormularioPaciente() {
  document.getElementById('documento-paciente').value = '';
  document.getElementById('nombre-paciente').value = '';
  document.getElementById('telefono-paciente').value = '';
  document.getElementById('correo-paciente').value = '';
  document.getElementById('direccion-paciente').value = '';
}

async function guardarPaciente() {
  const documento = document.getElementById('documento-paciente').value;
  const nombre = document.getElementById('nombre-paciente').value;
  const telefono = document.getElementById('telefono-paciente').value;
  const correo = document.getElementById('correo-paciente').value;
  const direccion = document.getElementById('direccion-paciente').value;

  const datos = {t1: documento, t2: nombre, t3: telefono, t4: correo, t5: direccion };

  try {
    if (modo === 'crear-paciente') {
      await fetch(apiPacientes, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
    } else {
      await fetch(`${apiPacientes}/${pacienteEditando}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });
    }
    cerrarModalPaciente();
    cargarDatos('pacientes');
  } catch (error) {
    alert('Error al guardar paciente: ' + error.message);
  }
}

async function eliminarPaciente(id) {
  if (!confirm('¿Confirmas eliminar este paciente?')) return;
  try {
    await fetch(`${apiPacientes}/${id}`, { method: 'DELETE' });
    cargarDatos('pacientes');
  } catch (error) {
    alert('Error al eliminar paciente: ' + error.message);
  }
}
