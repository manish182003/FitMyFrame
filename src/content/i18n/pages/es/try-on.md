---
title: 'Probador de gafas virtual: gratis, privado y a tamaño real'
description: 'Pruébate gafas online con la cámara o una foto: 12 estilos de montura a tamaño real sobre tu cara. Gratis, sin registro y sin subir nada.'
h1: Probador de gafas virtual
answer: Activa la cámara o elige una foto y verás 12 estilos de montura sobre tu cara, dibujados con su anchura real en milímetros. Puedes cambiar de montura y color, comparar dos monturas lado a lado y guardar una captura. Todo funciona en tu navegador, así que tu cara nunca se sube.
eyebrow: Pruébate gafas online
keywords:
  main: probador de gafas virtual
  support:
  - probar gafas online
  - probador de gafas con foto
  - probar gafas con la camara
faq:
- q: ¿El probador de gafas es realmente gratis?
  a: Sí. Sin registro, sin app y sin muro de pago. Funciona en tu navegador, en tu dispositivo. Ganamos dinero con algunos enlaces de tiendas (señalados), no con tus fotos ni tus datos.
- q: ¿Puedo probarme gafas con una foto?
  a: Sí. Elige «Usar una foto» y escoge una imagen nítida y de frente, con toda la cara visible y sin gafas. La foto se analiza dentro de esta pestaña y nunca se sube.
- q: ¿Las monturas se ven a tamaño real?
  a: Se dibujan a escala. Calculamos los milímetros por píxel a partir de tu iris, que mide unos 11,7 mm en la mayoría de adultos, o de tu DP guardada. El ancho en pantalla suele estar a un 4–7 % del real; más cerca si usas una DP medida.
- q: ¿Guardáis mi foto o mi captura?
  a: No. Los fotogramas y las fotos se quedan en la memoria del navegador mientras la página está abierta. La captura se crea en tu dispositivo y solo sale de él si pulsas Descargar.
- q: ¿Por qué una montura me parece demasiado ancha?
  a: Probablemente lo es. La indicación bajo la vista previa compara la anchura de la montura con tu rango ideal, por ejemplo «Esta montura es 4 mm más ancha que tu talla ideal». Más de unos 5 mm suele notarse.
sources:
- title: Normal values of the cornea diameter (white-to-white) in adults
  url: https://pubmed.ncbi.nlm.nih.gov/15778595/
  publisher: Rüfer F. et al., Cornea 2005
- title: Face landmark detection guide
  url: https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker
  publisher: Google AI Edge (MediaPipe)
- title: '1€ Filter: A Simple Speed-based Low-pass Filter for Noisy Input in Interactive Systems'
  url: https://gery.casiez.net/1euro/
  publisher: Casiez, Roussel & Vogel, CHI 2012
- title: How do I measure my glasses?
  url: https://www.allaboutvision.com/eyewear/eyeglasses/fit/measuring-glasses/
  publisher: All About Vision
published: '2026-12-06'
updated: '2026-12-06'
lang: es
---

## Cómo funciona el probador

El probador usa el mismo modelo facial en el dispositivo que nuestro [detector de forma de cara](/es/detector-forma-de-cara/) y nuestro [medidor de DP](/es/medir-distancia-pupilar/). Localiza 478 puntos de tu cara muchas veces por segundo y calcula:

- **Dónde va la montura:** el punto medio entre tus pupilas se alinea con los centros de las lentes, un poco por debajo, como se apoyan las gafas en la nariz.
- **Cómo giras la cabeza:** inclinación, giro lateral y cabeceo. La montura se inclina contigo, se estrecha al girar y la varilla del lado lejano desaparece.
- **Qué tamaño debe tener:** cada estilo se dibuja en milímetros a partir de tu iris o de tu DP guardada. Una montura de 140 mm se dibuja de unos 140 mm.

Un filtro de suavizado (el «filtro 1€») mantiene la montura estable sin retraso.

## Por qué importa el tamaño real

Muchos probadores escalan cada montura a tu cara, y así todas parecen favorecer. Aquí una montura grande se ve grande. Si tienes un [perfil de ajuste](/es/), la indicación te dice cuánto difiere cada montura de tu anchura ideal:

| Diferencia con tu talla | Qué suele pasar |
| --- | --- |
| Dentro de tu rango | El frontal es tan ancho como tu cara en las sienes |
| 2–5 mm más ancha | Normalmente bien, sobre todo con plaquetas ajustables |
| Más de 5 mm más ancha | Huecos en las sienes y se resbala |
| Más de 5 mm más estrecha | Aprieta en las sienes y lentes demasiado juntas para tu DP |

## Los 12 estilos

Todos los dibujos son nuestros: versiones simplificadas de formas comunes, no copias de ninguna marca. Rectangular, cuadrada, redonda, ovalada, cat-eye, aviador, browline, geométrica, cuadrada oversize, sin aros, clásica en D y mariposa. Marca **Solo estilos que favorecen** para filtrar por forma de cara; cada [guía de forma de cara](/es/tabla-formas-de-cara/) explica el porqué.

## Consejos para una prueba realista

- **Luz de frente** y **sin gafas**.
- **A un brazo de distancia,** unos 40–60 cm, a la altura de los ojos.
- **Gira despacio** para ver la montura de perfil.
- **Compara dos:** pulsa **Comparar 2 monturas**.
- **Haz una captura:** se crea en tu dispositivo y solo la descargas si quieres.

Si tu dispositivo no va fluido (menos de unos 12 fotogramas por segundo), el probador pasa a modo foto automáticamente.

## Modo foto

¿Sin cámara? Elige **Usar una foto**: de frente, con toda la cara, sin gafas, nítida y bien iluminada. El escalado usa el iris, así que una foto de alta resolución da el tamaño más preciso.

## Del probador a la montura adecuada

1. Comprueba tus números con el [escaneo](/es/) o con la [calculadora de talla](/es/calculadora-talla-gafas/).
2. Abre [monturas a tu medida](/es/monturas-a-tu-medida/) y filtra por la forma que te gusta.
3. Confirma tu DP antes de pedir. Con graduación alta, progresivas, prisma o gafas infantiles, acude al óptico.

## Privacidad

Tu cara nunca sale de tu dispositivo: el modelo se sirve desde nuestro dominio, los fotogramas se procesan en memoria y se descartan, y no hay anuncios en esta página. Lee la [política de privacidad](/es/privacidad/).
