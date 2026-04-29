// ============================================================
// DOMICILIOS.JS - SAKURA MESERO (Versión Clientes Frecuentes)
// ============================================================

// --- PERSISTENCIA DE CLIENTES FRECUENTES ---
let clientesFrecuentes = JSON.parse(localStorage.getItem('sakura_frecuentes')) || [];

// --- DATOS DE PEDIDOS Y ESTADO ---
let pedidos = [
    { 
        id: 1, 
        nombre: "Carlos Ruiz", 
        direccion: "Cra 51B #94-10", 
        telefono: "3157894422", 
        total: "38500", 
        estado: "pendiente", 
        hora: "19:30",
        frecuente: true,
        platos: { "Chow Mein": 1, "Rollitos": 2 }
    }
];
let filtroActual = 'todos';

const PRECIOS = {
    chowMein: 12500, arrozFrito: 11000, polloAgridulce: 15000, sopaWonton: 9000, rollitos: 7500
};

// --- SELECTORES ---
const cardsContainer = document.getElementById('cardsContainer');
const btnNuevo = document.getElementById('btnNuevo');
const searchInput = document.getElementById('searchInput');

// --- FUNCIONES DE RENDERIZADO ---

function render() {
    cardsContainer.innerHTML = '';
    const busqueda = searchInput.value.toLowerCase();
    
    const filtrados = pedidos.filter(p => {
        const matchesFiltro = filtroActual === 'todos' || p.estado === filtroActual;
        const matchesBusqueda = p.nombre.toLowerCase().includes(busqueda) || p.direccion.toLowerCase().includes(busqueda);
        return matchesFiltro && matchesBusqueda;
    });

    filtrados.forEach(p => {
        const card = document.createElement('div');
        card.className = `card ${p.estado}`;
        
        let platosHtml = '';
        if(p.platos) {
            platosHtml = '<div style="margin: 8px 0; display: flex; flex-wrap: wrap; gap: 4px;">';
            for (const [nombre, cant] of Object.entries(p.platos)) {
                if(cant > 0) platosHtml += `<span class="item-tag" style="background:#f5f0ee; padding:2px 8px; border-radius:8px; font-size:0.75rem; color:#b41800; font-weight:600;">${cant}x ${nombre}</span>`;
            }
            platosHtml += '</div>';
        }

        let actionBtn = '';
        if (p.estado === 'pendiente') {
            actionBtn = `<button class="btn-action btn-forward" onclick="cambiarEstado(${p.id}, 'ruta')">Despachar</button>`;
        } else if (p.estado === 'ruta') {
            actionBtn = `<button class="btn-action btn-forward" onclick="cambiarEstado(${p.id}, 'entregado')">Finalizar</button>`;
        }

        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <div><span class="status-dot"></span> <small style="font-weight:700; color:#9a8f89;">${p.estado.toUpperCase()}</small></div>
                <div style="display:flex; gap:8px; align-items:center;">
                    ${p.frecuente ? '<i class="bx bxs-star" style="color:#f59e0b;" title="Frecuente"></i>' : ''}
                    <button onclick="borrarPedido(${p.id})" style="border:none; background:none; color:#9a8f89; cursor:pointer; font-size:1.1rem;"><i class='bx bx-trash'></i></button>
                </div>
            </div>
            <strong>${p.nombre}</strong>
            <p style="font-size:0.85rem; color:#4a4540; margin:4px 0;">📍 ${p.direccion}</p>
            <p style="font-size:0.85rem; color:#4a4540; margin:4px 0;">📞 ${p.telefono} | 🕐 ${p.hora}</p>
            ${platosHtml}
            <div class="total">$ ${Number(p.total).toLocaleString('es-CO')}</div>
            <div class="card-actions">${actionBtn}</div>
        `;
        cardsContainer.appendChild(card);
    });
    actualizarContadores();
}

// --- LOGICA DE ESTADOS Y CONTROL ---

function cambiarEstado(id, nuevoEstado) {
    const p = pedidos.find(item => item.id === id);
    if (p) p.estado = nuevoEstado;
    render();
}

function borrarPedido(id) {
    if(confirm("¿Eliminar este pedido?")) {
        pedidos = pedidos.filter(p => p.id !== id);
        render();
    }
}

function actualizarContadores() {
    document.getElementById('countPendientes').innerText = pedidos.filter(p => p.estado === 'pendiente').length;
    document.getElementById('countRuta').innerText = pedidos.filter(p => p.estado === 'ruta').length;
    document.getElementById('countEntregados').innerText = pedidos.filter(p => p.estado === 'entregado').length;
}

// --- MODAL DE NUEVO PEDIDO ---

btnNuevo.onclick = () => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    
    // Generamos las opciones del datalist con los clientes frecuentes guardados
    const opcionesFrecuentes = clientesFrecuentes.map(c => `<option value="${c.nombre}">`).join('');

    overlay.innerHTML = `
        <div class="modal" style="max-width: 500px;">
            <h2 style="font-family:'Noto Serif SC'; color:#b41800; margin-bottom:15px;">Nuevo Pedido</h2>
            <form id="formNuevo">
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
                    <div class="form-group">
                        <label>Nombre Cliente</label>
                        <input type="text" id="mNombre" list="frecuentesList" required autocomplete="off">
                        <datalist id="frecuentesList">${opcionesFrecuentes}</datalist>
                    </div>
                    <div class="form-group">
                        <label>Teléfono</label>
                        <input type="text" id="mTel" required maxlength="10" oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                    </div>
                </div>

                <div class="form-group">
                    <label>Dirección</label>
                    <input type="text" id="mDir" required>
                </div>

                <div style="background:#fdfaf9; padding:12px; border-radius:12px; margin-bottom:15px; border:1px solid #fae8e5;">
                    <label style="font-size:0.75rem; color:#b41800; font-weight:800; margin-bottom:8px; display:block;">PLATOS Y CANTIDADES</label>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="number" class="cant-input" data-precio="12500" id="qChow" value="0" min="0" style="width:45px; padding:4px;">
                            <span style="font-size:0.8rem;">Chow Mein</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="number" class="cant-input" data-precio="11000" id="qArroz" value="0" min="0" style="width:45px; padding:4px;">
                            <span style="font-size:0.8rem;">Arroz Frito</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="number" class="cant-input" data-precio="15000" id="qPollo" value="0" min="0" style="width:45px; padding:4px;">
                            <span style="font-size:0.8rem;">Pollo Agridulce</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="number" class="cant-input" data-precio="9000" id="qSopa" value="0" min="0" style="width:45px; padding:4px;">
                            <span style="font-size:0.8rem;">Sopa Wonton</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <input type="number" class="cant-input" data-precio="7500" id="qRoll" value="0" min="0" style="width:45px; padding:4px;">
                            <span style="font-size:0.8rem;">Rollitos</span>
                        </div>
                    </div>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                    <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:0.85rem; font-weight:600;">
                        <input type="checkbox" id="mFrecuente"> ¿Cliente Frecuente?
                    </label>
                    <div style="text-align:right;">
                        <span style="font-size:0.7rem; color:#9a8f89; display:block;">TOTAL ESTIMADO</span>
                        <strong id="vTotalDisplay" style="color:#b41800; font-size:1.1rem;">$ 0</strong>
                    </div>
                </div>

                <button type="submit" class="btn-submit">Guardar Domicilio</button>
            </form>
        </div>
    `;
    document.body.appendChild(overlay);

    const inputNombre = document.getElementById('mNombre');
    const inputTel = document.getElementById('mTel');
    const inputDir = document.getElementById('mDir');
    const checkFrecuente = document.getElementById('mFrecuente');

    // AUTOCOMPLETADO AL ESCRIBIR
    inputNombre.addEventListener('input', () => {
        const clienteExistente = clientesFrecuentes.find(c => c.nombre.toLowerCase() === inputNombre.value.toLowerCase());
        if(clienteExistente) {
            inputTel.value = clienteExistente.telefono;
            inputDir.value = clienteExistente.direccion;
            checkFrecuente.checked = true;
        }
    });

    const inputsCant = overlay.querySelectorAll('.cant-input');
    const displayTotal = overlay.querySelector('#vTotalDisplay');
    
    const calcular = () => {
        let total = 0;
        inputsCant.forEach(i => total += parseInt(i.value) * parseInt(i.dataset.precio));
        displayTotal.innerText = `$ ${total.toLocaleString('es-CO')}`;
        return total;
    };

    inputsCant.forEach(i => i.oninput = calcular);
    overlay.onclick = (e) => { if(e.target === overlay) overlay.remove(); };

    document.getElementById('formNuevo').onsubmit = (e) => {
        e.preventDefault();
        
        const nombre = inputNombre.value;
        const telefono = inputTel.value;
        const direccion = inputDir.value;
        const esFrecuente = checkFrecuente.checked;

        // GUARDAR EN LISTA DE FRECUENTES SI ESTÁ MARCADO
        if(esFrecuente) {
            const index = clientesFrecuentes.findIndex(c => c.nombre.toLowerCase() === nombre.toLowerCase());
            if(index === -1) {
                clientesFrecuentes.push({ nombre, telefono, direccion });
            } else {
                // Actualizamos datos si ya existía
                clientesFrecuentes[index] = { nombre, telefono, direccion };
            }
            localStorage.setItem('sakura_frecuentes', JSON.stringify(clientesFrecuentes));
        }

        const platosSeleccionados = {
            "Chow Mein": parseInt(document.getElementById('qChow').value),
            "Arroz Frito": parseInt(document.getElementById('qArroz').value),
            "Pollo Agridulce": parseInt(document.getElementById('qPollo').value),
            "Sopa Wonton": parseInt(document.getElementById('qSopa').value),
            "Rollitos": parseInt(document.getElementById('qRoll').value)
        };

        const nuevo = {
            id: Date.now(),
            nombre, direccion, telefono,
            total: calcular().toString(),
            estado: 'pendiente',
            frecuente: esFrecuente,
            platos: platosSeleccionados,
            hora: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
        };
        pedidos.push(nuevo);
        overlay.remove();
        render();
    };
};

// --- EVENTOS INICIALES ---
searchInput.oninput = render;

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filtroActual = btn.dataset.filter;
        render();
    };
});

render();