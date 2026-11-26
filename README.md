# Mini SIGSU · Evidencia 5

Prototipo web del **Sistema de Gestión de Servicios Universitarios**. Demuestra cómo el patrón **Observer** permite que el panel de seguimiento y el módulo de avisos reaccionen al mismo cambio de estado en una solicitud. La implementación parte del diagrama de clases elaborado en la Evidencia 4.

**Universidad Tecnológica de Chihuahua**

Ingeniería en Desarrollo y Gestión de Software · Arquitecturas de Software · Grupo IDGS71N

Docente Dr. Alfonso José Barroso Barajas

## Cómo probarlo

Obtén una copia local con Git.

```bash
git clone https://github.com/ODelgadoDev/mini-sigsu-evidencia-5.git
cd mini-sigsu-evidencia-5
```

1. Abre `dist/index.html` desde la carpeta que clonaste.
2. Localiza la solicitud ficticia **SIGSU-104**, de tipo **Constancia de estudios**. Su estado inicial es **Registrada**.
3. Pulsa **Pasar a «En atención»**. Verás el nuevo estado en el panel, una entrada en el historial y un aviso con el mismo folio.
4. Continúa a **Atendida** y **Cerrada**, o pulsa **Reiniciar demo** para repetir la prueba.

El prototipo abre directamente como archivo local y usa HTML, CSS y JavaScript. Los avisos aparecen dentro de la página. Si el navegador permite el almacenamiento de sesión, el estado y los avisos se recuperan al recargar la misma pestaña.

![Mini SIGSU después de cambiar la solicitud SIGSU-104 a En atención, con el aviso y el historial visibles](Captura_Mini_SIGSU.png)

## Diagrama de clases

`GestorSolicitudes` admite suscriptores que implementan `actualizar(evento)`. En JavaScript, el contrato `ObservadorEstado` se documenta con JSDoc y el gestor verifica que el suscriptor exponga ese método.

```mermaid
classDiagram
    direction LR
    class GestorSolicitudes {
        +suscribir(observador)
        +cambiarEstado(folio, estado)
    }
    class ObservadorEstado {
        <<interface>>
        +actualizar(evento)
    }
    class PanelSeguimiento {
        +actualizar(evento)
    }
    class AvisoEstudiante {
        +actualizar(evento)
    }
    class EstadoCambiado {
        folio
        estado
        fecha
    }
    GestorSolicitudes --> "0..*" ObservadorEstado : notifica
    GestorSolicitudes ..> EstadoCambiado : crea
    ObservadorEstado <|.. PanelSeguimiento
    ObservadorEstado <|.. AvisoEstudiante
```

El [diagrama original de la Evidencia 4](Diagrama_Observer_Evidencia_4.pdf) documenta los elementos de partida. La clase de evento se muestra aquí de forma explícita para identificar sus datos en el código.

## Secuencia de un cambio válido

```mermaid
sequenceDiagram
    participant I as Interfaz web
    participant G as GestorSolicitudes
    participant A as AlmacenSolicitudes
    participant P as PanelSeguimiento
    participant N as AvisoEstudiante

    I->>G: cambiarEstado(SIGSU-104, En atención)
    G->>G: Validar la transición
    G->>A: Guardar el estado y el historial
    A-->>G: Guardado completado
    G->>G: Crear EstadoCambiado
    G->>P: actualizar(evento)
    G->>N: actualizar(evento)
```

## Correspondencia con el código

| Elemento | Implementación |
| --- | --- |
| `GestorSolicitudes`, `AlmacenSolicitudes` y `EstadoCambiado` | [gestor-solicitudes.js](dist/gestor-solicitudes.js) valida la secuencia de estados, registra el cambio y después emite el evento. |
| `PanelSeguimiento` y `AvisoEstudiante` | [observadores.js](dist/observadores.js) actualiza el estado y el historial visibles, y genera el aviso para el estudiante. |
| Inicialización de la demo | [app.js](dist/app.js) carga la solicitud ficticia, suscribe los dos observadores y conecta los botones con el gestor. |

La [nota de correspondencia](Nota_de_correspondencia.txt) resume en cuatro líneas cómo el prototipo implementa el diagrama. La comprobación en Chrome cubrió el primer cambio de estado, la notificación a ambos observadores, el rechazo de un salto de estado y el reinicio de la demo.

## Integrantes

- José Ángel López de Santiago
- Jesús Orlando Delgado Azar
- Héctor Antonio Terrazas Guevara
