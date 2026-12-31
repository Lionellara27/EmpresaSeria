// Menú en pantallas chicas
const menu = document.getElementById('menu');
const botonMenu = document.querySelector('.btn-menu');

function abrirMenu(abierto) {
    menu.classList.toggle('abierto', abierto);
    botonMenu.setAttribute('aria-expanded', String(abierto));
}

botonMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('abierto')));
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('abierto')) {
        abrirMenu(false);
        botonMenu.focus();
    }
});

// Formulario de admisión: valida los campos y responde en el idioma elegido
const formulario = document.getElementById('admision');

if (formulario) {
    const respuesta = document.getElementById('respuesta');
    let mensaje = null;

    const mostrar = () => {
        respuesta.textContent = mensaje ? Idioma.t(mensaje.clave, mensaje.datos) : '';
        respuesta.classList.toggle('error', Boolean(mensaje && mensaje.error));
    };

    formulario.addEventListener('submit', e => {
        e.preventDefault();
        const campos = [...formulario.querySelectorAll('[required]')];
        const vacios = campos.filter(campo => campo.value.trim() === '');
        const conError = vacios.length ? vacios : campos.filter(campo => !campo.checkValidity());

        campos.forEach(campo => campo.setAttribute('aria-invalid', String(conError.includes(campo))));

        if (conError.length) {
            mensaje = { clave: vacios.length ? 'co.vacio' : 'co.emailmal', error: true };
            conError[0].focus();
        } else {
            mensaje = { clave: 'co.ok', datos: { nombre: formulario.nombre.value.trim() } };
            formulario.reset();
        }
        mostrar();
    });

    document.addEventListener('cambio-idioma', mostrar);
}
