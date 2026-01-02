// Elementos del DOM
const nombreInput = document.getElementById('nombre-invitado');
const btnAcceder = document.getElementById('btn-acceder');
const mensajeError = document.getElementById('mensaje-error');
const sugerenciasContainer = document.getElementById('sugerencias');
const seccionBienvenida = document.getElementById('bienvenida');
const seccionConfirmacion = document.getElementById('confirmacion');
const seccionDetalles = document.getElementById('detalles');
const seccionGaleria = document.getElementById('galeria');
const footer = document.getElementById('footer');
const navegacion = document.getElementById('navegacion');
const nombrePersonalizado = document.getElementById('nombre-personalizado');
const mesaAsignada = document.getElementById('mesa-asignada');
const asientoAsignado = document.getElementById('asiento-asignado');
const mapaMesas = document.getElementById('mapa-mesas');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnReset = document.getElementById('btn-reset');
const inputFoto = document.getElementById('input-foto');
const areaSubida = document.getElementById('area-subida');
const imagenPrevia = document.getElementById('imagen-previa');
const vistaPrevia = document.getElementById('vista-previa');
const btnSubirFoto = document.getElementById('btn-subir-foto');
const mensajeExito = document.getElementById('mensaje-exito');

// Variables de estado para el mapa
let invitadoActual = null;
let archivoSeleccionado = null;
let escalaMapa = 1;
let arrastrando = false;
let inicioX = 0, inicioY = 0;
let desplazamientoX = 0, desplazamientoY = 0;
let isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
let mapaGenerado = false;

// Temporizador para la boda (20 de septiembre de 2026)
function actualizarTemporizador() {
    const fechaBoda = new Date('September 20, 2026 16:00:00').getTime();
    const ahora = new Date().getTime();
    const diferencia = fechaBoda - ahora;
    
    // Cálculos de tiempo
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    const segundos = Math.floor((diferencia % (1000 * 60)) / 1000);
    
    // Actualizar la interfaz
    document.getElementById('dias').textContent = dias.toString().padStart(3, '0');
    document.getElementById('horas').textContent = horas.toString().padStart(2, '0');
    document.getElementById('minutos').textContent = minutos.toString().padStart(2, '0');
    document.getElementById('segundos').textContent = segundos.toString().padStart(2, '0');
}

// Inicializar temporizador
actualizarTemporizador();
setInterval(actualizarTemporizador, 1000);

// Buscar invitados por nombre, apellido o ambos
function buscarInvitados(termino) {
    if (!termino.trim()) return [];
    
    const terminoLower = termino.toLowerCase();
    return invitados.filter(invitado => {
        const nombreLower = invitado.nombre.toLowerCase();
        const partesNombre = nombreLower.split(' ');
        
        // Buscar coincidencia en el nombre completo
        if (nombreLower.includes(terminoLower)) return true;
        
        // Buscar coincidencia en cualquier parte del nombre
        for (const parte of partesNombre) {
            if (parte.includes(terminoLower)) return true;
        }
        
        return false;
    }).slice(0, 5); // Limitar a 5 sugerencias
}

// Mostrar sugerencias de búsqueda
function mostrarSugerencias(termino) {
    const resultados = buscarInvitados(termino);
    sugerenciasContainer.innerHTML = '';
    
    if (resultados.length > 0) {
        resultados.forEach(invitado => {
            const div = document.createElement('div');
            div.className = 'sugerencia-item';
            div.innerHTML = `
                <div class="sugerencia-nombre">${invitado.nombre}</div>
                <div class="sugerencia-mesa">Mesa ${invitado.mesa}, Asiento ${invitado.asiento}</div>
            `;
            div.addEventListener('click', () => {
                nombreInput.value = invitado.nombre;
                sugerenciasContainer.style.display = 'none';
            });
            sugerenciasContainer.appendChild(div);
        });
        sugerenciasContainer.style.display = 'block';
    } else {
        sugerenciasContainer.style.display = 'none';
    }
}

// Ocultar sugerencias al hacer clic fuera
document.addEventListener('click', (e) => {
    if (!sugerenciasContainer.contains(e.target) && e.target !== nombreInput) {
        sugerenciasContainer.style.display = 'none';
    }
});

