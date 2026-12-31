// Pago simulado: no pide datos de tarjeta, no envía nada y no cobra.
const pago = document.getElementById('pago');
const pagoForm = document.getElementById('pago-form');
const pagoListo = document.getElementById('pago-listo');
const parte = nombre => pago.querySelector(`[data-pago="${nombre}"]`);

let compra = null; // { servicio, monto, medio, codigo }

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
    pagoForm.hidden = Boolean(compra.codigo);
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
    compra.codigo = 'DEMO-' + Math.floor(1000 + Math.random() * 9000);
    dibujar();
    pagoListo.focus();
});

pago.addEventListener('click', e => {
    if (e.target === pago || e.target.closest('[data-cerrar]')) pago.close();
});

document.addEventListener('cambio-idioma', dibujar);
dibujar();
