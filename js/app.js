// --- State Management ---
let movimientos = JSON.parse(localStorage.getItem('movimientos')) || [];
let filtroActual = 'todo';
let chartInstance = null;

// --- DOM Elements ---
const form = document.getElementById('movimiento-form');
const totalIngresosEl = document.getElementById('total-ingresos');
const totalGastosEl = document.getElementById('total-gastos');
const balanceTotalEl = document.getElementById('balance-total');
const listaMovimientosEl = document.getElementById('lista-movimientos');
const filtroBotones = document.querySelectorAll('#periodo-filtros .filter-btn');
const btnExportar = document.getElementById('btn-exportar');
const btnImportarTrigger = document.getElementById('btn-importar-trigger');
const inputImportar = document.getElementById('input-importar');
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section-content');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Set default date to today
    document.getElementById('fecha').valueAsDate = new Date();

    actualizarInterfaz();

    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log('SW registrado', reg))
                .catch(err => console.log('Error al registrar SW', err));
        });
    }
});

// --- Event Listeners ---
form.addEventListener('submit', (e) => {
    e.preventDefault();
    agregarMovimiento();
});

// Navigation logic for mobile
navItems.forEach(item => {
    item.addEventListener('click', () => {
        const target = item.dataset.target;

        // Update nav active state
        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        // Update section visibility
        sections.forEach(sec => {
            sec.classList.remove('active');
            if (sec.id === target) sec.classList.add('active');
        });

        // Re-render chart if navigating to stats
        if (target === 'section-stats') {
            setTimeout(() => actualizarInterfaz(), 50);
        }
    });
});

filtroBotones.forEach(btn => {
    btn.addEventListener('click', () => {
        filtroBotones.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filtroActual = btn.dataset.periodo;
        actualizarInterfaz();
    });
});

btnExportar.addEventListener('click', exportarDatos);
btnImportarTrigger.addEventListener('click', () => inputImportar.click());
inputImportar.addEventListener('change', importarDatos);

// --- Core Functions ---

function agregarMovimiento() {
    const tipo = document.getElementById('tipo').value;
    const monto = parseFloat(document.getElementById('monto').value);
    const categoria = document.getElementById('categoria').value;
    const fecha = document.getElementById('fecha').value;
    const descripcion = document.getElementById('descripcion').value;

    if (monto <= 0 || !fecha) return;

    const nuevoMovimiento = {
        id: Date.now().toString(),
        tipo,
        monto,
        categoria,
        fecha,
        descripcion
    };

    movimientos.push(nuevoMovimiento);
    guardarLocalStorage();
    actualizarInterfaz();
    form.reset();
    document.getElementById('fecha').valueAsDate = new Date();

    // Switch to history after adding
    if (window.innerWidth < 1024) {
        document.querySelector('[data-target="section-history"]').click();
    }
}

function eliminarMovimiento(id) {
    if (confirm('¿Eliminar este movimiento?')) {
        movimientos = movimientos.filter(m => m.id !== id);
        guardarLocalStorage();
        actualizarInterfaz();
    }
}

function guardarLocalStorage() {
    localStorage.setItem('movimientos', JSON.stringify(movimientos));
}

function filtrarMovimientos() {
    const ahora = new Date();

    return movimientos.filter(m => {
        const fechaMov = new Date(m.fecha);

        if (filtroActual === 'semana') {
            const haceUnaSemana = new Date();
            haceUnaSemana.setDate(ahora.getDate() - 7);
            return fechaMov >= haceUnaSemana;
        } else if (filtroActual === 'mes') {
            return fechaMov.getMonth() === ahora.getMonth() &&
                fechaMov.getFullYear() === ahora.getFullYear();
        }
        return true;
    }).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

function calcularTotales(movs) {
    const ingresos = movs
        .filter(m => m.tipo === 'ingreso')
        .reduce((sum, m) => sum + m.monto, 0);

    const gastos = movs
        .filter(m => m.tipo === 'gasto')
        .reduce((sum, m) => sum + m.monto, 0);

    const balance = ingresos - gastos;

    return { ingresos, gastos, balance };
}

function formatearMoneda(monto) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(monto);
}

function actualizarInterfaz() {
    const movsFiltrados = filtrarMovimientos();
    const totales = calcularTotales(movsFiltrados);

    // Update Dashboard
    totalIngresosEl.textContent = formatearMoneda(totales.ingresos);
    totalGastosEl.textContent = formatearMoneda(totales.gastos);
    balanceTotalEl.textContent = formatearMoneda(totales.balance);

    // Update List
    renderLista(movsFiltrados);

    // Update Chart
    renderGrafica(movsFiltrados);
}

function renderLista(movs) {
    if (movs.length === 0) {
        listaMovimientosEl.innerHTML = '<div class="empty-state">No hay registros en este periodo.</div>';
        return;
    }

    listaMovimientosEl.innerHTML = movs.map(m => `
        <div class="movement-item ${m.tipo}">
            <div class="movement-info">
                <div class="movement-category">${m.categoria}</div>
                <div class="movement-desc">${m.descripcion || 'Sin descripción'}</div>
                <div class="movement-date">${m.fecha}</div>
            </div>
            <div class="movement-amount-container">
                <div class="movement-amount">${m.tipo === 'ingreso' ? '+' : '-'}${formatearMoneda(m.monto)}</div>
            </div>
            <button class="btn-delete" onclick="eliminarMovimiento('${m.id}')" title="Eliminar">
                &times;
            </button>
        </div>
    `).join('');
}

function renderGrafica(movs) {
    const canvas = document.getElementById('gastos-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const gastosPorCategoria = {};
    movs.filter(m => m.tipo === 'gasto').forEach(m => {
        gastosPorCategoria[m.categoria] = (gastosPorCategoria[m.categoria] || 0) + m.monto;
    });

    const labels = Object.keys(gastosPorCategoria);
    const data = Object.values(gastosPorCategoria);

    if (chartInstance) {
        chartInstance.destroy();
    }

    if (labels.length === 0) return;

    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#6366f1'],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#b3b3b3', padding: 20, font: { family: 'Inter', size: 11 } }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => ` ${context.label}: ${formatearMoneda(context.raw)}`
                    }
                }
            },
            cutout: '70%'
        }
    });
}

// --- Data Management Functions ---

function exportarDatos() {
    if (movimientos.length === 0) {
        alert('No hay datos para exportar.');
        return;
    }
    const dataStr = JSON.stringify(movimientos, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `fintra_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function importarDatos(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const importedMovements = JSON.parse(e.target.result);
            if (Array.isArray(importedMovements)) {
                if (confirm('¿Reemplazar datos actuales con el respaldo?')) {
                    movimientos = importedMovements;
                    guardarLocalStorage();
                    actualizarInterfaz();
                    alert('Importación exitosa.');
                }
            }
        } catch (err) {
            alert('Archivo inválido.');
        }
    };
    reader.readAsText(file);
    inputImportar.value = '';
}
