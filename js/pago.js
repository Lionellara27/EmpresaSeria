// Pago simulado: no pide datos de tarjeta, no envía nada y no cobra.
const pago = document.getElementById('pago');
const pagoForm = document.getElementById('pago-form');
const pagoProceso = document.getElementById('pago-proceso');
const pagoListo = document.getElementById('pago-listo');
const parte = nombre => pago.querySelector(`[data-pago="${nombre}"]`);

const PASOS = 3;
const DURACION_PASO = 1100; // milisegundos

let compra = null; // { servicio, monto, medio, paso, codigo }
let espera = null;

function precio(monto) {
    const region = { es: 'es-AR', en: 'en-US', ru: 'ru-RU' }[Idioma.actual];
    return new Intl.NumberFormat(region, {
        style: 'currency', currency: 'ARS', maximumFractionDigits: 0
    }).format(monto);
}

function dibujar() {
    document.querySelectorAll('[data-precio]').forEach(el => {
        el.textContent = precio(Number(el.dataset.precio));
    });
    if (!compra) return;

    const servicio = Idioma.t(compra.servicio + '.n');
    parte('servicio').textContent = servicio;
    parte('detalle').textContent = Idioma.t(compra.servicio + '.d');
    parte('monto').textContent = precio(compra.monto);

    if (compra.codigo) {
        parte('resumen').textContent = `${servicio} · ${precio(compra.monto)} · ${Idioma.t(compra.medio)}`;
        parte('codigo').textContent = compra.codigo;
    }
    if (compra.paso) {
        parte('paso').textContent = Idioma.t('pago.p' + compra.paso, { monto: precio(compra.monto) });
        pagoProceso.style.setProperty('--avance', compra.paso / PASOS);
    }
    pagoForm.hidden = Boolean(compra.paso || compra.codigo);
    pagoProceso.hidden = !compra.paso || Boolean(compra.codigo);
    pagoListo.hidden = !compra.codigo;
}

document.querySelectorAll('[data-servicio]').forEach(boton => {
    boton.addEventListener('click', () => {
        compra = { servicio: boton.dataset.servicio, monto: Number(boton.dataset.monto) };
        pagoForm.reset();
        dibujar();
        pago.showModal();
    });
});

pagoForm.addEventListener('submit', e => {
    e.preventDefault();
    compra.medio = pagoForm.elements.medio.value;
    compra.paso = 0;
    avanzar();
    pagoProceso.focus();
});

// Muestra los pasos uno por uno y termina en el resultado
function avanzar() {
    if (compra.paso < PASOS) {
        compra.paso++;
        espera = setTimeout(avanzar, DURACION_PASO);
        dibujar();
    } else {
        compra.codigo = 'DEMO-' + Math.floor(1000 + Math.random() * 9000);
        dibujar();
        pagoListo.focus();
    }
}

// Si se cierra a mitad de camino, se corta la simulación
pago.addEventListener('close', () => clearTimeout(espera));

pago.addEventListener('click', e => {
    if (e.target === pago || e.target.closest('[data-cerrar]')) pago.close();
});

document.addEventListener('cambio-idioma', dibujar);
dibujar();
