---
title: "How FitMyFrames Works: Methods, Accuracy & Testing"
description: "How our PD meter, face shape detector, size calculator and try-on work, where the ± ranges come from, what we have tested and what is still in progress."
h1: "How it works: our methods and testing"
answer: "FitMyFrames finds 478 face landmarks in your browser with an on-device model, converts pixels to millimeters using your iris or a bank card, and turns the measurements into PD, face shape and frame size with published formulas. Every result shows a ± range from our error model. We have tested the math with automated tests and synthetic faces; a study comparing our results with optician measurements on real people is still in progress."
eyebrow: "Methodology"
faq:
  - q: "How accurate is the PD meter?"
    a: "Our error model gives about ±2.5 mm with the iris as the scale and about ±1 mm with a bank card. Those ranges are calculated from known sources of error, mainly how much iris size varies between people. We have not yet finished comparing our results with optician measurements on real people, so we do not publish a measured accuracy figure."
  - q: "Do you upload my photo to measure it?"
    a: "No. The face model runs in your browser. Camera frames and photos are processed on your device and are never uploaded or stored. Only the resulting numbers are saved, in your browser, if you choose to keep them."
  - q: "Why do you show a range instead of one number?"
    a: "Because every measurement has error. Showing a range tells you how much to trust a result and when to get measured by an optician instead."
  - q: "Is the face shape detector scientific?"
    a: "It measures real proportions consistently, but face shape categories are styling conventions, not medical standards. That is why we show the ratios, a runner-up shape and the scores for all seven shapes."
  - q: "What would make you change a method?"
    a: "New published data, errors found by testing, or reports from users and opticians. We update this page and the page’s date when a method changes."
sources:
  - title: "Face landmark detection guide (MediaPipe Face Landmarker)"
    url: "https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker"
    publisher: "Google AI Edge"
  - title: "Rüfer F, Schröder A, Erb C. White-to-white corneal diameter: normal values in healthy humans obtained with the Orbscan II topography system. Cornea. 2005;24(3):259–261"
    url: "https://pubmed.ncbi.nlm.nih.gov/15778595/"
    publisher: "Cornea (via PubMed)"
  - title: "ISO/IEC 7810:2019 Identification cards – Physical characteristics"
    url: "https://www.iso.org/standard/70483.html"
    publisher: "ISO"
  - title: "ISO 8624:2020 Ophthalmic optics – Spectacle frames – Measuring system and vocabulary"
    url: "https://www.iso.org/standard/75385.html"
    publisher: "ISO"
  - title: "Vertex distance"
    url: "https://en.wikipedia.org/wiki/Vertex_distance"
    publisher: "Wikipedia"
  - title: "1€ Filter: a simple speed-based low-pass filter for noisy input"
    url: "https://gery.casiez.net/1euro/"
    publisher: "Géry Casiez et al."
published: 2026-12-05
updated: 2026-12-05
---

We think you should be able to see how a tool reaches its answer before you trust it with a glasses order. This page explains each method in plain language, where our ± ranges come from, and exactly what we have and have not tested. The full technical notes are kept with our source code.

## Privacy by design

All camera processing happens **in your browser**. We load Google’s MediaPipe Face Landmarker model and its runtime from our own site, and run it on your device. Camera frames and photos are analyzed in memory and discarded. Nothing is uploaded or stored on a server – we do not have a server that could receive them.

Only results (such as “PD 63 mm ±2.5”) are kept, in your browser’s local storage, as your Fit Profile. You can delete it at any time. Our analytics, if you accept them, receive only coarse events such as “a scan was completed” – never images, landmarks or exact measurements. See the [privacy policy](/privacy/).

## Finding your face

The face model finds **478 landmarks** on your face, including the outline of each iris. Before measuring, we check that:

- one face is visible, centered and large enough,
- your head is nearly straight (turn, tilt and roll within limits),
- the light is good enough and the image is not blurred.

We only use video frames that pass these checks, and we combine **24–30 good frames** (never fewer than 10), using the median so that a few bad frames don’t pull the result.

## PD meter

1. **Pixels:** for each good frame, we measure the distance between the centers of your irises in pixels, and, for dual PD, the distance from each iris to the center line of your face. We find that line from the inner corners of your eyes, because a point on the nose bridge sits in front of the eyes and shifts sideways when your head turns even slightly.
2. **Scale:** we convert pixels to millimeters using one of two rulers:
   - **Iris:** the average adult iris is about 11.7 mm across (Rüfer et al., 2005). Your own iris may differ by a few percent, which is the main source of error.
   - **Card:** a bank or ID card is exactly 85.60 mm wide (ISO/IEC 7810). You hold it against your forehead and we measure it. We correct for the card sitting a little in front of your eyes.
