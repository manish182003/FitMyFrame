---
title: Medir distancia pupilar online gratis con la cámara
description: 'Mide tu distancia pupilar online con la cámara: DP simple, dual y de cerca con su margen ±. Privado: no se sube nada.'
h1: Medir la distancia pupilar online
answer: 'Este medidor calcula la distancia entre tus pupilas con la webcam o la cámara del móvil en unos 10 segundos. Te da la DP simple, dual y de cerca con un margen ± honesto: normalmente unos ±2,5 mm, o unos ±1 mm si calibras con una tarjeta bancaria. Todo se ejecuta en tu navegador y no se sube nada.'
eyebrow: Medición de la distancia pupilar
keywords:
  main: medir distancia pupilar online
  support:
  - distancia pupilar
  - como medir la distancia pupilar
  - DP dual
  - DP de cerca
howto:
  name: Cómo medir la distancia pupilar online
  description: Mide tu distancia pupilar (DP) con la cámara y, opcionalmente, una tarjeta de tamaño bancario.
  totalTime: PT2M
  tools:
  - Móvil, tableta u ordenador con cámara frontal
  - 'Opcional: una tarjeta de tamaño bancario'
  steps:
  - name: Prepárate
    text: Quítate las gafas, ponte frente a una ventana o lámpara para tener la cara bien iluminada y sujeta la cámara a la altura de los ojos, a un brazo de distancia.
  - name: Elige la escala
    text: Modo iris para una estimación rápida o modo tarjeta para más precisión. En modo tarjeta, apoya una tarjeta de tamaño bancario en la frente, justo encima de las cejas.
  - name: Inicia el escaneo
    text: Pulsa Empezar y permite la cámara. Mira a la cámara con la cabeza recta y sigue la guía hasta que se complete la barra.
  - name: Calibra con la tarjeta (solo modo tarjeta)
    text: Pulsa Capturar, arrastra las dos líneas a los bordes izquierdo y derecho de la tarjeta y confirma.
  - name: Lee y repite
    text: Anota tu DP simple, dual y de cerca y el margen ±. Repite dos veces más; si los resultados coinciden en unos 2 mm, usa el valor central.
faq:
- q: ¿Cuál es una distancia pupilar normal?
  a: En adultos suele estar entre unos 50 y 70 mm, con una media de unos 63 mm (Cleveland Clinic). En la encuesta ANSUR II del ejército de EE. UU., la media fue de 61,7 mm en mujeres y 64,0 mm en hombres. En niños es menor y crece con la edad.
- q: ¿Qué precisión tiene medir la DP online?
  a: Nuestro medidor suele alcanzar unos ±2,5 mm usando el iris como escala y unos ±1 mm con la tarjeta, y muestra el margen de tu propio escaneo. La medida de un óptico con pupilómetro es más precisa y es la recomendada para graduaciones altas, progresivas y prisma.
- q: ¿Qué diferencia hay entre DP simple y dual?
  a: La DP simple es la distancia total entre las pupilas, por ejemplo 63 mm. La dual (monocular) la divide en la distancia de cada ojo al centro de la nariz, por ejemplo 31 / 32. La dual es más precisa porque casi ninguna cara es simétrica.
- q: ¿Qué es la DP de cerca?
  a: Es tu DP al leer. Los ojos convergen al enfocar de cerca, así que es unos milímetros menor que la DP de lejos. Úsala solo para gafas de lectura.
- q: ¿Puedo medir la DP sin cámara?
  a: Sí. Imprime nuestra [regla de DP](/es/regla-distancia-pupilar/), comprueba la escala con una regla real y pide a alguien que lea la distancia entre tus pupilas mientras miras a lo lejos.
- q: ¿Se guarda la imagen de mi cámara?
  a: No. Los fotogramas se analizan en tu navegador y se descartan. En modo tarjeta, un fotograma fijo se mantiene en memoria mientras marcas los bordes y luego se descarta. Solo se guardan tus números de DP, en tu dispositivo.
sources:
- title: 'Pupillary Distance (PD): What It Is & How To Measure'
  url: https://my.clevelandclinic.org/health/articles/pupillary-distance
  publisher: Cleveland Clinic
- title: Pupillary distance – IPD values from the 2012 Anthropometric Survey of US Army Personnel (Gordon et al. 2014, NATICK/TR-15/007)
  url: https://en.wikipedia.org/wiki/Pupillary_distance
  publisher: Wikipedia (citing the ANSUR II survey report)
