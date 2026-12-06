---
title: "PD Meter: Measure Pupillary Distance Online Free"
description: "Measure your pupillary distance online with your camera: single, dual and near PD with a ± range. Private – nothing is uploaded."
h1: "Online PD meter"
answer: "This PD meter measures the distance between your pupils with your webcam or phone camera in about 10 seconds. It gives your single, dual and near PD with an honest ± range – usually about ±2.5 mm, or about ±1 mm if you calibrate with a bank card. Everything runs in your browser and nothing is uploaded."
eyebrow: "Pupillary distance measurement"
keywords:
  main: "pd meter"
  support: ["measure pd online", "pupillary distance measurement", "how to measure pd", "dual pd", "near pd"]
howto:
  name: "How to measure your pupillary distance online"
  description: "Measure your pupillary distance (PD) with a camera and an optional bank-size card, using the FitMyFrames PD meter."
  totalTime: "PT2M"
  tools: ["Phone, tablet or computer with a front camera", "Optional: any card the size of a bank card"]
  steps:
    - name: "Get ready"
      text: "Take off your glasses, face a window or lamp so your face is evenly lit, and hold the camera at eye level about an arm’s length away."
    - name: "Choose a scale"
      text: "Pick iris mode for a quick estimate, or card mode for better accuracy. In card mode, hold a bank-size card flat against your forehead just above your eyebrows."
    - name: "Start the scan"
      text: "Press Start and allow camera access. Look straight at the camera, keep your head level and follow the on-screen guide until the progress bar completes."
    - name: "Calibrate with the card (card mode only)"
      text: "Press Capture, then drag the two guide lines onto the card’s left and right edges and confirm."
    - name: "Read and repeat"
      text: "Note your single, dual and near PD and the ± range. Scan two more times; if the results agree within about 2 mm, use the middle value."
faq:
  - q: "What is a normal pupillary distance?"
    a: "For adults, PD usually falls between about 50 and 70 mm, with an average around 63 mm (Cleveland Clinic). In the US Army ANSUR II survey, the mean was 61.7 mm for women and 64.0 mm for men. Children’s PD is smaller and grows with age."
  - q: "How accurate is an online PD measurement?"
    a: "Our PD meter typically reaches about ±2.5 mm using the iris as a scale and about ±1 mm with card calibration, and it shows the range for your own scan. An optician’s measurement with a pupillometer is more precise and is recommended for strong prescriptions, progressive lenses and prism."
  - q: "What is the difference between single and dual PD?"
    a: "Single PD is the total distance between your pupils, for example 63 mm. Dual (monocular) PD splits that into each eye’s distance from the center of the nose, for example 31 / 32. Dual PD is more precise because most faces are slightly asymmetric."
  - q: "What is near PD and do I need it?"
    a: "Near PD is your PD when reading. Your eyes turn inward to focus on close objects, so it is a few millimeters smaller than distance PD. Use it for reading-only glasses. For distance or everyday single-vision glasses, use distance PD."
  - q: "Can I measure PD without a camera?"
    a: "Yes. Print our PD ruler, check it against a real ruler, and have a helper read the distance between your pupils while you look at something far away. Measuring yourself in a mirror also works but is less accurate."
  - q: "Is PD on my prescription?"
    a: "Sometimes. Many eye doctors measure PD during a fitting rather than an eye exam, so it may not be printed on your prescription. You can ask the practice that examined you – in many places they will tell you if they measured it."
  - q: "Does my camera image get saved?"
    a: "No. Frames are analyzed in your browser and discarded. In card mode one still frame is held in memory while you mark the card’s edges and then discarded. Nothing is uploaded or stored; only your PD numbers are saved on your device."
sources:
  - title: "Pupillary Distance (PD): What It Is & How To Measure"
    url: "https://my.clevelandclinic.org/health/articles/pupillary-distance"
    publisher: "Cleveland Clinic"
  - title: "Pupillary distance – IPD values from the 2012 Anthropometric Survey of US Army Personnel (Gordon et al. 2014, NATICK/TR-15/007)"
    url: "https://en.wikipedia.org/wiki/Pupillary_distance"
    publisher: "Wikipedia (citing the ANSUR II survey report)"
  - title: "Rüfer F, Schröder A, Erb C. White-to-white corneal diameter: normal values in healthy humans obtained with the Orbscan II topography system. Cornea. 2005;24(3):259–261"
    url: "https://pubmed.ncbi.nlm.nih.gov/15778595/"
    publisher: "Cornea (via PubMed)"
  - title: "ISO/IEC 7810:2019 Identification cards – Physical characteristics"
    url: "https://www.iso.org/standard/70483.html"
    publisher: "ISO"
  - title: "Face landmark detection guide (MediaPipe Face Landmarker)"
    url: "https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker"
    publisher: "Google AI Edge"
published: 2026-12-06
updated: 2026-12-06
---

