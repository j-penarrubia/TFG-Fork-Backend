let calendar;
const navbar = document.querySelector('.navbar');

async function cargarEmpresas() {
  resetCamposFormulario('formEmpresaForm');
  try {
    const res = await fetch('/api/empresas');
    const empresas = await res.json();

    const tbody = document.querySelector('#tablaEmpresas tbody');
    tbody.innerHTML = '';

    empresas.forEach(e => {
      const tr = document.createElement('tr');

      tr.setAttribute('data-id-empresa', e.id);

      tr.innerHTML = `
    <td>${e.nombre}</td>
    <td>${e.cif}</td>
    <td>${e.sector}</td>
    <td>
      <button onclick="verTrabajadoresDeEmpresa(${e.id})">
        Ver trabajadores
      </button>
    </td>
  `;

      tbody.appendChild(tr);
    });

    const selector = document.getElementById('empresaTrabajador');
    selector.innerHTML = '<option value="">-- Selecciona una empresa --</option>';
    empresas.forEach(e => {
      const opt = document.createElement('option');
      opt.value = e.id;
      opt.textContent = e.nombre;
      selector.appendChild(opt);
    });

  } catch (err) {
    console.error('Error al cargar empresas:', err);
  }
}

document.getElementById('formEmpresaForm')
  .addEventListener('submit', async e => {
    e.preventDefault();
    const data = {
      nombre: document.getElementById('nombre').value,
      cif: document.getElementById('cif').value,
      sector: document.getElementById('sector').value
    };
    try {
      await fetch('/api/empresas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      e.target.reset();
      inicializarEstiloInputsFlotantes();
      comprobarCamposFlotantes();
      cargarEmpresas();
      alert('Empresa creada correctamente');
    } catch (err) {
      console.error('Error al crear empresa:', err);
      alert('No se pudo crear empresa.\n' + err.message);
    }
  });




// Mostrar sección trabajadores
function mostrarSeccionTrabajadores() {
  navbar.style.display = 'flex';
  document.getElementById('seccionEmpresas').style.display = 'none';
  document.getElementById('seccionTrabajadores').style.display = 'block';
  cargarTrabajadores();
}


// Cargar trabajadores
async function cargarTrabajadores() {
  try {
    const res = await fetch('/api/trabajadores');
    const trs = await res.json();
    const tbody = document.querySelector('#tablaTrabajadores tbody');
    tbody.innerHTML = '';
    trs.forEach(t => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${t.nombre}</td>
        <td>${t.apellidos}</td>
        <td>${t.profesion || '-'}</td>
        <td>${t.empresa?.nombre || 'Sin empresa'}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error al cargar trabajadores:', err);
  }
}

// Crear trabajador
document.getElementById('formTrabajadorForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const datosCompletos = {
    nombre_usuario: document.getElementById('nombreUsuario').value,
    contraseña: document.getElementById('passwordUsuario').value,
    rol: 'trabajador',
    nombre: document.getElementById('nombreTrabajador').value,
    apellidos: document.getElementById('apellidosTrabajador').value,
    profesion: document.getElementById('profesionTrabajador').value,
    id_empresa: parseInt(document.getElementById('empresaTrabajador').value)
  };

  try {
    const res = await fetch('/api/trabajadores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datosCompletos)
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.detalles || 'Error desconocido');
    }

    const data = await res.json();
    console.log('Trabajador creado:', data);
    alert('Trabajador creado correctamente');
    document.getElementById('formTrabajadorForm').reset();
    comprobarCamposFlotantes();
    cargarTrabajadores();
  } catch (error) {
    console.error('Error al crear trabajador:', error);
    alert('No se pudo crear el trabajador.\n' + error.message);
  }
});