// Manejar el acceso de invitados
btnAcceder.addEventListener('click', function() {
    const nombre = nombreInput.value.trim();
    
    if (!nombre) {
        mostrarError("Por favor, ingresa tu nombre o apellido.");
        return;
    }
    
    // Buscar el invitado (búsqueda flexible)
    const invitadoEncontrado = invitados.find(invitado => {
        const nombreLower = invitado.nombre.toLowerCase();
        const busquedaLower = nombre.toLowerCase();
        const partesNombre = nombreLower.split(' ');
        
        // Coincidencia exacta o parcial
        if (nombreLower === busquedaLower) return true;
        if (nombreLower.includes(busquedaLower)) return true;
        
        // Coincidencia con cualquier parte del nombre
        for (const parte of partesNombre) {
            if (parte.includes(busquedaLower)) return true;
        }
        
        return false;
    });
    
    if (invitadoEncontrado) {
        // Invitado encontrado
        invitadoActual = invitadoEncontrado;
        
        // Actualizar la interfaz con la información del invitado
        nombrePersonalizado.textContent = invitadoActual.nombre.split(' ')[0]; // Solo el primer nombre
        mesaAsignada.textContent = `Mesa ${invitadoActual.mesa}`;
        asientoAsignado.textContent = `Asiento: ${invitadoActual.asiento}`;
        
        // Ocultar mensaje de error si está visible
        mensajeError.style.display = 'none';
        
        // Mostrar las demás secciones y navegación
        mostrarSeccion('confirmacion');
        mostrarSeccion('detalles');
        mostrarSeccion('galeria');
        mostrarSeccion('footer');
        navegacion.style.display = 'block';
        
        // Generar el mapa de mesas
        generarMapaMesas();
        
        // Desplazarse suavemente a la sección de confirmación
        setTimeout(() => {
            seccionConfirmacion.scrollIntoView({ behavior: 'smooth' });
        }, 300);
        
    } else {
        // Invitado no encontrado
        mostrarError("No encontramos tu nombre. Por favor, intenta con otro nombre o apellido.");
    }
});

// Función para mostrar secciones
function mostrarSeccion(idSeccion) {
    const seccion = document.getElementById(idSeccion);
    if (seccion) {
        seccion.classList.remove('oculto');
        seccion.classList.add('seccion-activa');
    }
}

// También permitir acceso con la tecla Enter
nombreInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        btnAcceder.click();
    }
});

// Mostrar sugerencias mientras se escribe
nombreInput.addEventListener('input', function() {
    if (this.value.trim().length >= 2) {
        mostrarSugerencias(this.value);
    } else {
        sugerenciasContainer.style.display = 'none';
    }
});

// Función para mostrar mensajes de error
function mostrarError(mensaje) {
    mensajeError.textContent = mensaje;
    mensajeError.style.display = 'block';
    
    // Ocultar el mensaje después de 5 segundos
    setTimeout(() => {
        mensajeError.style.display = 'none';
    }, 5000);
}

