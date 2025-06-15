document.addEventListener("DOMContentLoaded", function () {
    mostrarSeccion('incidenciasSection');
    const id_trabajador = getCookie('id_usuario');

    fetch(`/api/incidencias?id_trabajador=${encodeURIComponent(id_trabajador)}`)
        .then(res => res.json())
        .then(data => {
            incidenciasGlobal = data;

            const tabla = document.getElementById('tablaIncidencias');
            const tbody = tabla.querySelector('tbody');

            const tablaDia = document.getElementById('tablaIncidenciasHoy');
            const tbodyDia = tablaDia.querySelector('tbody');

            function crearFilaIncidencia(i, soloHora = false) {
                const tr = document.createElement('tr');

                const td1 = document.createElement('td');
                td1.textContent = `${i.vivienda.direccion}, Esc. ${i.vivienda.escalera} Piso: ${i.vivienda.piso} ${i.vivienda.letra}`;
                tr.appendChild(td1);

                const td2 = document.createElement('td');
                td2.textContent = `${i.vivienda.inquilino.nombre} ${i.vivienda.inquilino.apellidos} (${i.vivienda.inquilino.telefono})`;
                tr.appendChild(td2);

                const fecha = i.fecha_visita ? new Date(i.fecha_visita) : null;

                const td3 = document.createElement('td');
                if (fecha) {
                    if (soloHora) {
                        const horaStr = fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
                        td3.textContent = horaStr;
                    } else {
                        const opcionesFecha = { day: 'numeric', month: 'long', year: 'numeric' };
                        const fechaStr = fecha.toLocaleDateString('es-ES', opcionesFecha);
                        const horaStr = fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
                        td3.textContent = `${fechaStr} ${horaStr}`;
                    }
                } else {
                    td3.textContent = soloHora ? 'Sin asignar' : 'Sin asignar';
                }
                tr.appendChild(td3);

                const td4 = document.createElement('td');
                td4.textContent = i.solucionada ? 'Sí' : 'No';
                tr.appendChild(td4);

                const td5 = document.createElement('td');
                const btn = document.createElement('button');
                btn.textContent = 'Actualizar incidencia';
                btn.setAttribute('data-incidencia', JSON.stringify(i));
                btn.onclick = function () {
                    crearFormularioIncidencia(btn, false);
                };
                td5.appendChild(btn);
                tr.appendChild(td5);

                return tr;
            }

            data.forEach(i => {
                // Crear fila para la tabla general
                const filaGeneral = crearFilaIncidencia(i);
                tbody.appendChild(filaGeneral);

                // Comprobar si la incidencia es para hoy
                if (i.fecha_visita) {
                    const fecha = new Date(i.fecha_visita);
                    const hoy = new Date();
                    const esHoy = fecha.getFullYear() === hoy.getFullYear() &&
                        fecha.getMonth() === hoy.getMonth() &&
                        fecha.getDate() === hoy.getDate();

                    if (esHoy) {
                        // Crear fila para la tabla de hoy (solo con hora en la columna fecha)
                        const filaHoy = crearFilaIncidencia(i, true);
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

    const labelCambio = document.createElement('label');
    labelCambio.textContent = 'Cambio de trabajador: ';
    const checkboxTrabajador = document.createElement('input');
    checkboxTrabajador.type = 'checkbox';
    checkboxTrabajador.name = 'checkboxTrabajador';
    checkboxTrabajador.style.width = '16px';
    checkboxTrabajador.style.height = '16px';
    checkboxTrabajador.style.appearance = 'auto';
    checkboxTrabajador.style.opacity = '1';
    checkboxTrabajador.style.position = 'static';
    checkboxTrabajador.style.marginLeft = '5px';
    checkboxTrabajador.disabled = deshabilitado;
    labelCambio.appendChild(checkboxTrabajador);
    form.appendChild(labelCambio);
    form.appendChild(document.createElement('br'));

    const labelSolucionada = document.createElement('label');
    labelSolucionada.textContent = 'Solucionada: ';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'solucionada';
    checkbox.checked = incidencia.solucionada === true;
    checkbox.style.width = '16px';
    checkbox.style.height = '16px';
    checkbox.style.appearance = 'auto';
    checkbox.style.opacity = '1';
    checkbox.style.position = 'static';
    checkbox.style.marginLeft = '5px';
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