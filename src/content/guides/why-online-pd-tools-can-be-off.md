---
title: "Why Online PD Tools Can Be Off (And How to Get It Right)"
description: "Camera PD tools can be off by a few millimeters. The main error sources – scale, convergence, head angle, light – how big they are and how to reduce them."
h1: "Why online PD tools can be off"
answer: "Online PD tools measure in pixels and need a known size to convert to millimeters. Using the iris as that scale adds about ±3–4% error, because iris size varies between people. Looking at a near camera, turning your head, poor light and glasses add more. A careful scan is usually within a few millimeters; a bank card as the scale, repeated scans and good light bring it closer."
category: pd-prescription
summary: "The real error sources in camera-based PD measurement, how big each one is, and what you can do about them."
related: ["/pd-meter/", "/how-to-measure-pd-at-home/", "/dual-pd-vs-single-pd/", "/average-pupillary-distance/"]
faq:
  - q: "How accurate are online PD measurements?"
    a: "It depends on the tool and how it is used. Ours gives a ± range with every result: usually about ±2.5 mm when it uses your iris as the scale, and about ±1 mm with a bank card. A pupillometer at an optician is more accurate."
  - q: "Why did I get a different PD each time?"
    a: "Small changes in head angle, distance, light and where you look change each measurement slightly. Scan two or three times. If the results agree within about 2 mm, use the middle value; if not, improve the light and hold the camera at eye level."
  - q: "Is a 2 mm PD error a problem?"
    a: "For mild single-vision prescriptions, usually not. For strong prescriptions, progressives or prism, small errors matter more – get measured by an optician."
  - q: "Why does the bank card make it more accurate?"
    a: "A bank card is made to a standard width (85.60 mm, ISO/IEC 7810), so it is an exact ruler in the picture. The iris is a good ruler only on average, because its size differs from person to person."
  - q: "Should I wear glasses while measuring PD?"
    a: "No. Lenses magnify or shrink your eyes in the image and frames can hide the pupils. Take glasses off; if you need them to see the screen, have someone help or use a larger screen at arm’s length."
sources:
  - title: "Rüfer F, Schröder A, Erb C. White-to-white corneal diameter: normal values in healthy humans obtained with the Orbscan II topography system. Cornea. 2005;24(3):259–261"
    url: "https://pubmed.ncbi.nlm.nih.gov/15778595/"
    publisher: "Cornea (via PubMed)"
    note: "Mean white-to-white diameter about 11.7 mm with a standard deviation of about 0.4 mm."
  - title: "ISO/IEC 7810:2019 Identification cards – Physical characteristics"
    url: "https://www.iso.org/standard/70483.html"
    publisher: "ISO"
  - title: "Face landmark detection guide (MediaPipe Face Landmarker)"
    url: "https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker"
    publisher: "Google AI Edge"
  - title: "Pupillary Distance (PD): What It Is & How To Measure"
    url: "https://my.clevelandclinic.org/health/articles/pupillary-distance"
    publisher: "Cleveland Clinic"
    note: "An eye care specialist gives the most accurate measurement."
published: 2026-12-05
updated: 2026-12-05
---

Camera-based PD tools – including our own [PD meter](/pd-meter/) – are fast and convenient, but they are not magic. Every one of them has to solve the same problems, and every one of them has error. Here is where that error comes from, roughly how big each part is, and what you can do to reduce it. We think you should know this before you trust any number, including ours.

## The basic problem: pixels are not millimeters

A camera sees your pupils as points in an image. The distance between them is, say, 230 pixels. To turn that into millimeters, the tool needs something in the picture whose real size it knows. There are two common choices.

### Using your iris as a ruler

The colored part of your eye, the iris, is about the same size in most adults. A study of healthy eyes found a mean white-to-white diameter of about 11.7 mm, with a standard deviation of about 0.4 mm (Rüfer et al., 2005). Many tools – ours included – use that average.

The catch: **your** iris may not be average. With a standard deviation of 0.4 mm on 11.7 mm, a typical person’s iris differs from the average by about 3.6%. For a 63 mm PD, that is about ±2.3 mm of error, before anything else goes wrong. It is the largest single error source, and no amount of software can remove it, because it comes from your anatomy.

