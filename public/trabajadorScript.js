let trabajadores = [];
let calendar;
let eventos = [];


document.addEventListener("DOMContentLoaded", function () {
    mostrarSeccion('incidenciasSection');
    const id_trabajador = getCookie('id_usuario');

    fetch(`/api/incidencias?id_trabajador=${encodeURIComponent(id_trabajador)}`)
        .then(res => res.json())
        .then(data => {
            incidenciasGlobal = data;
            console.log(data);

            data.forEach(i => {
                if (i.fecha_visita) {
                    eventos.push({
                        title: i.vivienda?.inquilino?.nombre && i.vivienda?.inquilino?.apellidos
                            ? `${i.vivienda.inquilino.nombre} ${i.vivienda.inquilino.apellidos}`
                            : 'Incidencia',
                        start: new Date(i.fecha_visita),
                        backgroundColor: '#2563eb',
                        borderColor: '#1d4ed8',
                        textColor: '#ffffff'
                    });
                }
            });

            const tabla = document.getElementById('tablaIncidencias');
            const tbody = tabla.querySelector('tbody');

            const tablaDia = document.getElementById('tablaIncidenciasHoy');
            const tbodyDia = tablaDia.querySelector('tbody');

            function crearFilaIncidencia(i, onClickHandler) {
                const tr = document.createElement('tr');

                const td1 = document.createElement('td');
                td1.innerHTML = `${i.vivienda.direccion}, Esc. ${i.vivienda.escalera} Piso: ${i.vivienda.piso} ${i.vivienda.letra}`;
                tr.appendChild(td1);

                td1.style.cursor = 'pointer';
                td1.addEventListener('click', () => {
                    const nextRow = tr.nextSibling;
                    if (nextRow && nextRow.classList.contains('seguimiento-row')) {
                        nextRow.remove();
                    } else if (i.seguimiento && i.seguimiento.length > 0) {
                        const seguimientoTr = document.createElement('tr');
                        seguimientoTr.classList.add('seguimiento-row');

                        const seguimientoTd = document.createElement('td');
                        seguimientoTd.colSpan = 5;
                        seguimientoTd.innerHTML =
                            `
                            <div style="background: #f9f9f9; padding: 10px;">
                                <h3 style="margin-bottom: 10px;">Seguimiento de la incidencia</h3>
                                <table style="width: 100%;">
                                    <thead>
                                        <tr>
                                            <th>Fecha</th>
                                            <th>Trabajador</th>
                                            <th colspan="2">Mensaje</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${i.seguimiento.map(s => `
                                            <tr>
                                                <td><strong>${new Date(s.fecha).toLocaleString()}</strong></td>
                                                <td>${obtenerNombreTrabajador(s.trabajador)} (${obtenerProfesionTrabajador(s.trabajador)})</td>
                                                <td colspan="2">${s.mensaje}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        `;
                        seguimientoTr.appendChild(seguimientoTd);
                        tr.parentNode.insertBefore(seguimientoTr, tr.nextSibling);
                    }
                });

                const td2 = document.createElement('td');
                td2.innerHTML = `${i.vivienda.inquilino.nombre} ${i.vivienda.inquilino.apellidos} (${i.vivienda.inquilino.telefono})`;
                tr.appendChild(td2);

                const fecha = i.fecha_visita ? new Date(i.fecha_visita) : null;
                const fechaStr = fecha
                    ? fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
                    : 'Sin asignar';
                const horaStr = fecha
                    ? fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false })
                    : '';

                const td3 = document.createElement('td');

                if (onClickHandler != crearFormularioIncidenciaDiaria) {
                    td3.innerHTML = fecha ? `${fechaStr} ${horaStr}` : 'Sin asignar';
                } else {
                    td3.innerHTML = fecha ? `${horaStr}` : 'Sin asignar';
                }
                tr.appendChild(td3);

                const td4 = document.createElement('td');
                td4.textContent = i.descripcion;
                tr.appendChild(td4);

                const td5 = document.createElement('td');
                const btn = document.createElement('button');
                btn.textContent = 'Actualizar incidencia';
                btn.setAttribute('data-incidencia', JSON.stringify(i));
                btn.onclick = function () {
                    onClickHandler(btn, false);
                };
                td5.appendChild(btn);
                tr.appendChild(td5);

                return tr;
            }

            data.forEach(i => {
                const filaGeneral = crearFilaIncidencia(i, crearFormularioIncidencia);
                tbody.appendChild(filaGeneral);

                if (i.fecha_visita) {
                    const fecha = new Date(i.fecha_visita);
                    const hoy = new Date();
                    const esHoy = fecha.getFullYear() === hoy.getFullYear() &&
                        fecha.getMonth() === hoy.getMonth() &&
                        fecha.getDate() === hoy.getDate();

                    if (esHoy) {
                        const filaHoy = crearFilaIncidencia(i, crearFormularioIncidenciaDiaria);
                        tbodyDia.appendChild(filaHoy);
                    }
                }
            });
        })
        .catch(error => {
            console.error('Error al cargar incidencias:', error);
        });
});

function getCookie(name) {
    const value = `; ${document.cookie} `;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift().trim();
}

function formatearFechaParaInput(fechaISO) {
    if (!fechaISO) return '';
    const d = new Date(fechaISO);
    const pad = n => n.toString().padStart(2, '0');
    return `${d.getFullYear()} -${pad(d.getMonth() + 1)} -${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())} `;
}

function crearFormularioIncidencia(data, deshabilitado = false) {
    const form = document.createElement('form');
    form.className = 'formulario-incidencia';
    form.style.border = '1px solid #ccc';
    form.style.padding = '10px';
    form.style.marginTop = '5px';
    form.style.backgroundColor = '#f9f9f9';

    const incidencia = JSON.parse(data.dataset.incidencia);

    const titulo = document.createElement('h3');
    titulo.textContent = 'Detalle de la incidencia'
    titulo.style.fontSize = '1.5rem';
    titulo.style.marginBottom = '1rem'; 
    form.appendChild(titulo);
    const labelDescripcion = document.createElement('label');
    labelDescripcion.textContent = 'Descripción:';
    const textarea = document.createElement('textarea');
    textarea.name = 'descripcion';
    textarea.rows = 2;
    textarea.value = incidencia.descripcion || '';
    textarea.disabled = true;
    labelDescripcion.appendChild(document.createElement('br'));
    labelDescripcion.appendChild(textarea);
    labelDescripcion.disabled = deshabilitado;
    form.appendChild(labelDescripcion);
    form.appendChild(document.createElement('br'));


    const labelFecha = document.createElement('label');
    labelFecha.textContent = 'Fecha Visita:';
    labelFecha.appendChild(document.createElement('br'));

    // Input REAL (datetime-local)
    const inputFecha = document.createElement('input');
    inputFecha.type = 'datetime-local';
    inputFecha.name = 'fecha_visita';
    inputFecha.value = formatearFechaParaInput(incidencia.fecha_visita);
    inputFecha.disabled = deshabilitado;
    inputFecha.style.display = 'none';
    labelFecha.appendChild(inputFecha);

    // Input visual para seleccionar
    const inputVisual = document.createElement('input');
    inputVisual.type = 'text';
    inputVisual.placeholder = 'Selecciona fecha y hora';
    inputVisual.disabled = deshabilitado;
    labelFecha.appendChild(inputVisual);

    // Añadir al formulario
    form.appendChild(labelFecha);
    form.appendChild(document.createElement('br'));

    // Cargar Flatpickr
    const flatpickrLink = document.createElement('link');
    flatpickrLink.rel = 'stylesheet';
    flatpickrLink.href = 'https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css';
    document.head.appendChild(flatpickrLink);

    const flatpickrScript = document.createElement('script');
    flatpickrScript.src = 'https://cdn.jsdelivr.net/npm/flatpickr';
    flatpickrScript.onload = () => {
        // Cargar idioma español
        const flatpickrLocale = document.createElement('script');
        flatpickrLocale.src = 'https://cdn.jsdelivr.net/npm/flatpickr/dist/l10n/es.js';
        flatpickrLocale.onload = () => {
            flatpickr(inputVisual, {
                locale: 'es',
                enableTime: true,
                dateFormat: 'Y-m-d\\TH:i',
                altInput: true,
                altFormat: 'l, d F Y H:i',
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

    const labelSeguimiento = document.createElement('label');
    labelSeguimiento.textContent = 'Evolución de la incidencia';
    const seguimiento = document.createElement('textarea');
    seguimiento.name = 'seguimiento';
    seguimiento.rows = 3;
    seguimiento.value = '';
    seguimiento.disabled = deshabilitado;
    labelSeguimiento.appendChild(document.createElement('br'));
    labelSeguimiento.appendChild(seguimiento);
    form.appendChild(labelSeguimiento);
    form.appendChild(document.createElement('br'));

    const labelCambio = document.createElement('label');
    labelCambio.textContent = 'Cambio de trabajador: ';
    const checkboxTrabajador = document.createElement('input');
    checkboxTrabajador.type = 'checkbox';
    checkboxTrabajador.name = 'checkboxTrabajador';
    checkboxTrabajador.className = 'checkbox-personalizado';
    checkboxTrabajador.disabled = deshabilitado;
    labelCambio.appendChild(checkboxTrabajador);
    form.appendChild(labelCambio);
    form.appendChild(document.createElement('br'));

    const labelSolucionada = document.createElement('label');
    labelSolucionada.textContent = 'Solucionada: ';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'checkbox-personalizado';
    checkbox.name = 'solucionada';
    checkbox.checked = incidencia.solucionada === true;
    checkbox.className = 'checkbox-personalizado';
    checkboxTrabajador.className = 'checkbox-personalizado';

    checkbox.disabled = deshabilitado;
    labelSolucionada.appendChild(checkbox);
    form.appendChild(labelSolucionada);
    form.appendChild(document.createElement('br'));

    const boton = document.createElement('button');
    boton.type = 'submit';
    boton.textContent = 'Actualizar';
    if (!deshabilitado) {
        form.appendChild(boton);
    }

    form.addEventListener('click', e => e.stopPropagation());

    // Evento submit del formulario
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const fecha = new Date(inputFecha.value);

        const datos = {
            id_trabajador: getCookie('id_usuario').toString(),
            fecha_visita: isNaN(fecha.getTime()) ? null : fecha.toISOString(),
            seguimiento: seguimiento.value,
            solucionada: checkbox.checked,
            cambioTrabajador: checkboxTrabajador.checked
        };

        fetch(`/api/incidencias/${incidencia.id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        })
            .then(res => {
                if (!res.ok) throw new Error('Error al actualizar');
                return res.json();
            })
            .then(data => {
                alert('Incidencia actualizada correctamente.');
                location.reload();
            })
            .catch(error => {
                console.error('Error al enviar:', error);
                alert('Hubo un error al actualizar la incidencia.');
            });
    });

    const contenedor = document.getElementById('contenidoFormulario');
    contenedor.innerHTML = '';
    contenedor.appendChild(form);

    const modal = document.getElementById('modalFormularioIncidencia');
    modal.style.display = 'flex';

    modal.querySelector('.cerrar-modal').onclick = () => modal.style.display = 'none';
    modal.onclick = e => {
        if (e.target === modal) modal.style.display = 'none';
    };
}

function crearFormularioIncidenciaDiaria(data, deshabilitado = false) {
    const form = document.createElement('form');
    form.className = 'formulario-incidencia';
    form.style.border = '1px solid #ccc';
    form.style.padding = '10px';
    form.style.marginTop = '5px';
    form.style.backgroundColor = '#f9f9f9';

    const incidencia = JSON.parse(data.dataset.incidencia);

    const labelDescripcion = document.createElement('label');
    labelDescripcion.textContent = 'Descripción:';
    const textarea = document.createElement('textarea');
    textarea.name = 'descripcion';
    textarea.rows = 2;
    textarea.value = incidencia.descripcion || '';
    textarea.disabled = true;
    labelDescripcion.appendChild(document.createElement('br'));
    labelDescripcion.appendChild(textarea);
    labelDescripcion.disabled = deshabilitado;
    form.appendChild(labelDescripcion);
    form.appendChild(document.createElement('br'));


    const labelFecha = document.createElement('label');
    labelFecha.textContent = 'Fecha Visita:';
    labelFecha.appendChild(document.createElement('br'));

    // Input REAL (datetime-local)
    const inputFecha = document.createElement('input');
    inputFecha.type = 'datetime-local';
    inputFecha.name = 'fecha_visita';
    inputFecha.value = formatearFechaParaInput(incidencia.fecha_visita);
    inputFecha.disabled = deshabilitado;
    inputFecha.style.display = 'none';
    labelFecha.appendChild(inputFecha);

    // Input visual para seleccionar
    const inputVisual = document.createElement('input');
    inputVisual.type = 'text';
    inputVisual.placeholder = 'Selecciona fecha y hora';
    inputVisual.disabled = deshabilitado;
    labelFecha.appendChild(inputVisual);

    // Añadir al formulario
    form.appendChild(labelFecha);
    form.appendChild(document.createElement('br'));

    // Cargar Flatpickr
    const flatpickrLink = document.createElement('link');
    flatpickrLink.rel = 'stylesheet';
    flatpickrLink.href = 'https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css';
    document.head.appendChild(flatpickrLink);

    const flatpickrScript = document.createElement('script');
    flatpickrScript.src = 'https://cdn.jsdelivr.net/npm/flatpickr';
    flatpickrScript.onload = () => {
        // Cargar idioma español
        const flatpickrLocale = document.createElement('script');
        flatpickrLocale.src = 'https://cdn.jsdelivr.net/npm/flatpickr/dist/l10n/es.js';
        flatpickrLocale.onload = () => {
            flatpickr(inputVisual, {
                locale: 'es',
                enableTime: true,
                dateFormat: 'Y-m-d\\TH:i',
                altInput: true,
                altFormat: 'l, d F Y H:i',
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

    const labelSeguimiento = document.createElement('label');
    labelSeguimiento.textContent = 'Evolución de la incidencia';
    const seguimiento = document.createElement('textarea');
    seguimiento.name = 'seguimiento';
    seguimiento.rows = 3;
    seguimiento.value = '';
    seguimiento.disabled = deshabilitado;
    labelSeguimiento.appendChild(document.createElement('br'));
    labelSeguimiento.appendChild(seguimiento);
    form.appendChild(labelSeguimiento);
    form.appendChild(document.createElement('br'));

    const calendarioBtn = document.createElement('button');
    calendarioBtn.type = "button";
    calendarioBtn.id = "abrirCalendario";
    calendarioBtn.textContent = "Ver mi calendario";

    calendarioBtn.addEventListener('click', () => {
        const modal = document.getElementById('modalCalendario');
        modal.style.display = 'block';

        setTimeout(() => {
            if (!modal.dataset.iniciado) {
                const calendar = new FullCalendar.Calendar(document.getElementById('calendario'), {
                    initialView: 'timeGridWeek',
                    locale: 'es',
                    height: 'auto',
                    slotMinTime: "09:00:00",
                    slotMaxTime: "21:00:00",
                    slotDuration: "01:00:00",
                    allDaySlot: false,
                    slotLabelFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
                    hiddenDays: [0, 6],
                    events: eventos
                });

                calendar.render();
                modal.dataset.iniciado = true;
            }
        }, 10);
    });

    // Cierre del modal
    const cerrarBtn = document.getElementById('cerrarCalendario');
    if (cerrarBtn) {
        cerrarBtn.addEventListener('click', () => {
            const modal = document.getElementById('modalCalendario');
            modal.style.display = 'none';
        });
    }

    form.appendChild(calendarioBtn);


    const labelCambio = document.createElement('label');
    labelCambio.textContent = 'Cambio de trabajador: ';
    const checkboxTrabajador = document.createElement('input');
    checkboxTrabajador.type = 'checkbox';
    checkboxTrabajador.name = 'checkboxTrabajador';
    checkboxTrabajador.className = 'checkbox-personalizado';
    checkboxTrabajador.disabled = deshabilitado;
    labelCambio.appendChild(checkboxTrabajador);
    form.appendChild(labelCambio);
    form.appendChild(document.createElement('br'));

    const labelSolucionada = document.createElement('label');
    labelSolucionada.textContent = 'Solucionada: ';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'checkbox-personalizado';
    checkbox.name = 'solucionada';
    checkbox.checked = incidencia.solucionada === true;
    checkbox.className = 'checkbox-personalizado';
    checkboxTrabajador.className = 'checkbox-personalizado';

    checkbox.disabled = deshabilitado;
    labelSolucionada.appendChild(checkbox);
    form.appendChild(labelSolucionada);
    form.appendChild(document.createElement('br'));

    const boton = document.createElement('button');
    boton.type = 'submit';
    boton.textContent = 'Actualizar';
    if (!deshabilitado) {
        form.appendChild(boton);
    }

    form.addEventListener('click', e => e.stopPropagation());

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const fecha = new Date(inputFecha.value);

        const datos = {
            id_trabajador: getCookie('id_usuario').toString(),
            fecha_visita: isNaN(fecha.getTime()) ? null : fecha.toISOString(),
            seguimiento: seguimiento.value,
            solucionada: checkbox.checked,
            cambioTrabajador: checkboxTrabajador.checked
        };

        fetch(`/api/incidencias/${incidencia.id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        })
            .then(res => {
                if (!res.ok) throw new Error('Error al actualizar');
                return res.json();
            })
            .then(data => {
                alert('Incidencia actualizada correctamente.');
                location.reload();
            })
            .catch(error => {
                console.error('Error al enviar:', error);
                alert('Hubo un error al actualizar la incidencia.');
            });
    });

    const contenedor = document.getElementById('contenidoFormularioDiario');
    contenedor.innerHTML = '';
    contenedor.appendChild(form);

    const modal = document.getElementById('modalFormularioIncidenciaDiaria');
    modal.style.display = 'flex';

    modal.querySelector('.cerrar-modal').onclick = () => modal.style.display = 'none';
    modal.onclick = e => {
        if (e.target === modal) modal.style.display = 'none';
    };
}

async function cargarTrabajadores() {
    try {
        const res = await fetch('/api/trabajadores');
        trabajadores = await res.json();
    } catch (error) {
        console.error("Error cargando trabajadores:", error);
    }
}

const obtenerNombreTrabajador = (id) => {
    const t = trabajadores.find(t => t.id === id);
    return t ? `${t.nombre} ${t.apellidos}` : `#${id || 'N/A'}`;
};

const obtenerProfesionTrabajador = (id) => {
    const t = trabajadores.find(t => t.id === id);
    return t ? `${t.profesion}` : `#${id || 'N/A'}`;
};

cargarTrabajadores();