async function cargarViviendas() {
  try {
    const res = await fetch('/api/viviendas');
    const vs = await res.json();
    const tbody = document.querySelector('#tablaViviendas tbody');
    tbody.innerHTML = '';
    vs.forEach(v => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${v.direccion}</td>
        <td>${v.escalera}</td>
        <td>${v.piso}</td>
        <td>${v.letra}</td>
        <td>${v.habitaciones}</td>
        <td>${v.metros_cuadrados}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error al cargar viviendas:', err);
  }
}

document.getElementById('formViviendaForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    direccion: document.getElementById('direccion').value,
    escalera: document.getElementById('escalera').value,
    piso: document.getElementById('piso').value,
    letra: document.getElementById('letra').value,
    habitaciones: document.getElementById('habitaciones').value,
    metros_cuadrados: document.getElementById('metros_cuadrados').value,
    observaciones: document.getElementById('observaciones').value,
  };

  try {
    await fetch('/api/viviendas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    e.target.reset();
    comprobarCamposFlotantes();
    cargarViviendas();
    alert('Vivienda creada correctamente');
  } catch (error) {
    console.error('Error al crear vivienda:', error);
    alert('No se pudo crear la vivienda.\n' + error.message);
  }
});

// Crear inquilino
document.getElementById('formInquilinoForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const viviendaInput = document.getElementById('viviendaInquilino').value;
  const viviendaId = viviendaInput.trim() === '' ? null : parseInt(viviendaInput);

  const datosCompletos = {
    nombre_usuario: document.getElementById('nombreUsuarioInquilino').value,
    contraseña: document.getElementById('passwordUsuarioInquilino').value,
    rol: 'inquilino',

    nombre: document.getElementById('nombreInquilino').value,
    apellidos: document.getElementById('apellidosInquilino').value,
    fecha_nacimiento: document.getElementById('fecha_nacimiento').value,
    dni: document.getElementById('dni').value,
    telefono: document.getElementById('telefono').value,
    vivienda_id: viviendaId
  };

  try {
    const res = await fetch('/api/inquilinos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datosCompletos)
    });

    if (!res.ok) throw new Error('Error al crear inquilino');

    const data = await res.json();
    console.log('Inquilino creado:', data);
    alert('Inquilino creado correctamente');
    document.getElementById('formInquilinoForm').reset();
    comprobarCamposFlotantes()
    cargarInquilinos();
  } catch (error) {
    console.error('Error al crear inquilino:', error);
    alert('No se pudo crear el inquilino.\n' + error.message);
  }
});