// Generar mapa de mesas interactivo optimizado para móvil - COMPLETAMENTE REDISEÑADO
function generarMapaMesas() {
    if (!invitadoActual || mapaGenerado) return;
    
    // Limpiar mapa
    mapaMesas.innerHTML = '';
    mapaGenerado = true;
    
    // Obtener dimensiones del contenedor del mapa
    const anchoMapa = mapaMesas.offsetWidth;
    const altoMapa = mapaMesas.offsetHeight;
    
    // Configuración de mesas (10 mesas) - CON MÁS ESPACIO
    const configMesas = [
        { id: 1, x: anchoMapa * 0.15, y: altoMapa * 0.15 },
        { id: 2, x: anchoMapa * 0.35, y: altoMapa * 0.15 },
        { id: 3, x: anchoMapa * 0.55, y: altoMapa * 0.15 },
        { id: 4, x: anchoMapa * 0.15, y: altoMapa * 0.35 },
        { id: 5, x: anchoMapa * 0.35, y: altoMapa * 0.35 },
        { id: 6, x: anchoMapa * 0.55, y: altoMapa * 0.35 },
        { id: 7, x: anchoMapa * 0.15, y: altoMapa * 0.55 },
        { id: 8, x: anchoMapa * 0.35, y: altoMapa * 0.55 },
        { id: 9, x: anchoMapa * 0.55, y: altoMapa * 0.55 },
        { id: 10, x: anchoMapa * 0.75, y: altoMapa * 0.35 }
    ];
    
    // Crear áreas del evento - CON MÁS ESPACIO
    const areas = [
        { nombre: "Pista<br>de Baile", x: anchoMapa * 0.05, y: altoMapa * 0.7, ancho: anchoMapa * 0.6, alto: altoMapa * 0.15 },
        { nombre: "Bar", x: anchoMapa * 0.7, y: altoMapa * 0.05, ancho: anchoMapa * 0.2, alto: altoMapa * 0.15 },
        { nombre: "Entrada", x: 0, y: altoMapa * 0.05, ancho: anchoMapa * 0.1, alto: altoMapa * 0.7 }
    ];
    
    // Crear áreas
    areas.forEach(area => {
        const areaDiv = document.createElement('div');
        areaDiv.className = 'areas-evento';
        areaDiv.style.left = `${area.x}px`;
        areaDiv.style.top = `${area.y}px`;
        areaDiv.style.width = `${area.ancho}px`;
        areaDiv.style.height = `${area.alto}px`;
        areaDiv.innerHTML = area.nombre;
        mapaMesas.appendChild(areaDiv);
    });
    
    // Crear mesas
    configMesas.forEach(config => {
        const mesaDiv = document.createElement('div');
        mesaDiv.className = 'mesa';
        if (config.id === invitadoActual.mesa) {
            mesaDiv.classList.add('mesa-destacada');
            mesaDiv.title = `Tu mesa - Mesa ${config.id}`;
        } else {
            mesaDiv.title = `Mesa ${config.id}`;
        }
        mesaDiv.style.left = `${config.x}px`;
        mesaDiv.style.top = `${config.y}px`;
        mesaDiv.innerHTML = `<div class="mesa-numero">${config.id}</div>`;
        
        // Obtener invitados de esta mesa
        const invitadosMesa = invitados.filter(i => i.mesa === config.id);
        
        // Crear asientos alrededor de la mesa (simulación circular)
        const radio = isMobile || window.innerWidth < 768 ? 45 : 50;
        const anguloInicial = -Math.PI / 2;
        
        for (let i = 0; i < 15; i++) {
            const asientoDiv = document.createElement('div');
            asientoDiv.className = 'asiento';
            asientoDiv.textContent = i + 1;
            
            // Posicionar asientos en círculo
            const angulo = anguloInicial + (i * 2 * Math.PI / 15);
            const x = config.x + 30 + Math.cos(angulo) * radio;
            const y = config.y + 30 + Math.sin(angulo) * radio;
            
            asientoDiv.style.left = `${x}px`;
            asientoDiv.style.top = `${y}px`;
            
            // Verificar si el asiento está ocupado
            const invitadoAsiento = invitadosMesa.find(inv => inv.asiento === i + 1);
            if (invitadoAsiento) {
                asientoDiv.classList.add('asiento-ocupado');
                
                // Destacar el asiento del invitado actual
                if (invitadoActual.mesa === config.id && invitadoActual.asiento === i + 1) {
                    asientoDiv.classList.add('asiento-invitado');
                    asientoDiv.title = `${invitadoActual.nombre} (Tú) - Asiento ${i + 1}`;
                } else {
                    asientoDiv.title = `${invitadoAsiento.nombre} - Asiento ${i + 1}`;
                }
            } else {
                asientoDiv.title = `Asiento ${i + 1} - Disponible`;
            }
            
            mapaMesas.appendChild(asientoDiv);
        }
        
        mapaMesas.appendChild(mesaDiv);
    });
    
    // Aplicar transformación actual
    actualizarTransformacionMapa();
    
    // Centrar y ajustar zoom para que se vea todo el mapa
    setTimeout(() => {
        ajustarVistaInicialMapa();
    }, 100);
}