- title: 'Rüfer F, Schröder A, Erb C. White-to-white corneal diameter: normal values in healthy humans obtained with the Orbscan II topography system. Cornea. 2005;24(3):259–261'
  url: https://pubmed.ncbi.nlm.nih.gov/15778595/
  publisher: Cornea (via PubMed)
- title: ISO/IEC 7810:2019 Identification cards – Physical characteristics
  url: https://www.iso.org/standard/70483.html
  publisher: ISO
- title: Face landmark detection guide (MediaPipe Face Landmarker)
  url: https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker
  publisher: Google AI Edge
published: '2026-12-06'
updated: '2026-12-06'
lang: es
---

La distancia pupilar (DP) es la medida que piden todas las ópticas online y que a menudo no aparece en tu receta. Indica al laboratorio dónde colocar el centro óptico de cada lente. Si está mal, puedes mirar por la zona equivocada de la lente y notar fatiga visual o visión borrosa, sobre todo con graduaciones altas.

## Qué obtienes

| Resultado | Qué es | Cuándo se usa |
| --- | --- | --- |
| DP simple | Distancia entre los centros de las pupilas, en mm | Casi todos los formularios de pedido |
| DP dual | Distancia de cada pupila al centro del puente nasal (derecha / izquierda) | Formularios que piden DP monocular |
| DP de cerca | DP para una distancia de lectura de 40 cm | Gafas solo de lectura |
| Margen ± | Cuánto puedes fiarte del número | Decidir si repetir o ir al óptico |

El resultado se guarda en tu perfil de ajuste y lo usan la [calculadora de talla](/es/calculadora-talla-gafas/) y el [buscador de monturas](/es/monturas-a-tu-medida/).

## Cómo funciona

El medidor usa MediaPipe Face Landmarker, que se ejecuta en tu navegador y localiza el centro y el borde de cada iris. La pupila está en el centro del iris, así que la distancia entre los dos centros es tu DP en píxeles. Para pasarla a milímetros:

- **Modo iris (sin tarjeta).** El iris visible mide de media unos 11,7 mm, con una desviación de unos 0,4 mm ([Rüfer et al., 2005](https://pubmed.ncbi.nlm.nih.gov/15778595/)). Precisión: unos ±2,5 mm.
- **Modo tarjeta.** Una tarjeta de tamaño bancario mide 85,60 × 53,98 mm ([ISO/IEC 7810](https://www.iso.org/standard/70483.html)). La usamos para medir tu propio iris. Precisión: unos ±1 mm.

A un brazo de distancia los ojos convergen un poco; el medidor estima la distancia a la cámara y lo corrige para darte la DP de lejos. La DP de cerca (40 cm) suele ser 3 o 4 mm menor. Solo usa fotogramas con la cabeza recta y los ojos abiertos, toma la mediana y descarta valores atípicos.

## Consejos para una medición precisa

- **Quítate las gafas:** las lentes agrandan o reducen los ojos en la imagen.
- **Luz frontal y uniforme.**
- **Cámara a la altura de los ojos,** a un brazo de distancia, y mira al objetivo, no a la pantalla.
- **Mide tres veces** y usa el valor central. Si difieren más de unos 2 mm, mejora la luz o usa el modo tarjeta.
- **Niños:** usa el modo tarjeta y pide al óptico que confirme el resultado.

## Medir la DP con una regla

Con nuestra [regla de DP imprimible](/es/regla-distancia-pupilar/) y una persona que te ayude: sentaos frente a frente, mira algo a más de 3 m, y que tu ayudante alinee el cero con el centro de tu pupila derecha y lea la marca en el centro de la izquierda. Repite tres veces. Frente al espejo también se puede, pero es menos fiable.

## Cuándo medir la DP con un profesional

La [Cleveland Clinic](https://my.clevelandclinic.org/health/articles/pupillary-distance) recomienda que un especialista mida la DP si necesitas lentes progresivas, bifocales o trifocales, o si tienes estrabismo. Nosotros también lo recomendamos si:

- tu graduación es alta (unas ±4,00 dioptrías o más);
- tu receta incluye prisma;
- las gafas son para un niño.

Las progresivas necesitan además la **altura de montaje**, que se mide con la montura puesta. ¿Es típica tu DP? Mira las tablas de [distancia pupilar media](/es/distancia-pupilar-media/).