async function cargarInquilinos() {
  try {
    const res = await fetch('/api/inquilinos');
    const ins = await res.json();
    const tbody = document.querySelector('#tablaInquilinos tbody');
    tbody.innerHTML = '';

    ins.forEach(i => {
      const viviendaTexto = i.vivienda
        ? `${i.vivienda.direccion || '-'} Esc. ${i.vivienda.escalera || '-'}, Piso ${i.vivienda.piso || '-'}, Letra ${i.vivienda.letra || '-'}`
        : 'Sin vivienda';

      const tr = document.createElement('tr');
      tr.setAttribute('data-id-inquilino', i.id);

      tr.innerHTML = `
        <td>${i.nombre}</td>
        <td>${i.apellidos}</td>
        <td>${i.fecha_nacimiento}</td>
        <td>${i.dni}</td>
        <td>${viviendaTexto}</td>
         <td>
          <button onclick="mostrarSelectorVivienda(${i.id})">Asignar casa</button>
          <div id="selector-${i.id}" style="display:none; margin-top:5px;"></div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error al cargar inquilinos:', err);
  }
}

function mostrarSeccion(id, event = null) {
   navbar.style.display = 'flex';
  if (event) event.preventDefault();
  navbar.style.display = 'flex';
  if (event) event.preventDefault();
  // Ocultamos todas las secciones del #main
  const secciones = document.querySelectorAll("#main section");
  secciones.forEach(seccion => {
    if (seccion.style.display !== "none") {
      // Ocultar con animación de salida
      gsap.to(seccion, {
        opacity: 0,
        y: 20,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          seccion.style.display = "none";
        }
      });
    } else {
      seccion.style.display = "none"; // por si acaso
    }
  });

  // Ocultamos el panel principal y el hero (pantalla de inicio)
  const hero = document.querySelector(".hero");
  const opciones = document.querySelector(".opciones");
  if (hero) hero.style.display = "none";
  if (opciones) opciones.style.display = "none";

  // Mostramos la sección solicitada
  const objetivo = document.getElementById(id);
  if (objetivo) {
    setTimeout(() => {
      objetivo.style.display = "block";
      gsap.fromTo(objetivo,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
      );
    }, 300); // espera a que termine la animación de salida


    // Si viene de una tarjeta (card), hacemos scroll al título
    const desdeCard = event?.target?.closest(".card");
    if (desdeCard) {
      const titulo = objetivo.querySelector("h1, h2, h3");
      if (titulo) {
        titulo.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        objetivo.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  // Quitamos la clase activa de todos los enlaces del menú
  document.querySelectorAll(".nav-links ul li a").forEach(link => {
    const onclick = link.getAttribute("onclick");
    const esBotonDeSeccion = onclick && onclick.includes("mostrarSeccion");
    const activa = esBotonDeSeccion && onclick.includes(id);
    link.classList.toggle("active", activa);
    if (activa) moverResaltador(link);
  });



  // Mostrar solo la parte de listado de la sección
  if (id === 'seccionEmpresas') { mostrarSubseccion('listadoEmpresas'); cargarEmpresas(); }
  if (id === 'seccionTrabajadores') { mostrarSubseccion('listadoTrabajadores'); cargarTrabajadores(); }
  if (id === 'crearVivienda') { mostrarSubseccion('listadoViviendas'); cargarViviendas(); }
  if (id === 'seccionInquilinos') { mostrarSubseccion('listadoInquilinos'); cargarInquilinos(); }
  if (id === 'seccionIncidencias') { cargarIncidencias(); }
}



function mostrarSubseccion(id) {
  const contenedores = [
    'listadoEmpresas', 'formEmpresa',
    'listadoTrabajadores', 'formTrabajador',
    'listadoViviendas', 'formVivienda',
    'listadoInquilinos', 'formInquilino'
  ];

  contenedores.forEach(divId => {
    const div = document.getElementById(divId);
    if (div) div.style.display = 'none';
  });


  const mostrar = document.getElementById(id);
  if (mostrar) mostrar.style.display = 'block';


  const mapaSecciones = {
    formEmpresa: 'seccionEmpresas',
    formTrabajador: 'seccionTrabajadores',
    formVivienda: 'crearVivienda',
    formInquilino: 'seccionInquilinos'
  };

  const seccionBoton = mapaSecciones[id];
  if (seccionBoton) {
    const cont = document.getElementById(seccionBoton);
    const btn = cont.querySelector('.boton-agregar');
    if (btn) {
      const icono = btn.querySelector('.material-symbols-outlined');
      btn.setAttribute('data-tooltip', 'Volver a la lista');
      icono.textContent = 'remove';
    }
  }

}




function mostrarFormulario(id) {
  const form = document.getElementById(id);
  if (!form) return;
  form.style.display = (form.style.display === 'block') ? 'none' : 'block';
}

async function verTrabajadoresDeEmpresa(idEmpresa) {
  const filaEmpresa = document.querySelector(`tr[data-id-empresa="${idEmpresa}"]`);
  if (!filaEmpresa) return;

  const siguiente = filaEmpresa.nextElementSibling;
  if (siguiente && siguiente.classList.contains('subrow')) {
    siguiente.remove();
    return;
  }

  try {

    const res = await fetch(`/api/trabajadores?empresa=${idEmpresa}`);
    const trabajadores = await res.json();

    const subFila = document.createElement('tr');
    subFila.classList.add('subrow');

    const celda = document.createElement('td');
    celda.setAttribute('colspan', 4); // 4 columnas: Nombre, CIF, Sector, Acción

    let html = `
      <table class="inner-table">
        <thead>
          <tr>
            <th>Nombre</th><th>Apellidos</th><th>Profesión</th>
          </tr>
        </thead>
        <tbody>
    `;
    trabajadores.forEach(t => {
      html += `
        <tr>
          <td>${t.nombre}</td>
          <td>${t.apellidos}</td>
          <td>${t.profesion || '-'}</td>
        </tr>
      `;
    });
    html += `</tbody></table>`;

    celda.innerHTML = html;
    subFila.appendChild(celda);

    filaEmpresa.parentNode.insertBefore(subFila, filaEmpresa.nextSibling);

  } catch (error) {
    console.error('Error al obtener trabajadores:', error);
  }
}
async function cargarViviendasDisponibles() {
  try {
    const res = await fetch('/api/viviendas?disponible=true');
    const viviendas = await res.json();

    const selector = document.getElementById('viviendaInquilino');
    selector.innerHTML = '<option value="">-- Selecciona una vivienda disponible --</option>';

    viviendas.forEach(v => {
      const option = document.createElement('option');
      option.value = v.id;
      option.textContent = `${v.direccion} - Esc. ${v.escalera || '-'} - Piso ${v.piso || '-'} - Letra ${v.letra || '-'}`;
      selector.appendChild(option);
      console.log('Respuesta recibida:', viviendas);
    });
  } catch (error) {
    console.error('Error al cargar viviendas disponibles:', error);
  }
}
async function mostrarSelectorVivienda(idInquilino) {
  try {
    const div = document.getElementById(`selector-${idInquilino}`);
    div.innerHTML = 'Cargando...';
    div.style.display = 'block';

    const res = await fetch('/api/viviendas?disponible=true');
    const viviendas = await res.json();

    const select = document.createElement('select');
    select.innerHTML = '<option value="">-- Selecciona vivienda --</option>';
    viviendas.forEach(v => {
      const option = document.createElement('option');
      option.value = v.id;
      option.textContent = `${v.direccion} Esc. ${v.escalera || '-'} Piso ${v.piso || '-'} Letra ${v.letra || '-'}`;
      select.appendChild(option);
    });

    const btn = document.createElement('button');
    btn.textContent = 'Asignar';
    btn.onclick = async () => {
      const vivienda_id = select.value;
      if (!vivienda_id) {
        alert('Selecciona una vivienda');
        return;
      }

      try {
        const res = await fetch(`/api/inquilinos/${idInquilino}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ vivienda_id })
        });

        if (!res.ok) throw new Error('No se pudo asignar la vivienda');

        // Cargar los datos actualizados de ese inquilino
        const datosActualizados = await fetch(`/api/inquilino/${idInquilino}`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        if (!datosActualizados.ok) {
          const texto = await datosActualizados.text();
          console.error('Respuesta no OK:', texto);
          throw new Error('No se pudo obtener los datos del inquilino');
        }
        let inquilino;
        try {
          inquilino = await datosActualizados.json();
        } catch (err) {
          const texto = await datosActualizados.text();
          console.error('Respuesta no es JSON válida:', texto);
          alert('Error al obtener los datos del inquilino');
          return; // Salgo si no se pudo obtener el JSON
        }

        // Obtener texto formateado de la vivienda
        const viviendaTexto = inquilino.vivienda
          ? `${inquilino.vivienda.direccion || '-'} Esc. ${inquilino.vivienda.escalera || '-'}, Piso ${inquilino.vivienda.piso || '-'}, Letra ${inquilino.vivienda.letra || '-'}`
          : 'Sin vivienda asignada';

        // Actualizamos solo la celda de la vivienda en la fila
        const fila = document.querySelector(`#tablaInquilinos tr[data-id-inquilino="${idInquilino}"]`);
        fila.cells[4].textContent = viviendaTexto;

        // Ocultamos el selector
        div.style.display = 'none';
        alert('Vivienda asignada correctamente');

      } catch (error) {
        console.error('Error al asignar vivienda:', error);
        alert('Error al asignar vivienda');
      }
    };

    div.innerHTML = '';
    div.appendChild(select);
    div.appendChild(btn);

  } catch (err) {
    console.error('Error al mostrar selector:', err);
    alert('Error al obtener viviendas disponibles');
  }
}
// Archivo: adminScript.js

