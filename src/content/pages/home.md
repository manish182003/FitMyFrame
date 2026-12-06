---
title: "Free Glasses Fit Scan: Face Shape, PD & Frame Size"
description: "Find your face shape, pupillary distance and glasses size in one private 10-second scan. Runs in your browser – no upload, no sign-up."
h1: "Find glasses that fit, in one 10-second scan"
answer: "FitMyFrames measures your face shape, pupillary distance (PD) and ideal frame size with your camera, entirely in your browser. Nothing is uploaded. You get a Fit Profile you can copy into any online glasses store, plus frames in your size from several stores."
eyebrow: "Free · Private · No sign-up"
keywords:
  main: "glasses fit scan"
  support: ["what glasses fit my face", "glasses size finder", "measure pd online", "face shape glasses", "what size glasses do I need"]
faq:
  - q: "Is the fit scan really free?"
    a: "Yes. The scan, the face shape detector, the PD meter and the size calculator are free with no account. We earn a commission if you buy frames through some store links, which never changes what the tools measure."
  - q: "Do you store or upload my photo?"
    a: "No. The camera image is analyzed frame by frame inside your browser and is never uploaded, saved or sent to us or anyone else. Only the resulting numbers are kept, on your own device, so you can use them later. You can clear them at any time."
  - q: "How accurate is the scan?"
    a: "PD is usually within about ±2.5 mm, or about ±1 mm if you hold a standard bank card for calibration. Every result shows its own ± range based on how consistent the measurements were during your scan. Face shape is a styling guide and borderline faces can fit two shapes."
  - q: "Can I use the results to order prescription glasses online?"
    a: "For single-vision lenses with a mild to moderate prescription, many people do. If you have a strong prescription, need progressives, bifocals or prism, or are ordering for a child, have an optician or optometrist take your measurements."
  - q: "What is a Fit Profile?"
    a: "It is a short summary of your measurements – face shape, PD (single, dual and near), face width and a recommended frame size range – saved in your browser. You can copy it as text to paste into a store’s order form or share with an optician."
  - q: "Can I try glasses on virtually?"
    a: "Yes. Our virtual try-on draws frames at real size on your live camera image, using your saved PD for scale when you have one. If you take a snapshot, it is made in your browser and offered as a download – it is never uploaded or kept by us."
  - q: "How do you know the tools work?"
    a: "Our how it works page explains every method and lists exactly what has been tested. The math is covered by automated tests on synthetic faces; a comparison with optician measurements on real people is still in progress, so we do not publish a measured accuracy figure yet."
  - q: "Does it work on a phone?"
    a: "Yes. It works in current versions of Chrome, Safari, Edge and Firefox on phones, tablets and computers with a front camera. If camera access is blocked, you can still use the printable PD ruler and the size calculator."
sources:
  - title: "Pupillary Distance (PD): What It Is & How To Measure"
    url: "https://my.clevelandclinic.org/health/articles/pupillary-distance"
    publisher: "Cleveland Clinic"
  - title: "Rüfer F, Schröder A, Erb C. White-to-white corneal diameter: normal values in healthy humans obtained with the Orbscan II topography system. Cornea. 2005;24(3):259–261"
    url: "https://pubmed.ncbi.nlm.nih.gov/15778595/"
    publisher: "Cornea (via PubMed)"
    note: "Average iris (corneal) diameter, which we use as a built-in ruler."
  - title: "ISO/IEC 7810:2019 Identification cards – Physical characteristics"
    url: "https://www.iso.org/standard/70483.html"
    publisher: "ISO"
    note: "Defines the 85.60 × 53.98 mm card size used for card calibration."
  - title: "Face landmark detection guide (MediaPipe Face Landmarker)"
    url: "https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker"
    publisher: "Google AI Edge"
  - title: "How do I measure my glasses?"
    url: "https://www.allaboutvision.com/eyewear/eyeglasses/fit/measuring-glasses/"
    publisher: "All About Vision"
published: 2026-12-06
updated: 2026-12-06
---

Buying glasses online is cheaper and faster than ever, but it comes with one big question: will they fit? Stores ask for your pupillary distance, show frames in sizes like 52-18-140 and sort them by face shape – and leave you to work out what all of that means for you. FitMyFrames answers those questions in one short scan and keeps the answers with you, not with a store.

## What the fit scan measures

One scan of about 10 seconds gives you three things.

### Your face shape

The scan finds 478 points on your face and measures the proportions that define face shape: face length compared with cheekbone width, forehead and jaw width compared with cheekbones, chin width and the angle of your jaw. It then shows how closely you match each of the [seven common face shapes](/face-shape-chart/) as a percentage, so you can see when you sit between two. The [face shape detector](/face-shape-detector/) explains this in more detail.

### Your pupillary distance (PD)

