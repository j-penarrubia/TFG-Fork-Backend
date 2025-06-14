document.addEventListener("DOMContentLoaded", function () {
    mostrarSeccion('seccionIncidencias');
    const id_trabajador = getCookie('id_usuario');

    let formularioAbierto = null;

    fetch(`/api/incidencias?id_trabajador=${encodeURIComponent(id_trabajador)}`)
        .then(res => res.json())
        .then(data => {
            incidenciasGlobal = data;

            const lista = document.getElementById('listaIncidencias');
            const resueltas = document.getElementById('incidenciasResueltas');
            lista.innerHTML = '';
            resueltas.innerHTML = '';

            data.forEach(v => {
                const li = document.createElement('li');
                li.style.cursor = 'pointer';

                li.addEventListener('mouseenter', () => {
                    li.style.textDecoration = 'underline';
                    li.style.backgroundColor = '#f0f0f0';
                });

                li.addEventListener('mouseleave', () => {
                    li.style.textDecoration = 'none';
                    li.style.backgroundColor = 'transparent';
                });

                li.dataset.id = v.id;

                const fecha = new Date(v.fecha_visita);
                const opcionesFecha = { day: 'numeric', month: 'long', year: 'numeric' };
                const fechaStr = fecha.toLocaleDateString('es-ES', opcionesFecha);
                const horaStr = fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
                const fechaFormateada = `${fechaStr} ${horaStr}`;

                li.innerHTML = `${v.vivienda.direccion}; Escalera: ${v.vivienda.escalera} Piso: ${v.vivienda.piso} ${v.vivienda.letra} <b>Fecha visita:</b> ${fechaFormateada}`;

                li.addEventListener('click', () => {
                    if (formularioAbierto && formularioAbierto.parentElement === li) {
                        formularioAbierto.remove();
                        formularioAbierto = null;
                        return;
                    }

                    if (formularioAbierto) {
                        formularioAbierto.remove();
                        formularioAbierto = null;
                    }

                    const form = crearFormularioIncidencia(v, v.solucionada === true, id_trabajador);
                    li.appendChild(form);
                    formularioAbierto = form;
                });
                if (v.solucionada != true) {
                    lista.appendChild(li);
                } else {
                    resueltas.appendChild(li);
                }
            });

        })
        .catch(error => {
            console.error('Error al cargar incidencias:', error);
        });
});

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

function formatearFechaParaInput(fechaISO) {
    if (!fechaISO) return '';
    const d = new Date(fechaISO);
    const pad = n => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function crearFormularioIncidencia(incidencia, deshabilitado = false, id_trabajador) {
    const form = document.createElement('form');
    form.style.border = '1px solid #ccc';
    form.style.padding = '10px';
    form.style.marginTop = '5px';
    form.style.backgroundColor = '#f9f9f9';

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
    inputFecha.style.display = 'none'; // Oculto visualmente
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
                        // Sólo lunes a viernes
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

        const datos = {
            id_trabajador: id_trabajador,
            descripcion: textarea.value,
            fecha_visita: inputFecha.value,
            seguimiento: seguimiento.value,
            solucionada: checkbox.checked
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

    return form;
}