// Ajustar vista inicial del mapa para que se vea completo
function ajustarVistaInicialMapa() {
    const contenidoMapa = mapaMesas.querySelectorAll('.mesa, .areas-evento');
    if (contenidoMapa.length === 0) return;
    
    // Calcular límites del contenido
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    
    contenidoMapa.forEach(elemento => {
        const rect = elemento.getBoundingClientRect();
        const estilo = window.getComputedStyle(elemento);
        const left = parseFloat(estilo.left);
        const top = parseFloat(estilo.top);
        const width = parseFloat(estilo.width);
        const height = parseFloat(estilo.height);
        
        minX = Math.min(minX, left);
        maxX = Math.max(maxX, left + width);
        minY = Math.min(minY, top);
        maxY = Math.max(maxY, top + height);
    });
    
    // Calcular dimensiones del contenido
    const anchoContenido = maxX - minX;
    const altoContenido = maxY - minY;
    const centroX = minX + anchoContenido / 2;
    const centroY = minY + altoContenido / 2;
    
    // Calcular dimensiones del contenedor
    const anchoContenedor = mapaMesas.offsetWidth;
    const altoContenedor = mapaMesas.offsetHeight;
    
    // Calcular escala para que quepa todo el contenido
    const escalaX = anchoContenedor / (anchoContenido * 1.2); // 20% de margen
    const escalaY = altoContenedor / (altoContenido * 1.2); // 20% de margen
    escalaMapa = Math.min(escalaX, escalaY, 1); // No zoom in más de 1x inicialmente
    
    // Calcular desplazamiento para centrar
    desplazamientoX = anchoContenedor / 2 - centroX * escalaMapa;
    desplazamientoY = altoContenedor / 2 - centroY * escalaMapa;
    
    actualizarTransformacionMapa();
}

// Funcionalidad de zoom y arrastre para el mapa
function actualizarTransformacionMapa() {
    mapaMesas.style.transform = `translate(${desplazamientoX}px, ${desplazamientoY}px) scale(${escalaMapa})`;
}

btnZoomIn.addEventListener('click', () => {
    escalaMapa = Math.min(escalaMapa + 0.2, 3);
    actualizarTransformacionMapa();
});

btnZoomOut.addEventListener('click', () => {
    escalaMapa = Math.max(escalaMapa - 0.2, 0.3);
    actualizarTransformacionMapa();
});

btnReset.addEventListener('click', () => {
    ajustarVistaInicialMapa();
});

// Funcionalidad de arrastre para el mapa - Eventos de ratón
mapaMesas.addEventListener('mousedown', (e) => {
    if (e.target.classList.contains('mesa') || e.target.classList.contains('asiento')) {
        return; // No arrastrar si se hace clic en una mesa o asiento
    }
    
    arrastrando = true;
    inicioX = e.clientX - desplazamientoX;
    inicioY = e.clientY - desplazamientoY;
    mapaMesas.style.cursor = 'grabbing';
});

document.addEventListener('mousemove', (e) => {
    if (!arrastrando) return;
    e.preventDefault();
    desplazamientoX = e.clientX - inicioX;
    desplazamientoY = e.clientY - inicioY;
    actualizarTransformacionMapa();
});

document.addEventListener('mouseup', () => {
    arrastrando = false;
    mapaMesas.style.cursor = 'grab';
});

// Funcionalidad de arrastre para el mapa - Eventos táctiles (móvil)
mapaMesas.addEventListener('touchstart', (e) => {
    if (e.target.classList.contains('mesa') || e.target.classList.contains('asiento')) {
        return; // No arrastrar si se toca una mesa o asiento
    }
    
    if (e.touches.length === 1) {
        arrastrando = true;
        const touch = e.touches[0];
        inicioX = touch.clientX - desplazamientoX;
        inicioY = touch.clientY - desplazamientoY;
        e.preventDefault();
    }
});

mapaMesas.addEventListener('touchmove', (e) => {
    if (!arrastrando || e.touches.length !== 1) return;
    const touch = e.touches[0];
    desplazamientoX = touch.clientX - inicioX;
    desplazamientoY = touch.clientY - inicioY;
    actualizarTransformacionMapa();
    e.preventDefault();
});