PD is the distance between the centers of your pupils, in millimeters. Lens makers use it to put the optical center of each lens in front of each eye. The scan gives you:

- **Single PD** – the total distance, for example 63 mm.
- **Dual (monocular) PD** – each eye to the center of your nose, for example 31.5 / 31.5. Useful because few faces are perfectly symmetrical.
- **Near PD** – for reading glasses. Your eyes turn inward when you read, so this is a few millimeters smaller.

Adult PD typically falls between 50 and 70 mm, with an average around 63 mm, according to the [Cleveland Clinic](https://my.clevelandclinic.org/health/articles/pupillary-distance). See our [average PD tables](/average-pupillary-distance/) for figures by sex and age.

### Your frame size

From your face width and PD, the scan recommends a range for total frame width, lens width, bridge width and temple length – the same numbers printed inside the arm of most glasses. It also tells you whether that is a small, medium or large frame on our scale. You can check any frame’s numbers against it with the [glasses size calculator](/glasses-size-calculator/).

## How it works – and why nothing is uploaded

The scan uses MediaPipe Face Landmarker, an open-source face-tracking model from Google, running inside your browser. The model and its runtime are downloaded once from our site. After that, every camera frame is analyzed on your own device and then discarded.

- **No photos are saved.** Live frames are analyzed and dropped. In card mode, one still frame is kept in memory while you mark the card’s edges, then discarded – it never leaves your device.
- **No account is needed.** Your results are saved only in your browser’s local storage, where you can clear them with one click.
- **Analytics never include your image or exact numbers.** If you allow analytics, we see that a scan was completed and the face shape or a rough PD band – never your picture.

The camera needs a scale to turn pixels into millimeters. By default we use your iris: the clear front of the eye is very similar in size from person to person, with an average diameter of about 11.7 mm ([Rüfer et al., 2005](https://pubmed.ncbi.nlm.nih.gov/15778595/)). For more accuracy, you can hold any standard-size bank, ID or loyalty card flat against your forehead. These cards are 85.60 × 53.98 mm under [ISO/IEC 7810](https://www.iso.org/standard/70483.html), so the card becomes a precise ruler: you mark its two edges on a still frame and we use its width. Cover the numbers if you like – only the edges matter.

The scan collects many readings over several seconds, discards outliers caused by blinks or head turns, and reports the median with a ± range. If the readings were inconsistent, the range is wider and the result tells you so.

## What to do with your Fit Profile

Your results are saved as a Fit Profile on this device. From there you can:

1. **Copy it** and paste it into an online store’s prescription form or a chat with customer service.
2. **Browse [frames in your size](/frames/)** from several stores, filtered by lens width, bridge, total width and the frame shapes that suit your face.
3. **Check a specific frame** by typing its numbers into the [size calculator](/glasses-size-calculator/).
4. **Read the guide for your face shape** – for example [oval](/face-shapes/oval/), [round](/face-shapes/round/) or [square](/face-shapes/square/) – for frame, hair and accessory ideas.

## When to see an optician instead

An online measurement is an estimate. It is fine for many single-vision glasses, but some prescriptions need a professional fitting. The [Cleveland Clinic](https://my.clevelandclinic.org/health/articles/pupillary-distance) recommends a specialist measurement for progressive, bifocal and trifocal lenses, and we add a few more cases:

- A strong prescription (around ±4.00 diopters or more), where a small PD error matters more.
- Progressives, bifocals or trifocals, which also need a fitting height measured in the frame you choose.
- Prism in your prescription, or a known eye-alignment condition such as strabismus.
- Glasses for a child.

In these cases, use FitMyFrames to explore styles and sizes, then let an optician take the final measurements. Our [medical disclaimer](/medical-disclaimer/) explains the limits in full.

## Why we built FitMyFrames

Most online try-on and PD tools belong to a single store and only recommend that store’s frames. Many also upload your photo to a server. We wanted one neutral place to measure once, keep the numbers yourself and compare across stores. The site is funded by affiliate commissions – when you buy through some links, the store pays us a small fee. That never changes your measurements, and every affiliate link is labeled. You can read how this works in our [affiliate disclosure](/affiliate-disclosure/) and how we handle data in our [privacy policy](/privacy/).

## Tips for an accurate scan

- **Light your face from the front.** A window or lamp behind the camera works best; avoid strong light behind you.
- **Hold the camera at eye level,** about an arm’s length away, and look straight at the lens.
- **Take off your glasses** for the PD measurement – lenses can bend the image of your eyes.
- **Pull hair away from your forehead and jaw** for a better face shape reading.
- **Keep still for a few seconds.** The on-screen guide tells you when to move closer, turn or hold steady.
- **Scan two or three times.** If the results agree within a millimeter or two, you can trust them more.

If your camera is blocked or unavailable, the [printable PD ruler](/pd-ruler/) lets you measure with a mirror or a helper instead.
