---
title: "About FitMyFrames: How Our Fit Tools Work"
description: "Who makes FitMyFrames, how our face shape, PD and frame size tools work, how we check facts and how the site is funded."
h1: "About FitMyFrames"
answer: "FitMyFrames is an independent website that helps you find glasses that fit. Our free tools measure face shape, pupillary distance and frame size privately in your browser, and our guides explain what those numbers mean – with sources for every health figure."
eyebrow: "About us"
faq:
  - q: "Is FitMyFrames owned by a glasses store?"
    a: "No. We are independent and do not sell glasses. We link to several stores and may earn affiliate commissions, which we disclose."
  - q: "Who writes FitMyFrames, and is it medically reviewed?"
    a: "FitMyFrames is built and written by Manish Joshi, who is not an eye care professional. The content is not medically reviewed. Instead, every health figure links to its published source so you can check it, and we say clearly when you should see an optician."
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
published: 2026-12-06
updated: 2026-12-06
---

## Why we built it

Ordering glasses online can save a lot of money, but it leaves you to answer questions an optician would normally handle: What is my PD? Will a 52-18-140 frame fit? Which shapes suit my face? Most online tools that answer these belong to a single store, and many upload a photo of your face to do it.

We wanted one neutral place to measure once, keep your numbers yourself and use them at any store. That is FitMyFrames.

## What we believe

- **Your face stays on your device.** Every camera tool runs in your browser. We built the site so that images never need to leave your device, and there is no server that could receive them. See our [privacy policy](/privacy/).
- **Honest numbers.** Every measurement shows a ± range based on your own scan. We would rather tell you a result is uncertain than give you false precision.
- **Sources, not hearsay.** Every health figure on the site links to its source in a “Sources” list at the bottom of the page.
- **No fake social proof.** We do not publish invented reviews, testimonials, user counts, awards or “as seen in” logos.
- **Know the limits.** Online measurement is not an eye exam. We tell you clearly when to see an optician instead.

## How our tools work

### Face tracking

Our camera tools use **MediaPipe Face Landmarker**, an open-source model from Google that finds 478 points on a face, including the iris. We host the model files on our own site, and the model runs in your browser using WebAssembly.

### Pupillary distance

We measure the distance between your iris centers in pixels and convert it to millimeters using a known size: either the average human iris diameter of about 11.7 mm ([Rüfer et al., 2005](https://pubmed.ncbi.nlm.nih.gov/15778595/)) or a standard bank-size card of 85.60 mm width ([ISO/IEC 7810](https://www.iso.org/standard/70483.html)). We correct for the inward turn of your eyes when looking at a nearby camera, reject frames with blinks or head turns and report the median with a ± range. The [PD meter page](/pd-meter/) explains the method in detail.

### Face shape

We measure face length and the widths of the forehead, cheekbones and jaw, plus jaw angle, and compare these ratios with reference proportions for seven shapes. The reference proportions are our own, based on the definitions used in eyewear styling guides – face shape has no clinical standard – and we show you the percentages rather than a single label. See the [face shape detector](/face-shape-detector/).

### Frame size

We recommend a frame width close to your face width and use your PD to check lens centering. The formulas are simple and documented on the [glasses size calculator](/glasses-size-calculator/) page.

### Virtual try-on

The [try-on](/try-on/) draws frames at real size on your live camera image, using the same face landmarks and your saved PD when you have one. Snapshots are made in your browser and never uploaded.

### Prescription tools

The [prescription reader](/how-to-read-glasses-prescription/) explains each value and checks the format, and the [glasses to contacts calculator](/glasses-to-contacts-calculator/) applies the standard vertex distance formula. Neither replaces a contact lens fitting or an eye exam.

### Testing

The measurement code is covered by automated tests using synthetic faces with known dimensions. These tests check that the maths is right; they do not prove real-world accuracy, which depends on cameras, lighting and faces. A comparison with professional measurements is in progress, and we will publish the results when we have them. Our [how it works](/how-it-works/) page explains every method and exactly what has been tested.

## Editorial standards

FitMyFrames is built and written by **Manish Joshi**, who runs the site from India. Every health figure is checked against its source before publishing, and each page shows when it was last updated. Styling advice (such as which frames suit a face shape) reflects common eyewear styling guidance and is labeled as such, not presented as science.

### No medical review

Manish is not an optometrist, optician or doctor, and our health content has not been reviewed by one. We do not claim otherwise. That is why every health figure links to its source, and why our pages tell you when a professional measurement or eye exam is the better choice. Read our [medical disclaimer](/medical-disclaimer/).

### Corrections

If you find an error, email [gyaniexpert@gmail.com](mailto:gyaniexpert@gmail.com). We fix factual errors promptly and update the page date.

## How we are funded

FitMyFrames is free and has no ads. We plan to earn affiliate commissions from glasses stores when visitors buy through our links. Commissions never affect measurements or rankings. Read our [affiliate disclosure](/affiliate-disclosure/).

## Contact

Questions, corrections or partnership enquiries: see our [contact page](/contact/).
