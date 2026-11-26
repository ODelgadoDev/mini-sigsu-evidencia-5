"use strict";

const FORMATO_FECHA = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" });

function elemento(tipo, clase, texto) {
  const nodo = document.createElement(tipo);
  if (clase) nodo.className = clase;
  if (texto) nodo.textContent = texto;
  return nodo;
}

function crearFecha(fecha) {
  const hora = elemento("time", "", FORMATO_FECHA.format(new Date(fecha)));
  hora.dateTime = fecha;
  return hora;
}

class PanelSeguimiento {
  #estado;
  #avance;
  #historial;

  constructor(estado, avance, historial) {
    this.#estado = estado;
    this.#avance = avance;
    this.#historial = historial;
  }

  mostrar(solicitud) {
    this.#mostrarEstado(solicitud.estado);
    const entradas = [...solicitud.historial].reverse().map((cambio) => this.#crearEntrada(cambio));
    this.#historial.replaceChildren(...entradas);
  }

  /** @param {EstadoCambiado} evento */
  actualizar(evento) {
    this.#mostrarEstado(evento.estado);
    this.#historial.prepend(this.#crearEntrada(evento));
  }

  #mostrarEstado(estado) {
    const etapaActiva = ESTADOS_SOLICITUD.indexOf(estado);
    this.#estado.textContent = estado;
    this.#estado.dataset.stage = etapaActiva;

    const etapas = ESTADOS_SOLICITUD.map((nombre, etapa) => {
      const item = elemento("li", "step");
      const marcador = elemento("span", "marker");
      marcador.setAttribute("aria-hidden", "true");
      if (etapa < etapaActiva) item.classList.add("done");
      if (etapa === etapaActiva) item.setAttribute("aria-current", "step");
      item.append(marcador, elemento("span", "step-label", nombre));
      return item;
    });
    this.#avance.replaceChildren(...etapas);
  }

  #crearEntrada(cambio) {
    const entrada = elemento("li");
    entrada.append(elemento("span", "history-state", cambio.estado), crearFecha(cambio.fecha));
    return entrada;
  }
}

class AvisoEstudiante {
  #lista;
  #vacio;
  #contador;

  constructor(lista, vacio, contador) {
    this.#lista = lista;
    this.#vacio = vacio;
    this.#contador = contador;
  }

  mostrar(solicitud) {
    const cambios = solicitud.historial.slice(1).reverse();
    const avisos = cambios.map(({ estado, fecha }) => this.#crearAviso({ folio: solicitud.folio, estado, fecha }));
    this.#lista.replaceChildren(...avisos);
    this.#actualizarResumen();
  }

  /** @param {EstadoCambiado} evento */
  actualizar(evento) {
    this.#lista.prepend(this.#crearAviso(evento));
    this.#actualizarResumen();
  }

  #crearAviso(evento) {
    const aviso = elemento("li", "notice");
    aviso.append(
      elemento("p", "notice-title", "Cambio de estado"),
      elemento("p", "notice-message", `La solicitud ${evento.folio} cambió a «${evento.estado}».`),
      crearFecha(evento.fecha),
    );
    return aviso;
  }

  #actualizarResumen() {
    const total = this.#lista.childElementCount;
    this.#vacio.hidden = total > 0;
    this.#contador.textContent = total;
  }
}
