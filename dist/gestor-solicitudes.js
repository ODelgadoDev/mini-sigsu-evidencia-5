"use strict";

const ESTADOS_SOLICITUD = Object.freeze(["Registrada", "En atención", "Atendida", "Cerrada"]);

function siguienteEstado(estado) {
  const indice = ESTADOS_SOLICITUD.indexOf(estado);
  return indice < 0 ? null : (ESTADOS_SOLICITUD[indice + 1] ?? null);
}

class EstadoCambiado {
  constructor(folio, estado, fecha) {
    this.folio = folio;
    this.estado = estado;
    this.fecha = fecha;
    Object.freeze(this);
  }
}

/**
 * Contrato de los observadores del diagrama, expresado como interfaz estructural.
 * @typedef {{ actualizar: (evento: EstadoCambiado) => void }} ObservadorEstado
 */

class AlmacenSolicitudes {
  #persistencia = null;
  #clave;
  #crearInicial;
  #solicitud;

  constructor(clave, crearInicial) {
    this.#clave = clave;
    this.#crearInicial = crearInicial;
    this.#solicitud = crearInicial();

    try {
      const persistencia = window.sessionStorage;
      const valor = persistencia.getItem(clave);
      const solicitud = valor ? JSON.parse(valor) : this.#solicitud;
      persistencia.setItem(clave, JSON.stringify(solicitud));
      this.#persistencia = persistencia;
      this.#solicitud = solicitud;
    } catch {
      // Algunos navegadores restringen el almacenamiento de las páginas locales.
    }
  }

  get esPersistente() {
    return this.#persistencia !== null;
  }

  leer() {
    return structuredClone(this.#solicitud);
  }

  guardar(solicitud) {
    try {
      this.#persistencia?.setItem(this.#clave, JSON.stringify(solicitud));
    } catch {
      throw new Error("No se pudo guardar la solicitud. Intenta de nuevo.");
    }
    this.#solicitud = structuredClone(solicitud);
  }

  reiniciar() {
    this.guardar(this.#crearInicial());
  }
}

class GestorSolicitudes {
  #almacen;
  /** @type {Set<ObservadorEstado>} */
  #observadores = new Set();

  constructor(almacen) {
    this.#almacen = almacen;
  }

  /** @param {ObservadorEstado} observador */
  suscribir(observador) {
    if (typeof observador?.actualizar !== "function") {
      throw new TypeError("El observador debe implementar actualizar(evento).");
    }
    this.#observadores.add(observador);
  }

  consultar() {
    return this.#almacen.leer();
  }

  cambiarEstado(folio, estado) {
    const solicitud = this.consultar();
    if (solicitud.folio !== folio) {
      throw new Error("El folio no corresponde a la solicitud.");
    }
    if (!estado || siguienteEstado(solicitud.estado) !== estado) {
      throw new Error("La transición solicitada no está permitida.");
    }

    const fecha = new Date().toISOString();
    const actualizada = {
      ...solicitud,
      estado,
      historial: [...solicitud.historial, { estado, fecha }],
    };
    this.#almacen.guardar(actualizada);

    const evento = new EstadoCambiado(folio, estado, fecha);
    for (const observador of this.#observadores) {
      observador.actualizar(evento);
    }
  }
}
