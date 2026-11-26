"use strict";

function crearSolicitudDeEjemplo() {
  const estado = ESTADOS_SOLICITUD[0];
  return {
    folio: "SIGSU-104",
    estudiante: "Ana Torres",
    area: "Servicios Escolares",
    estado,
    historial: [{ estado, fecha: new Date().toISOString() }],
  };
}

const almacen = new AlmacenSolicitudes("mini-sigsu-evidencia-5", crearSolicitudDeEjemplo);
const gestor = new GestorSolicitudes(almacen);
const panel = new PanelSeguimiento(
  document.getElementById("status"),
  document.getElementById("progress"),
  document.getElementById("history"),
);
const avisos = new AvisoEstudiante(
  document.getElementById("notices"),
  document.getElementById("empty-notices"),
  document.getElementById("notice-count"),
);
gestor.suscribir(panel);
gestor.suscribir(avisos);

const avanzar = document.getElementById("advance");
const reiniciar = document.getElementById("reset");
const error = document.getElementById("error");
document.getElementById("storage-note").hidden = almacen.esPersistente;

function actualizarAcciones(solicitud) {
  const destino = siguienteEstado(solicitud.estado);
  avanzar.disabled = destino === null;
  avanzar.textContent = destino ? `Pasar a «${destino}»` : "Trámite cerrado";
  reiniciar.disabled = solicitud.historial.length === 1;
}

function mostrarSolicitud() {
  const solicitud = gestor.consultar();
  document.getElementById("folio").textContent = solicitud.folio;
  document.getElementById("student").textContent = solicitud.estudiante;
  document.getElementById("area").textContent = solicitud.area;
  panel.mostrar(solicitud);
  avisos.mostrar(solicitud);
  actualizarAcciones(solicitud);
}

function ejecutar(accion) {
  error.hidden = true;
  try {
    accion();
  } catch (problema) {
    error.textContent = problema.message;
    error.hidden = false;
  }
}

avanzar.addEventListener("click", () => ejecutar(() => {
  const solicitud = gestor.consultar();
  gestor.cambiarEstado(solicitud.folio, siguienteEstado(solicitud.estado));
  actualizarAcciones(gestor.consultar());
}));

reiniciar.addEventListener("click", () => ejecutar(() => {
  almacen.reiniciar();
  mostrarSolicitud();
  avanzar.focus();
}));

mostrarSolicitud();