Your pupillary distance (PD) is the one measurement every online glasses store asks for that your eye prescription often leaves out. It tells the lab where to put the optical center of each lens. If it is off, you may look through the wrong part of the lens, which can cause eye strain or blurred vision – especially with stronger prescriptions. This PD meter measures it with your camera and tells you how sure it is.

## What you get

- **Single PD** – the distance between your pupil centers, in millimeters.
- **Dual PD** – the distance from each pupil to the center of your nose bridge (right / left). Order forms often call this monocular PD.
- **Near PD** – your PD for reading distance, calculated for a reading distance of 40 cm.
- **A ± range** for your scan, so you know how much to trust the number.

Your result is saved to your Fit Profile in this browser and used by the [glasses size calculator](/glasses-size-calculator/) and [frames finder](/frames/) to check whether a frame’s lens centers suit your eyes.

## How the PD meter works

### Finding your pupils

The meter uses Google’s MediaPipe Face Landmarker model, which runs in your browser and tracks points on your face, including the center and edge of each iris. Your pupil sits in the center of your iris, so the distance between the two iris centers is your PD – in pixels.

### Turning pixels into millimeters

To convert pixels into millimeters we need something of known size in the image. You can choose:

- **Iris mode (no card).** The visible iris is very similar in size between adults. A study of healthy eyes found an average horizontal corneal diameter of about 11.7 mm, with a standard deviation of about 0.4 mm ([Rüfer et al., 2005](https://pubmed.ncbi.nlm.nih.gov/15778595/)). We use that as a built-in ruler. Because real irises vary, this mode is accurate to about ±2.5 mm.
- **Card mode.** Any card the size of a bank card is 85.60 × 53.98 mm under [ISO/IEC 7810](https://www.iso.org/standard/70483.html). Hold it flat against your forehead, capture one still frame and mark its edges. We use its width to measure your own iris, then use that personal value for the rest of the scan. This brings accuracy to about ±1 mm. Hide the card’s numbers if you like – only its edges matter.

### Correcting for distance and head position

When you look at a camera an arm’s length away, your eyes turn slightly inward, which makes your pupils look a little closer together than when you look into the distance. The meter estimates how far you are from the camera and corrects for this, so the single PD it reports is your distance PD. Near PD is then calculated from the same geometry for a 40 cm reading distance – typically 3 to 4 mm less than distance PD.

The meter also checks every frame for head turn, tilt and nod, and for blinks. It only uses frames where your head is straight and your eyes are open, then takes the median of many readings and drops outliers. The ± range comes from how consistent those readings were, combined with the uncertainty of the scale.

## Tips for an accurate PD measurement

- **Take off your glasses.** Lenses magnify or shrink your eyes in the image.
- **Use even, front-facing light.** Dim light makes iris edges harder to detect.
- **Keep the camera at eye level** and about an arm’s length away; the guide tells you if you are too close.
- **Look straight into the camera lens,** not at the screen.
- **Scan three times** and use the middle value. If results differ by more than about 2 mm, improve the light or switch to card mode.
- **For children,** use card mode – iris size varies more at young ages – and have an optician confirm the result.

## Measure PD manually with a ruler

No camera, or want a second opinion? You can measure PD with a millimeter ruler. Our [printable PD ruler](/pd-ruler/) has a scale check so you know it printed at the right size.

**With a helper (more accurate):**

1. Sit facing each other at the same eye level, about an arm’s length apart.
2. Look past your helper at something at least 3 m (10 ft) away.
3. Your helper holds the ruler against your brow, lines up the zero with the center of your right pupil and reads the mark at the center of your left pupil.
4. Repeat three times and use the middle value.

**In a mirror (on your own):**

1. Stand about 20 cm (8 in) in front of a mirror and hold the ruler flat against your brow.
2. Close your right eye and line up the zero with the center of your left pupil.
3. Close your left eye, open your right eye and read the mark at the center of your right pupil.
4. Repeat three times. Keeping your head still while you switch eyes is hard, so mirror measurements are less reliable than a helper’s – treat them as an estimate.

## When to get PD measured by a professional

Online and ruler measurements are good enough for many single-vision glasses. The [Cleveland Clinic](https://my.clevelandclinic.org/health/articles/pupillary-distance) recommends having an eye care specialist measure PD if you need progressive, bifocal or trifocal lenses, or if you have an eye-alignment condition such as strabismus. We also recommend a professional measurement if:

- your prescription is strong (around ±4.00 diopters or more), where a small PD error causes more unwanted prism;
- your prescription includes prism;
- the glasses are for a child.

Progressive and bifocal lenses also need a **fitting height** – where your pupil sits in the chosen frame – which has to be measured with the frame on your face.

## Is your PD typical?

Most adults have a PD between about 50 and 70 mm ([Cleveland Clinic](https://my.clevelandclinic.org/health/articles/pupillary-distance)). In the US Army’s 2012 ANSUR II survey of over 6,000 adults, the average was 61.7 mm for women and 64.0 mm for men. See our [average pupillary distance](/average-pupillary-distance/) page for full tables, including children’s PD by age.