mapaMesas.addEventListener('touchend', () => {
    arrastrando = false;
});

// Manejar gestos de pellizco para zoom en móvil
let initialDistance = 0;

mapaMesas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
        initialDistance = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
        );
        e.preventDefault();
    }
});

mapaMesas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
        const currentDistance = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
        );
        
        if (initialDistance > 0) {
            const scaleChange = currentDistance / initialDistance;
            escalaMapa = Math.max(0.3, Math.min(3, escalaMapa * scaleChange));
            actualizarTransformacionMapa();
            initialDistance = currentDistance;
        }
        e.preventDefault();
    }
});

mapaMesas.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) {
        initialDistance = 0;
    }
});

// Navegación mejorada
function configurarNavegacion() {
    const enlaces = document.querySelectorAll('#navegacion a');
    
    enlaces.forEach(enlace => {
        // Remover event listeners anteriores para evitar duplicados
        const nuevoEnlace = enlace.cloneNode(true);
        enlace.parentNode.replaceChild(nuevoEnlace, enlace);
        
        // Agregar nuevo event listener
        nuevoEnlace.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopImmediatePropagation();
            
            const targetId = this.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                // Asegurarse de que la sección esté visible
                if (targetSection.classList.contains('oculto')) {
                    targetSection.classList.remove('oculto');
                    targetSection.classList.add('seccion-activa');
                }
                
                // Scroll suave a la sección
                targetSection.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Actualizar URL sin recargar la página
                history.pushState(null, null, `#${targetId}`);
            }
        });
    });
}

// Configurar navegación cuando se cargue la página
document.addEventListener('DOMContentLoaded', function() {
    configurarNavegacion();
});

// Manejar la subida de imágenes
areaSubida.addEventListener('click', function() {
    inputFoto.click();
});

inputFoto.addEventListener('change', function(e) {
    if (e.target.files && e.target.files[0]) {
        archivoSeleccionado = e.target.files[0];
        
        // Validar el tamaño del archivo (máximo 5MB)
        if (archivoSeleccionado.size > 5 * 1024 * 1024) {
            alert("El archivo es demasiado grande. Por favor, selecciona una imagen de menos de 5MB.");
            return;
        }
        
        // Mostrar vista previa
        const reader = new FileReader();
        reader.onload = function(event) {
            imagenPrevia.src = event.target.result;
            vistaPrevia.style.display = 'block';
        };
        reader.readAsDataURL(archivoSeleccionado);
    }
});

// Manejar la subida de la foto
btnSubirFoto.addEventListener('click', function() {
    if (!archivoSeleccionado) {
        alert("Por favor, selecciona una foto primero.");
        return;
    }
    
    // Simular la subida de la foto
    mostrarMensajeExito();
});

// Función para mostrar mensaje de éxito al subir foto
function mostrarMensajeExito() {
    mensajeExito.style.display = 'block';
    vistaPrevia.style.display = 'none';
    inputFoto.value = '';
    archivoSeleccionado = null;
    
    // Ocultar el mensaje después de 5 segundos
    setTimeout(() => {
        mensajeExito.style.display = 'none';
    }, 5000);
}

// Ajustar el mapa cuando cambia el tamaño de la ventana
window.addEventListener('resize', () => {
    if (invitadoActual) {
        mapaGenerado = false;
        generarMapaMesas();
    }
});

// Mostrar/Ocultar texto de botones en móvil
function ajustarTextoBotones() {
    const botonesTexto = document.querySelectorAll('.texto-boton');
    if (window.innerWidth < 768) {
        botonesTexto.forEach(texto => {
            texto.style.display = 'none';
        });
    } else {
        botonesTexto.forEach(texto => {
            texto.style.display = 'inline';
        });
    }
}

// Ejecutar al cargar y al cambiar tamaño
window.addEventListener('load', ajustarTextoBotones);
window.addEventListener('resize', ajustarTextoBotones);

// Inicializar el mapa cuando la página se carga completamente
window.addEventListener('load', function() {
    // Si ya hay un invitado actual (por ejemplo, al recargar la página), generar el mapa
    if (invitadoActual) {
        generarMapaMesas();
    }
});