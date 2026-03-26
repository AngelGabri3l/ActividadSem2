// Configuración de las columnas que definiste
const columnasEsperadas = ['date', 'home_team', 'away_team', 'home_score', 'away_score', 'tournament', 'city', 'country', 'neutral'];

async function cargarDashboard() {
    try {
        const respuesta = await fetch('datos.csv');
        const contenido = await respuesta.text();
        
        // 1. Procesar el CSV
        // Dividimos por líneas y filtramos líneas vacías
        const lineas = contenido.split('\n').filter(linea => linea.trim() !== "");
        
        // Obtenemos los datos puros (omitimos la cabecera del CSV si la tiene)
        const datosRaw = lineas.slice(1); 
        const tablaRaw = datosRaw.map(linea => linea.split(','));

        // 2. Generar la Tabla
        generarTabla(tablaRaw);

        // 3. Procesar datos para gráficos
        const datosProcesados = procesarDatosParaGraficos(tablaRaw);

        // 4. Crear Gráficos
        crearGraficoGoles(datosProcesados.golesPorEquipo);
        crearGraficoVictorias(datosProcesados.conteoVictorias);

    } catch (error) {
        console.error("Error cargando el dashboard:", error);
        alert("No se pudo cargar el CSV. Verifica que 'datos.csv' exista y esté bien formateado.");
    }
}

// --- FUNCIONES DE TABLA ---
function generarTabla(datos) {
    const encabezado = document.getElementById('encabezado-tabla');
    const cuerpo = document.getElementById('cuerpo-tabla');

    // Limpiar contenido previo
    encabezado.innerHTML = '';
    cuerpo.innerHTML = '';

    // Crear Cabecera con los nombres de columna que pediste
    const trHead = document.createElement('tr');
    columnasEsperadas.forEach(col => {
        const th = document.createElement('th');
        th.textContent = col.replace('_', ' ').toUpperCase(); // Formatear nombre
        trHead.appendChild(th);
    });
    encabezado.appendChild(trHead);

    // Crear Filas de datos
    datos.forEach(fila => {
        // Solo procesamos si la fila tiene el número correcto de columnas
        if (fila.length === columnasEsperadas.length) {
            const tr = document.createElement('tr');
            fila.forEach(celda => {
                const td = document.createElement('td');
                td.textContent = celda;
                tr.appendChild(td);
            });
            cuerpo.appendChild(tr);
        }
    });
}

// --- FUNCIONES DE PROCESAMIENTO DE DATOS ---
function procesarDatosParaGraficos(datos) {
    const golesPorEquipo = {};
    let localWins = 0;
    let awayWins = 0;
    let draws = 0;

    datos.forEach(fila => {
        // Verificamos que la fila sea válida y tenga datos numéricos en los scores
        if (fila.length === columnasEsperadas.length && !isNaN(fila[3]) && !isNaN(fila[4])) {
            const homeTeam = fila[1];
            const awayTeam = fila[2];
            const homeScore = parseInt(fila[3]);
            const awayScore = parseInt(fila[4]);

            // Sumar goles por equipo (independientemente de si es local o visitante)
            golesPorEquipo[homeTeam] = (golesPorEquipo[homeTeam] || 0) + homeScore;
            golesPorEquipo[awayTeam] = (golesPorEquipo[awayTeam] || 0) + awayScore;

            // Contar Victorias/Empates
            if (homeScore > awayScore) {
                localWins++;
            } else if (awayScore > homeScore) {
                awayWins++;
            } else {
                draws++;
            }
        }
    });

    // Ordenar equipos por goles (descendente) y tomar los top 10
    const golesOrdenados = Object.entries(golesPorEquipo)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    return {
        golesPorEquipo: {
            labels: golesOrdenados.map(e => e[0]),
            values: golesOrdenados.map(e => e[1])
        },
        conteoVictorias: [localWins, awayWins, draws]
    };
}

// --- FUNCIONES DE CREACIÓN DE GRÁFICOS (Chart.js) ---
function crearGraficoGoles(datosGoles) {
    const ctx = document.getElementById('graficoGoles').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: datosGoles.labels,
            datasets: [{
                label: 'Goles Totales',
                data: datosGoles.values,
                backgroundColor: 'rgba(0, 46, 95, 0.7)', // Azul USIL
                borderColor: 'rgba(0, 46, 95, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Goles' }
                }
            },
            plugins: {
                legend: { display: false } // Ocultar leyenda porque solo hay un dataset
            }
        }
    });
}

function crearGraficoVictorias(datosVictorias) {
    const ctx = document.getElementById('graficoVictorias').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut', // Gráfico de pastel/dona
        data: {
            labels: ['Victoria Local', 'Victoria Visitante', 'Empate'],
            datasets: [{
                data: datosVictorias,
                backgroundColor: [
                    'rgba(40, 167, 69, 0.7)', // Verde
                    'rgba(220, 53, 69, 0.7)',  // Rojo
                    'rgba(255, 193, 7, 0.7)'   // Amarillo
                ],
                borderColor: [
                    'rgba(40, 167, 69, 1)',
                    'rgba(220, 53, 69, 1)',
                    'rgba(255, 193, 7, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

// Iniciar carga al cargar la página
cargarDashboard();