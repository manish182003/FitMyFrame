# Keywords per language

These are starting keywords. **None of them has been checked for search volume yet.** Before
writing more content, check each one in Ahrefs Keywords Explorer in its country:

| Language        | Ahrefs country |
| --------------- | -------------- |
| es              | Spain          |
| es (also check) | Mexico         |
| pt              | Brazil         |
| de              | Germany        |
| fr              | France         |
| ja              | Japan          |

Then update the "Status" column. Slugs are ASCII and live in `src/i18n/routes.ts`. Changing a
slug after launch needs a 301 redirect.

## Status of languages

| Language            | Status                                | Notes                                                                                                                                                               |
| ------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| English             | Published                             | –                                                                                                                                                                   |
| Spanish (es, Spain) | **Published** (dictionary + 28 pages) | Wording is from Spain: _gafas_, _montura_, _DP_. For Latin America, _lentes/anteojos_ are common. Consider separate es-MX pages only if Ahrefs shows enough volume. |
| Portuguese (pt-BR)  | Slugs ready, switched off             | Uses _óculos_, _armação_, _DNP_.                                                                                                                                    |
| German (de)         | Slugs ready, switched off             | Uses _Brille_, _Fassung_, _Pupillendistanz (PD)_.                                                                                                                   |
| French (fr)         | Slugs ready, switched off             | Uses _lunettes_, _monture_, _écart pupillaire (EP)_.                                                                                                                |
| Japanese (ja)       | Slugs ready, switched off             | Romaji slugs. Uses _メガネ_, _フレーム_, _瞳孔間距離 (PD)_. Needs a Japanese font fallback in the CSS before publishing.                                            |

To publish a language, translate its `src/i18n/{lang}.json` and the 28 content files, then add it
to `PUBLISHED_LOCALES` in `src/i18n/locales.ts`.

## Spanish – final choices (published)

| Page                | URL                                                                                         | Main keyword                   | Supporting keywords                                                         |
| ------------------- | ------------------------------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------- |
| Home / fit scan     | /es/                                                                                        | que forma de cara tengo        | forma de la cara, medir distancia pupilar online, gafas segun forma de cara |
| Face shape detector | /es/detector-forma-de-cara/                                                                 | detector de forma de cara      | que forma de cara tengo, forma de la cara, test forma de cara               |
| Face shape chart    | /es/tabla-formas-de-cara/                                                                   | formas de cara                 | tipos de cara, tabla formas de cara                                         |
| PD meter            | /es/medir-distancia-pupilar/                                                                | medir distancia pupilar online | distancia pupilar, como medir la distancia pupilar, DP dual, DP de cerca    |
| PD ruler            | /es/regla-distancia-pupilar/                                                                | regla distancia pupilar        | regla DP imprimible, medir distancia pupilar en casa                        |
| Average PD          | /es/distancia-pupilar-media/                                                                | distancia pupilar media        | distancia pupilar normal, … mujer, … niños                                  |
| Size calculator     | /es/calculadora-talla-gafas/                                                                | talla de gafas                 | que talla de gafas necesito, medidas de las gafas                           |
| Frames finder       | /es/monturas-a-tu-medida/                                                                   | gafas a mi medida              | gafas por talla, monturas segun forma de cara                               |
| Try-on              | /es/probador-gafas-virtual/                                                                 | probador de gafas virtual      | probar gafas online, probador de gafas con foto                             |
| Face shapes (7)     | /es/forma-de-la-cara/{ovalada, redonda, cuadrada, alargada, corazon, diamante, triangular}/ | cara {forma}                   | gafas para cara {forma}, como saber si tengo la cara {forma}                |
| Best glasses (7)    | /es/gafas-para-cara-{forma}/                                                                | gafas para cara {forma}        | gafas cara {forma} mujer / hombre                                           |

## Planned keywords (not yet published)

**Portuguese (Brazil)**

| Page         | Keywords                                         | Slug                            |
| ------------ | ------------------------------------------------ | ------------------------------- |
| Home         | formato de rosto, qual meu formato de rosto      | /pt/                            |
| Detector     | descobrir formato do rosto                       | /pt/detector-formato-de-rosto/  |
| PD meter     | medir distância pupilar online, medir DNP online | /pt/medir-distancia-pupilar/    |
| Best glasses | óculos para formato de rosto                     | /pt/oculos-para-rosto-{forma}/  |
| Try-on       | provador de óculos virtual                       | /pt/provador-de-oculos-virtual/ |

**German**

| Page         | Keywords                                              | Slug                              |
| ------------ | ----------------------------------------------------- | --------------------------------- |
| Detector     | Gesichtsform bestimmen, welche Gesichtsform habe ich  | /de/gesichtsform-bestimmen/       |
| PD meter     | Pupillendistanz messen online, Pupillenabstand messen | /de/pupillendistanz-messen/       |
| Best glasses | Brille Gesichtsform                                   | /de/brille-fuer-{form}-gesicht/   |
| Try-on       | Brillen virtuell anprobieren                          | /de/brillen-virtuell-anprobieren/ |

**French**

| Page         | Keywords                                            | Slug                           |
| ------------ | --------------------------------------------------- | ------------------------------ |
| Home         | forme du visage, quelle est la forme de mon visage  | /fr/                           |
| PD meter     | mesurer écart pupillaire en ligne, écart pupillaire | /fr/mesurer-ecart-pupillaire/  |
| Best glasses | lunettes selon forme du visage                      | /fr/lunettes-visage-{forme}/   |
| Try-on       | essayage virtuel lunettes                           | /fr/essayage-virtuel-lunettes/ |

**Japanese**

| Page         | Keywords                              | Slug                 |
| ------------ | ------------------------------------- | -------------------- |
| Detector     | 顔の形 診断, 顔型 診断                | /ja/kaogata-shindan/ |
| PD meter     | 瞳孔間距離 測り方, PD 測定 オンライン | /ja/pd-sokutei/      |
| Best glasses | メガネ 似合う 顔型                    | /ja/megane-{kata}/   |
| Try-on       | メガネ 試着 オンライン                | /ja/megane-shichaku/ |

## Localization rules applied

- **Units:**
  - Millimetres everywhere, with a decimal comma in Spanish (63,5 mm).
  - Spanish pages that talk about sizes add a one-line inch note for US readers (63 mm ≈ 2.48 in).
- **Dates:** use the language's own format via `Intl` (for example 6 de diciembre de 2026).
- **Stores:** the frames finder currently has US sample stores only. The Spanish page says so,
  and Spanish stores will be added when their affiliate programs and frame measurements are
  available.
- **Health and legal text:** keeps the English meaning exactly. This covers:
  - the ±2.5 / ±1 mm ranges;
  - the "see an optician" list (±4.00 D, progressives, prism, children);
  - the urgent symptoms;
  - the placeholders.

  Spanish legal pages say the English version prevails if the two differ.

## Native review before scaling

The Spanish text was written by AI and has **not been reviewed by a native speaker**. Before
adding more Spanish pages, or publishing another language, a native speaker with optical or
legal knowledge should review:

1. the medical disclaimer, privacy policy, terms and affiliate disclosure (meaning and legal terms);
2. the tool UI dictionary (`src/i18n/es.json`), especially error messages and camera help;
3. the PD meter, detector and try-on pages (technical terms: _distancia pupilar_, _altura de
   montaje_, _descentrado_, _calibre_).

Record the reviewer and date here once that review is done.