3. **Convergence:** looking at a camera makes your eyes turn in slightly. We estimate your distance from the camera and correct for it with standard eye geometry (the eye rotates around a point about 13.5 mm behind the cornea).
4. **Near PD:** calculated from your distance PD for a 40 cm reading distance.

**The ± range** combines the frame-to-frame spread of your scan with the uncertainty of the scale (about 3.6% for the iris, about 1% for a card). It is usually **about ±2.5 mm with the iris** and **about ±1 mm with a card**. Read [why online PD tools can be off](/guides/why-online-pd-tools-can-be-off/) for the details.

## Face shape detector

We measure four proportions from the landmarks: face length compared with cheekbone width, and forehead, jaw and chin width compared with the cheekbones, plus the jaw angle. These are compared with reference proportions for each of the seven shapes, and every shape gets a score. You see the top shape, a runner-up and the ratios behind the answer.

Face shape categories are styling conventions, not medical standards – see [face shape myths](/guides/face-shape-myths/).

## Frame size

Our frame size recommendation uses simple, published rules:

- **Total frame width** = your face width minus about 3 mm, ±4 mm.
- **Bridge** from the distance between the inner corners of your eyes, limited to 14–22 mm.
- **Lens width** from the total width, bridge and frame ends.
- **From the numbers on a frame** (such as 52-18-140), total width ≈ 2 × lens + bridge + 10 mm, ±4 mm.

Frame terms follow the boxing system in ISO 8624. The [size calculator](/glasses-size-calculator/) shows each step.

## Virtual try-on

The try-on draws frames at real size. It uses the same landmarks to find your pupils, head turn, tilt and roll, then places a frame drawn in millimeters on your face. Scale comes from your iris, or from your saved PD when you have one, which is more accurate. Movement is smoothed with a One-Euro filter (Casiez et al.), and the far temple arm is hidden when you turn your head. Based on the scale error, frames are drawn to scale within about 4–7% (closer with a measured PD).

## Prescription tools

The [prescription reader](/how-to-read-glasses-prescription/) checks the format of a prescription – for example, that values are in 0.25 D steps and that every cylinder has an axis – and explains each value. The [glasses to contacts calculator](/glasses-to-contacts-calculator/) applies the vertex distance formula, Fc = F ÷ (1 − 0.012 F), to each meridian above ±4.00 D and rounds to 0.25 D. Neither tool stores what you type.

## What we have tested

We report only tests we have actually run.

**Automated unit tests – done.** More than 130 automated unit tests, which we run during development. They check, among other things:

- PD: pixel measurement, roll invariance, convergence correction, near PD, outlier removal, ± ranges and card calibration.
- Face shape: on **synthetic faces** built with known proportions, the detector recovers the proportions and classifies each of the seven reference faces correctly, regardless of size or head roll.
- Frame size: decoding frame numbers and the size rules.
- Try-on: head pose, scale from iris or PD, frame placement, and all 12 drawn styles.
- Prescription: parsing, plus-to-minus cylinder conversion, the checks, and the vertex formula against worked examples.

**Browser tests – done.** Automated browser tests run the tools in Chromium with a **simulated camera**: the scan starts, guidance appears, the try-on switches frames and takes a snapshot, and no image is sent anywhere. These tests check that the tools work, not how accurate they are on real faces.

**Synthetic tests are not real-world accuracy.** A synthetic face has perfect landmarks. Real faces, lighting and cameras add errors that only real-world testing can measure.

**Real-face accuracy study – testing in progress.** We plan to compare our PD and face-width results with measurements taken by opticians with a pupillometer, across different ages, skin tones, eye colors, glasses and devices. Until that is done, we do not publish any measured accuracy figure. The ± ranges above come from our error model, not from that study.

## When to see an optician

Our tools are estimates, not a medical exam. If you have a strong prescription (about ±4.00 D or more), need progressives or bifocals, have prism in your prescription, or are buying glasses for a child, get measured by an optician or optometrist. See our [medical disclaimer](/medical-disclaimer/).

## Corrections

If you find an error in a method or a result, please [contact us](/contact/). We fix errors, update the page date and, where it matters, note what changed.
