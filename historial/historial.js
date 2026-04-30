// --- DATOS DE EJEMPLO ---
let historial = [
    { id: "B-0021", tipo: "mesa", nombre: "Mesa 3", total: 48000, estado: "cobrado", hora: "14:30", fecha: "2026-04-29", cajero: "Laura M.", items: "Ramen Tonkotsu x2, Gyoza x6" },
    { id: "B-0020", tipo: "domicilio", nombre: "Andrés Gómez", total: 32500, estado: "cobrado", hora: "14:15", fecha: "2026-04-29", cajero: "Admin", items: "Sushi California, Sopa Miso" },
    { id: "B-0019", tipo: "rapido", nombre: "Venta Rápida", total: 11500, estado: "pendiente", hora: "14:55", fecha: "2026-04-29", cajero: "Carlos V.", items: "Ramen Miso, Coca Cola" },
    { id: "B-0018", tipo: "mesa", nombre: "Mesa 1", total: 22000, estado: "cancelado", hora: "13:20", fecha: "2026-04-28", cajero: "Laura M.", items: "Yakitori Combo" }
];

let filtroEstado = "todos";
let filtroTipo = "todos";

function render() {
    const container = document.getElementById('cardsContainer');
    const searchVal = document.getElementById('searchInput').value.toLowerCase();
    const fechaInicio = document.getElementById('filterFecha').value;
    const fechaFin = document.getElementById('filterFechaFin').value;

    container.innerHTML = '';

    const filtrados = historial.filter(p => {
        const matchesEstado = filtroEstado === 'todos' || p.estado === filtroEstado;
        const matchesTipo = filtroTipo === 'todos' || p.tipo === filtroTipo;
        const matchesSearch = p.nombre.toLowerCase().includes(searchVal) || p.id.toLowerCase().includes(searchVal);
        const matchesFecha = (!fechaInicio || p.fecha >= fechaInicio) && (!fechaFin || p.fecha <= fechaFin);
        
        return matchesEstado && matchesTipo && matchesSearch && matchesFecha;
    });

    if (filtrados.length === 0) {
        container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--muted);">No se encontraron registros</div>`;
        return;
    }

    filtrados.forEach((p, idx) => {
        const card = document.createElement("div");
        card.className = `card ${p.estado}`;
        
        card.innerHTML = `
            <div class="card-header">
                <span style="font-size: 11px; font-weight: 800; color: var(--muted);">#${p.id}</span>
                <div>
                    <span class="status-dot"></span> 
                    <small style="font-weight:700; color:var(--muted); text-transform:uppercase;">${p.estado}</small>
                </div>
            </div>
            <strong>${p.nombre}</strong>
            <p><i class='bx bx-purchase-tag-alt'></i> ${p.tipo.toUpperCase()}</p>
            <p><i class='bx bx-time-five'></i> ${p.hora} | ${p.fecha}</p>
            <p style="margin-top: 5px; opacity: 0.8; font-size: 0.75rem;">${p.items}</p>
            <div class="total">$ ${p.total.toLocaleString('es-CO')}</div>
        `;

        card.onclick = () => abrirModal(p);
        container.appendChild(card);
    });
    actualizarStats();
}

function abrirModal(p) {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalContent').innerHTML = `
        <div style="margin-top: 15px;">
            <p style="margin-bottom: 10px;"><strong>Cajero:</strong> ${p.cajero}</p>
            <p style="margin-bottom: 10px;"><strong>Productos:</strong> ${p.items}</p>
            <div style="margin-top: 20px; padding: 15px; background: var(--red-soft); border-radius: 12px; border: 1px solid var(--red);">
                <span style="font-size: 12px; color: var(--red); font-weight: 700;">TOTAL FINAL</span>
                <h2 style="color: var(--red);">$ ${p.total.toLocaleString('es-CO')}</h2>
            </div>
            <button class="btn-primary" style="width: 100%; margin-top: 20px;" onclick="cerrarModal()">Cerrar Detalle</button>
        </div>
    `;
    overlay.classList.remove('hidden');
}

function cerrarModal() { document.getElementById('modalOverlay').classList.add('hidden'); }

function actualizarStats() {
    const ventas = historial.filter(p => p.estado === 'cobrado').reduce((acc, p) => acc + p.total, 0);
    const mesas = historial.filter(p => p.tipo === 'mesa').length;
    const domic = historial.filter(p => p.tipo === 'domicilio').length;
    
    document.getElementById('statVentasVal').innerText = `$ ${ventas.toLocaleString('es-CO')}`;
    document.getElementById('statMesasVal').innerText = mesas;
    document.getElementById('statDomiciliosVal').innerText = domic;
    document.getElementById('statPromedioVal').innerText = `$ ${(ventas / (historial.length || 1)).toLocaleString('es-CO', {maximumFractionDigits:0})}`;
}

// Eventos vinculados
document.getElementById('searchInput').oninput = render;
document.getElementById('filterTipo').onchange = (e) => { filtroTipo = e.target.value; render(); };
document.getElementById('filterFecha').onchange = render;
document.getElementById('filterFechaFin').onchange = render;
document.getElementById('closeModal').onclick = cerrarModal;

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filtroEstado = btn.dataset.estado;
        render();
    };
});

window.onload = render;