/**
 * Función para ocultar el hero y mostrar el panel de opciones con animaciones GSAP
 */
function mostrarOpciones(event) {
  // 1. Prevenir comportamiento por defecto del enlace
  if (event) event.preventDefault();

  // 2. Obtener referencias
  const opciones = document.getElementById("panel");
  const heroSection = document.querySelector(".hero");

  // 3. Crear timeline con duración y easing por defecto
  const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power2.out" } });

  // 4. Animar salida del hero: sube y se desvanece
  tl.to(heroSection, {
    y: -80,
    opacity: 0,
    onComplete: () => {
      // 5. Al finalizar, ocultamos el hero y mostramos el panel
      heroSection.style.display = "none";
      opciones.style.display = "flex";
    }
  });

  // 6. Animar entrada del panel: baja desde arriba
  tl.from(opciones, {
    y: -200,
    opacity: 0
  });

  // 7. Animar las tarjetas .card una a una
  gsap.fromTo(".card",
    { opacity: 0 },
    {
      y: -300,
      opacity: 1,
      duration: 0.4,
      ease: "power2.out",
      stagger: 0.1,
      clearProps: "all"
    }
  );

  // 8. Hacer scroll suave al panel
  opciones.scrollIntoView({ behavior: "smooth", block: "start" });
}