### Using a card as a ruler

A bank or ID card is made to a precise standard width: 85.60 mm (ISO/IEC 7810). If you hold one flat against your forehead, the tool can measure its edges and get an accurate scale – the card is a known ruler in the picture. That cuts the scale error to about 1%.

The remaining error comes from the card not being at the same depth as your eyes (it sits on your forehead, a little in front of them), from tilting it, and from finding its edges in the image. Good tools correct for depth and let you check the edges.

## Convergence: looking at the camera

When you look at something close, your eyes turn inward and your pupils move closer together. A phone or laptop camera is usually 40–60 cm away, so during the scan your eyes are partly converged. Measured directly, the result would be your near PD, a few millimeters too small for distance glasses.

A good tool estimates how far away you are and corrects for this. We use standard eye geometry (the eye rotates around a point about 13.5 mm behind the front of the cornea) to convert the measured value to distance PD. If a tool does not mention convergence at all, its results may run small.

## Head angle

If your head is turned to one side (yaw), the distance between your pupils looks shorter in the image. A 10° turn shortens it by about 1.5%. Tilting your head up or down changes it less, but it also moves the camera’s view of the pupils. Rolling your head sideways does not change the distance but makes landmarks harder to find.

Good tools check your head angle and wait until you face the camera. Ours only accepts frames where your head is nearly straight, and shows guidance until it is.

## Finding the pupil center

Software has to locate the exact center of each pupil, and that is harder than it sounds:

- **Dark eyes** make the pupil edge hard to see; the tool uses the iris instead, which is fine but slightly less precise.
- **Light from one side** creates shadows and reflections that shift the detected center.
- **Low light** adds image noise.
- **Glasses** distort the size and position of your eyes and add reflections.
- **Half-closed eyes** hide part of the iris.

Each of these adds a fraction of a millimeter to a millimeter. Averaging many frames reduces random errors – we take the median of at least 20 video frames – but it cannot fix a consistent shadow on one side.

## Camera and lens effects

Phone cameras use wide-angle lenses that slightly distort the edges of the image, and they process images in ways the tool cannot see. Keeping your face in the middle of the frame, at eye level and at arm’s length keeps these effects small.

## How the errors add up

| Error source | Typical size | How to reduce it |
| --- | --- | --- |
| Iris size vs. average | about ±2.3 mm (at 63 mm PD) | Use a card for scale |
| Card depth and edges | well under 1 mm when corrected | Hold the card flat, check its edges |
| Convergence to the camera | 2–4 mm if uncorrected | Use a tool that corrects for it |
| Head turn | up to about 1 mm | Face the camera; wait for guidance |
| Pupil detection, light | a fraction of a mm to 1 mm | Even light from the front, no glasses |

Errors that are independent partly cancel out, which is why we combine them statistically rather than simply adding them. That is how our ± ranges are calculated: usually about ±2.5 mm with the iris scale and about ±1 mm with a card. We publish the method on [how it works](/how-it-works/).

## A checklist for a better result

1. **Take off your glasses.**
2. **Face a window or lamp** so your face is evenly lit, with no strong light behind you.
3. **Hold the camera at eye level, about an arm’s length away.**
4. **Use card mode** if you have any card the size of a bank card.
5. **Look straight at the camera** and keep your head level until the scan finishes.
6. **Scan two or three times.** If the results agree within about 2 mm, use the middle value.
7. **Sanity-check the number.** Most adults are around 63 mm, usually between about 50 and 70 mm. See [average PD](/average-pupillary-distance/).
8. **Compare with another method** if you can: a [ruler at home](/how-to-measure-pd-at-home/) or an old measurement from your optician.

## When an online PD is not enough

A camera PD is good enough for most single-vision glasses with mild to moderate prescriptions. It is not the right tool when:

- you need **progressive or bifocal** lenses (they also need a fitting height),
- your prescription is **strong** (about ±4.00 D or more in any direction),
- your prescription includes **prism**,
- you are buying glasses for a **young child**.

In those cases, an optician’s measurement is worth it. Online tools, ours included, are estimates with a known range of error – not a replacement for a fitting.
