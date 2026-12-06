---
title: Política de privacidad – FitMyFrames
description: Tu cámara nunca sale de tu dispositivo. Cómo trata FitMyFrames las medidas, el almacenamiento local, la analítica y los enlaces de afiliado.
h1: Política de privacidad
answer: 'Nuestras herramientas de cámara funcionan enteras en tu navegador: las fotos y los fotogramas nunca se suben, guardan ni envían a nosotros ni a nadie. Tus medidas se quedan en tu dispositivo. Si lo permites, usamos Google Analytics para contar visitas y uso de herramientas, nunca tu imagen ni tus medidas exactas.'
eyebrow: Legal
faq:
- q: ¿Subís o guardáis mi cara o las imágenes de la cámara?
  a: No. Los fotogramas se analizan en la memoria del navegador y se descartan al instante. En modo tarjeta, un fotograma fijo se mantiene en memoria mientras marcas los bordes y luego se descarta. No se sube nada y no tenemos ningún servidor que pueda recibir imágenes.
- q: ¿Dónde se guardan mis medidas?
  a: Solo en el almacenamiento local del navegador de este dispositivo. No podemos verlas. Bórralas con el botón «Borrar de este dispositivo» del perfil de ajuste o borrando los datos del sitio.
- q: ¿Cómo cambio mi elección de cookies?
  a: En la página de [configuración de cookies](/es/configuracion-cookies/), enlazada en el pie de todas las páginas.
sources:
- title: Face landmark detection guide (MediaPipe Face Landmarker)
  url: https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker
  publisher: Google AI Edge
- title: Consent mode overview
  url: https://developers.google.com/tag-platform/security/concepts/consent-mode
  publisher: Google for Developers
- title: How Google uses information from sites or apps that use our services
  url: https://policies.google.com/technologies/partner-sites
  publisher: Google
published: '2026-12-06'
updated: '2026-12-06'
lang: es
---

> **Aviso de marcador de posición:** antes del lanzamiento deben completarse el nombre legal y la dirección postal del titular, y un profesional cualificado debe revisar este texto. En caso de discrepancia, prevalece la versión en inglés.

**Quiénes somos:** FitMyFrames (fitmyframes.com) lo gestiona **[nombre legal – por completar]**, **[dirección postal – por completar]**. Contacto: [hello@fitmyframes.com](mailto:hello@fitmyframes.com).

## Resumen

- **La imagen de tu cámara nunca sale de tu dispositivo.** Todo el análisis facial se hace en tu navegador.
- **Tus medidas se quedan en tu dispositivo,** en el almacenamiento local. No hay cuentas ni base de datos de usuarios.
- **La analítica es opcional.** Nunca enviamos imágenes ni medidas exactas.
- **No vendemos tu información personal.** Ahora mismo no mostramos anuncios.

## Cámara y datos faciales

Con tu permiso, los fotogramas pasan a un modelo de seguimiento facial (MediaPipe Face Landmarker de Google) que se ejecuta en tu navegador con WebAssembly y se descarga de nuestra propia web. El modelo devuelve posiciones de puntos de tu cara; nuestro código las convierte en medidas; cada fotograma se descarta al analizarse. En el modo tarjeta, un fotograma fijo se mantiene en memoria mientras marcas los bordes y luego se descarta.

Si eliges **«Usar una foto»**, tu navegador abre la foto y la analiza en memoria de la misma forma: no se sube. La cámara se detiene al terminar o al salir de la página, y solo fitmyframes.com puede solicitarla. No usamos tu cara para identificarte ni para ningún otro fin.

## Probador virtual y capturas

El [probador virtual](/es/probador-gafas-virtual/) funciona igual. Si pulsas **Hacer captura**, la imagen se crea en la memoria del navegador y se te ofrece como descarga; no la subimos ni la guardamos.

## Medidas y almacenamiento local

| Clave | Qué contiene | Para qué |
| --- | --- | --- |
| fmf.fitProfile.v1 | Tus medidas y la talla recomendada | Que las herramientas y el buscador las usen |
| fmf.consent | Tu elección de analítica y publicidad («granted» o «denied») | Recordar tu elección de cookies |
| fmf.theme | «light» o «dark» | Recordar el tema de color |
| fmf.screenPxPerMm | Píxeles por milímetro de tu pantalla | No recalibrar la regla en pantalla |
| fmf.pdHistory (almacenamiento de sesión) | Tus tres últimas DP | Comparar escaneos; se borra al cerrar la pestaña |

El almacenamiento local no se nos envía. Si copias tu perfil como texto y lo pegas en una tienda, se aplica la política de esa tienda.

<h2 id="cookies">Cookies y analítica</h2>

Usamos **Google Analytics 4** con **Google Consent Mode v2**:

- **Espacio Económico Europeo, Reino Unido y Suiza:** las cookies de analítica están desactivadas hasta que aceptas.
- **Resto del mundo:** activadas por defecto; puedes rechazarlas.
- **Cookies publicitarias:** desactivadas para todos hasta que las permitas; ahora mismo no mostramos anuncios.

Cambia tu elección en la [configuración de cookies](/es/configuracion-cookies/). Enviamos a Google Analytics páginas vistas y algunos eventos (por ejemplo, que terminó un escaneo, la forma de cara ganadora o una franja aproximada de DP como «60–62 mm»), nunca imágenes, tu DP exacta ni lo que escribes. Consulta [cómo usa Google la información de los sitios que usan sus servicios](https://policies.google.com/technologies/partner-sites).

## Enlaces de afiliado

Algunos enlaces a tiendas pasan por una redirección en nuestra web (/go/…). La tienda o su red de afiliación puede poner cookies para pagarnos una comisión; en su web se aplica su política. Lee la [divulgación de afiliados](/es/divulgacion-afiliados/).

## Alojamiento

La web se aloja en Cloudflare (Workers, archivos estáticos). Cloudflare trata datos técnicos como direcciones IP para servir las páginas y protegerlas de abusos; consulta la [política de privacidad de Cloudflare](https://www.cloudflare.com/privacypolicy/). No tenemos servidor de aplicación propio ni registros de acceso propios.

## Correo, menores y tus derechos

Si nos escribes, usamos tu dirección solo para responder. La web no está dirigida a menores; las medidas se quedan en el dispositivo usado. Según dónde vivas (por ejemplo, el RGPD en la UE), puedes acceder, rectificar, suprimir u oponerte al tratamiento de tus datos y retirar tu consentimiento: escríbenos a [hello@fitmyframes.com](mailto:hello@fitmyframes.com). También puedes reclamar ante tu autoridad de protección de datos (en España, la AEPD).

## Cambios

Si cambiamos esta política, actualizaremos la fecha. Cualquier cambio importante, como procesar imágenes en un servidor (que no tenemos previsto), se anunciaría antes con claridad.