window.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  const h3 = hero.querySelector("h3");
  const h1 = hero.querySelector("h1");
  const boton = hero.querySelector(".hero-button");
  navbar.style.display = 'none';

  // Ocultamos los elementos para animarlos desde 0
  gsap.set([h3, h1, boton], { opacity: 0, y: 50 });

  // Aparece la sección hero primero
  gsap.fromTo(hero,
    { opacity: 0 },
    { opacity: 1, duration: 1, ease: "power2.out" }
  );

  // Animamos los textos uno tras otro con retraso
  gsap.to(h3, { opacity: 1, y: 0, duration: 1, delay: 0.5, ease: "power2.out" });
  gsap.to(h1, { opacity: 1, y: 0, duration: 1, delay: 1, ease: "power2.out" });
  gsap.to(boton, { opacity: 1, y: 0, duration: 1, delay: 1.5, ease: "power2.out" });
});

async function verDetallesIncidencia(idIncidencia) {
  const fila = document.querySelector(`tr[data-id-incidencia="${idIncidencia}"]`);
  const existente = fila.nextElementSibling;
  if (existente && existente.classList.contains('subrow')) {
    existente.remove();
    return;
  }

  document.querySelectorAll('.subrow').forEach(r => r.remove());

  try {
    const [resIncidencias, resViviendas, resTrabajadores] = await Promise.all([
      fetch('/api/incidencias'),
      fetch('/api/viviendas'),
      fetch('/api/trabajadores')
    ]);

    const [incidencias, viviendas, trabajadores] = await Promise.all([
      resIncidencias.json(),
      resViviendas.json(),
      resTrabajadores.json()
    ]);

    const incidencia = incidencias.find(i => parseInt(i.id) === parseInt(idIncidencia));
    const subFila = document.createElement('tr');
    subFila.classList.add('subrow');

    const celda = document.createElement('td');
    celda.setAttribute('colspan', 5);

    const obtenerNombreTrabajador = (id) => {
      const t = trabajadores.find(t => t.id === id);
      return t ? `${t.nombre} ${t.apellidos}` : `#${id || 'N/A'}`;
    };

    const obtenerProfesionTrabajador = (id) => {
      const t = trabajadores.find(t => t.id === id);
      return t ? `${t.profesion}` : `#${id || 'N/A'}`;
    };

    celda.innerHTML = `
      <form onsubmit="guardarIncidencia(event, ${idIncidencia})">
        <table class="inner-table">
          <thead>
            <tr>
              <th style = "width: 250px;">Asignar Trabajador</th>
              <th style = "width: 200px;">Asignar Fecha visita</th>
              <th>Descripción</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <select id="selectOficio" onchange="filtrarPorProfesion()">
                  <option value="">-- Profesión --</option>
                  <option value="carpintero">Carpintero</option>
                  <option value="electricista">Electricista</option>
                  <option value="fontanero">Fontanero</option>
                  <option value="cerrajero">Cerrajero</option>
                  <option value="pintor">Pintor</option>
                  <option value="cristalero">Cristalero</option>
                  <option value="servicio técnico">Servicio Técnico</option>
                  <option value="transportista">Transportista</option>
                </select>
                <select name="id_trabajador" id="id_trabajador">

                </select>
              </td>
              <td>
                <input type="datetime-local" name="fecha_visita" value="${incidencia.fecha_visita ? toDatetimeLocalString(new Date(incidencia.fecha_visita)) : ''}">
                 <button type="button" id="abrirCalendario">Ver calendario</button>
              </td>
              <td>
                <textarea name="descripcion" rows="2" disabled colspan="2">${incidencia.descripcion || ''}</textarea>
              </td>
              <input type="hidden" name="id_vivienda" value=${incidencia.id_vivienda}>
            </tr>
            <tr>
              <td colspan="6" style="background-color: white; border-bottom: none;">
                <br>
                  <button type="submit">Guardar cambios</button>
                <br>
              </td>

            </tr>
            ${incidencia.seguimiento && incidencia.seguimiento.length > 0 ? `
          <tr>
           <td colspan="6" style="background-color: white; border-bottom: none;">
            <h3 style="font-size: 1.2em; font-weight: bold; padding: 8px; margin: 0;">
              Seguimiento de la incidencia
            </h3>
          </td>
          </tr>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Trabajador</th>
              <th colspan="3">Mensaje</th>
            </tr>
          </thead>
          ${incidencia.seguimiento.map(s => `
            <tr>
              <td>
                <strong>${new Date(s.fecha).toLocaleString()}</strong>
              </td>
              <td>
                ${obtenerNombreTrabajador(s.trabajador)} (${obtenerProfesionTrabajador(s.trabajador)})
              </td>
              <td colspan="2">
                ${s.mensaje}
              </td>
            </tr>
          `).join('')}
        ` : ''}
          </tbody>
        </table>
        
      </form>
    `;

    subFila.appendChild(celda);
    fila.parentNode.insertBefore(subFila, fila.nextSibling);

    // Encuentra el input recién insertado
    const inputFecha = celda.querySelector('input[name="fecha_visita"]');

    // Convertir a input visible tipo text para usar Flatpickr
    const visualInput = document.createElement('input');
    visualInput.type = 'text';
    visualInput.placeholder = 'Selecciona fecha y hora';
    visualInput.value = inputFecha.value; // copiar valor actual

    // Ocultar el original
    inputFecha.style.display = 'none';

    // Insertar el nuevo input visual antes del original
    inputFecha.parentNode.insertBefore(visualInput, inputFecha);

    // Cargar Flatpickr
    const flatpickrLink = document.createElement('link');
    flatpickrLink.rel = 'stylesheet';
    flatpickrLink.href = 'https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css';
    document.head.appendChild(flatpickrLink);

    const flatpickrScript = document.createElement('script');
    flatpickrScript.src = 'https://cdn.jsdelivr.net/npm/flatpickr';
    flatpickrScript.onload = () => {
      const flatpickrLocale = document.createElement('script');
      flatpickrLocale.src = 'https://cdn.jsdelivr.net/npm/flatpickr/dist/l10n/es.js';
      flatpickrLocale.onload = () => {
        flatpickr(visualInput, {
          locale: 'es',
          enableTime: true,
          dateFormat: 'Y-m-d\\TH:i',
          altInput: true,
          altFormat: 'd F Y H:i',
          time_24hr: true,
          defaultDate: inputFecha.value,
          minTime: "09:00",
          maxTime: "20:00",
          disable: [
            function (date) {
              return (date.getDay() === 0 || date.getDay() === 6);
            }
          ],
          minuteIncrement: 60,
          onChange: function (selectedDates, dateStr) {
            inputFecha.value = dateStr;
          }
        });
      };
      document.body.appendChild(flatpickrLocale);
    };
    document.body.appendChild(flatpickrScript);

    document.getElementById('abrirCalendario').addEventListener('click', () => {
      const modal = document.getElementById('modalCalendario');
      modal.style.display = 'block';

      if (!modal.dataset.iniciado) {
        calendar = new FullCalendar.Calendar(document.getElementById('calendario'), {
          initialView: 'timeGridWeek',
          locale: 'es',
          height: 'auto',
          slotMinTime: "09:00:00",
          slotMaxTime: "21:00:00",
          slotDuration: "01:00:00",
          allDaySlot: false,
          slotLabelFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
          hiddenDays: [0, 6],

          events: []
        });

        calendar.render();
        modal.dataset.iniciado = true;
      }
    });

    document.getElementById('cerrarCalendario').addEventListener('click', () => {
      document.getElementById('modalCalendario').style.display = 'none';
    });

  } catch (err) {
    console.error('Error al cargar detalles de incidencia:', err);
  }
}

