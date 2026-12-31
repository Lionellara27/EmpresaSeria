/*
 * Selector de idioma: español, inglés y ruso.
 *
 * El español vive en el HTML. Los otros idiomas se cargan en window.TEXTOS (textos.js).
 *   data-i18n="clave"               cambia el texto del elemento
 *   data-i18n-attr="alt:clave"      cambia un atributo (varios separados por ;)
 *   <div data-idiomas></div>        lugar donde se dibujan las banderas
 *   Idioma.t('clave', {nombre})     texto traducido desde JavaScript
 * Al cambiar de idioma se dispara el evento "cambio-idioma" en document.
 */
(function () {
    const CLAVE = 'idioma';
    const textos = window.TEXTOS;

    const IDIOMAS = [
        { codigo: 'es', nombre: 'Español', bandera: '<rect width="30" height="20" fill="#74acdf"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><circle cx="15" cy="10" r="2.2" fill="#f6b40e"/>' },
        { codigo: 'en', nombre: 'English', bandera: '<rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6.6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="4"/>' },
        { codigo: 'ru', nombre: 'Русский', bandera: '<rect width="30" height="20" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#0039a6"/><rect y="13.33" width="30" height="6.67" fill="#d52b1e"/>' }
    ];

    // Guarda los textos originales en español para poder volver a ellos.
    const originales = {};
    const paresAtributo = el => el.dataset.i18nAttr.split(';').map(par => par.split(':').map(s => s.trim()));

    document.querySelectorAll('[data-i18n]').forEach(el => {
        originales[el.dataset.i18n] = el.textContent.trim().replace(/\s+/g, ' ');
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(el => {
        paresAtributo(el).forEach(([atributo, clave]) => { originales[clave] = el.getAttribute(atributo); });
    });
    textos.es = Object.assign(originales, textos.es);

    function leerGuardado() {
        try { return localStorage.getItem(CLAVE); } catch (e) { return null; }
    }

    let actual = 'es';

    function t(clave, datos = {}) {
        const texto = textos[actual][clave] ?? textos.es[clave] ?? clave;
        return texto.replace(/\{(\w+)\}/g, (todo, nombre) => datos[nombre] ?? todo);
    }

    function cambiar(codigo) {
        actual = IDIOMAS.some(i => i.codigo === codigo) ? codigo : 'es';
        try { localStorage.setItem(CLAVE, actual); } catch (e) { /* sin almacenamiento: dura esta visita */ }

        document.documentElement.lang = actual;
        document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
        document.querySelectorAll('[data-i18n-attr]').forEach(el => {
            paresAtributo(el).forEach(([atributo, clave]) => el.setAttribute(atributo, t(clave)));
        });
        document.querySelectorAll('[data-idiomas] button').forEach(boton => {
            boton.setAttribute('aria-pressed', String(boton.dataset.idioma === actual));
        });
        document.dispatchEvent(new CustomEvent('cambio-idioma', { detail: actual }));
    }

    document.querySelectorAll('[data-idiomas]').forEach(lugar => {
        lugar.classList.add('idiomas');
        lugar.setAttribute('role', 'group');
        lugar.setAttribute('aria-label', 'Idioma / Language / Язык');
        lugar.innerHTML = IDIOMAS.map(i =>
            `<button type="button" data-idioma="${i.codigo}" lang="${i.codigo}" aria-label="${i.nombre}" title="${i.nombre}">
                <svg viewBox="0 0 30 20" aria-hidden="true">${i.bandera}</svg>
            </button>`).join('');
        lugar.addEventListener('click', e => {
            const boton = e.target.closest('button');
            if (boton) cambiar(boton.dataset.idioma);
        });
    });

    window.Idioma = { t, cambiar, get actual() { return actual; } };
    cambiar(leerGuardado() || 'es');
})();