async function filtrarPorProfesion() {
  const profesion = document.getElementById('selectOficio').value;
  const res = await fetch(`/api/trabajadores?profesion=${encodeURIComponent(profesion)}`);
  console.log("El res: ", res)
  const listadoTrabajadores = await res.json();

  console.log("lista de trabajadores", listadoTrabajadores)

  const todosLosEventos = [];

  for (const t of listadoTrabajadores) {
    const resIncidencias = await fetch(`/api/incidencias?id_trabajador=${encodeURIComponent(t.id)}`);
    const incidencias = await resIncidencias.json();

    const color = colorDesdeTexto(t.nombre + t.apellidos);

    const eventos = incidencias
      .filter(i => i.fecha_visita)
      .map(i => ({
        title: `${t.nombre}`,
        start: new Date(i.fecha_visita),
        backgroundColor: color,
        borderColor: color,
      }));

    todosLosEventos.push(...eventos);
  }

  actualizarEventos(todosLosEventos);

  document.getElementById('id_trabajador').innerHTML =

    `<option value="">--Trabajador--</option>
      ${listadoTrabajadores.map(t => `
        <option value="${t.id}">${t.nombre} ${t.apellidos}</option>
      `).join('')}`
}

function actualizarEventos(eventos) {
  if (!calendar) return; // Asegúrate de que está definido

  calendar.removeAllEvents();
  calendar.addEventSource(eventos);
}

function colorDesdeTexto(texto) {
  let hash = 0;
  for (let i = 0; i < texto.length; i++) {
    hash = texto.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = `hsl(${hash % 360}, 70%, 70%)`; // Color pastel
  return color;
}

async function guardarIncidencia(e, id) {
  e.preventDefault();
  const form = e.target;

  const data = {
    id_vivienda: parseInt(form.id_vivienda.value),
    id_trabajador: parseInt(form.id_trabajador.value),
    fecha_visita: form.fecha_visita.value || null,
    descripcion: form.descripcion.value || ''
  };

  try {
    await fetch(`/api/incidencias/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    alert('Incidencia actualizada correctamente');
    cargarIncidencias();
  } catch (err) {
    console.error('Error al actualizar incidencia:', err);
    alert('No se pudo guardar la incidencia.\n' + err.message);
  }
}

async function cargarIncidencias() {
  try {
    const [resIncidencias, resViviendas, resTrabajadores] = await Promise.all([
      fetch('/api/incidencias'),
      fetch('/api/viviendas'),
      fetch('/api/trabajadores')
    ]);

    const [incidencias, viviendas, trabajadores] = await Promise.all([
      resIncidencias.json(),
      resViviendas.json(),
      resTrabajadores.json()
    ]);

    console.log(incidencias);

    const tbody = document.querySelector('#tablaIncidencias tbody');
    tbody.innerHTML = '';

    incidencias.forEach(i => {
      const vivienda = viviendas.find(v => v.id === i.id_vivienda);
      const trabajador = trabajadores.find(t => t.id === i.id_trabajador);

      const tr = document.createElement('tr');
      tr.setAttribute('data-id-incidencia', i.id);
      tr.innerHTML = `
        <td>${vivienda.direccion} ${vivienda.escalera ? `, Esc. ${vivienda.escalera}` : ''}, ${vivienda.piso ? `${vivienda.piso}º` : ''}${vivienda.letra ? vivienda.letra : ''}</td>
        <td>${trabajador ? `${trabajador.nombre} ${trabajador.apellidos}` : 'Sin trabajador'}</td>
        <td>${i.fecha_visita ? formatearFechaLegible(new Date(i.fecha_visita)) : 'Sin asignar'}</td>
        <td>${i.solucionada ? 'Sí' : 'No'}</td>
        <td><button onclick="verDetallesIncidencia(${i.id})">Ver detalles</button></td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error al cargar incidencias:', err);
  }
}

function moverResaltador(link) {
  const resaltador = document.getElementById("resaltador-menu");
  const linkRect = link.getBoundingClientRect();
  const navRect = link.closest(".nav-links ul").getBoundingClientRect();

  gsap.to(resaltador, {
    x: linkRect.left - navRect.left,
    width: linkRect.width,
    duration: 0.6,
    ease: "power2.out"
  });
}
function comprobarCamposFlotantes() {
  document.querySelectorAll('.inputBox input, .inputBox select, .inputBox textarea').forEach(campo => {
    if (campo.value.trim() !== "") {
      campo.classList.add("con-dato");
    } else {
      campo.classList.remove("con-dato");
    }
  });
}

function toDatetimeLocalString(date) {
  const pad = (n) => n.toString().padStart(2, '0');
  return (
    date.getFullYear() +
    '-' + pad(date.getMonth() + 1) +
    '-' + pad(date.getDate()) +
    'T' + pad(date.getHours()) +
    ':' + pad(date.getMinutes())
  );
}

function formatearFechaLegible(fechaISO) {
  const fecha = new Date(fechaISO);

  const opcionesFecha = { day: 'numeric', month: 'long' };
  const fechaStr = fecha.toLocaleDateString('es-ES', opcionesFecha);
  const horaStr = fecha.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  return `${fechaStr} a las ${horaStr}`;
}
// Activar flotación de etiquetas si hay texto o selección
function inicializarEstiloInputsFlotantes() {
  const campos = document.querySelectorAll('.inputBox input, .inputBox select, .inputBox textarea');

  campos.forEach(campo => {
    const actualizarClase = () => {
      if (campo.value.trim() !== '') {
        campo.classList.add('con-dato');
      } else {
        campo.classList.remove('con-dato');
      }
    };

    // Comprobar al cargar
    actualizarClase();

    // Comprobar al escribir o cambiar
    campo.addEventListener('input', actualizarClase);
    campo.addEventListener('change', actualizarClase);
  });
}
function comprobarCamposFlotantes() {
  document.querySelectorAll('.inputBox input, .inputBox select, .inputBox textarea').forEach(campo => {
    if (campo.value.trim() !== "") {
      campo.classList.add("con-dato");
    } else {
      campo.classList.remove("con-dato");
    }
  });
}

function resetCamposFormulario(idFormulario) {
  const formulario = document.getElementById(idFormulario);
  if (!formulario) return;

  // Recorre todos los inputs, textareas y selects
  formulario.querySelectorAll('input, textarea, select').forEach(campo => {
    campo.value = ''; // Vacía el valor
    campo.classList.remove('con-dato'); // Borra clase flotante
  });

  // Si tienes estilos flotantes, actualízalos también
  comprobarCamposFlotantes();
}

document.addEventListener("DOMContentLoaded", () => {
  cargarEmpresas();
  cargarTrabajadores();
  cargarViviendas();
  cargarInquilinos();
  cargarIncidencias();
  cargarViviendasDisponibles();
  inicializarEstiloInputsFlotantes();
});