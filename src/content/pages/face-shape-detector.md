---
title: "Face Shape Detector: Find Your Face Shape Free"
description: "Find your face shape in 10 seconds with your camera. See the ratios behind the result and which glasses suit you. Private – nothing is uploaded."
h1: "Face shape detector"
answer: "Look into your camera for about 10 seconds and the detector measures your face length, forehead, cheekbone and jaw widths and jaw angle, then shows how closely you match each of the seven face shapes. It runs entirely in your browser – your image is never uploaded or saved."
eyebrow: "Free face shape analysis"
keywords:
  main: "face shape detector"
  support: ["what is my face shape", "face shape analyzer", "face shape finder", "face shape test", "what glasses suit my face"]
faq:
  - q: "How does the face shape detector work?"
    a: "It finds 478 landmarks on your face with Google’s MediaPipe Face Landmarker, running in your browser. From them it measures face length, forehead, cheekbone and jaw width, chin width and jaw angle, averages these over many video frames and compares the ratios with reference proportions for seven face shapes."
  - q: "Is my photo uploaded or stored?"
    a: "No. The camera stream is processed frame by frame on your device and nothing is saved or sent. Only the resulting face shape and ratios are stored in your browser so you can use them in our other tools, and you can delete them at any time."
  - q: "Why does it show two face shapes?"
    a: "Real faces rarely match one textbook shape. If two shapes score closely, for example 52% oval and 41% oblong, your face has features of both and advice for either shape will work. A clear single winner means your proportions are close to one shape."
  - q: "Can I use the detector with glasses on?"
    a: "Thin frames usually do not affect the result, but thick frames can hide the brow and cheekbone landmarks. For the most reliable reading, take your glasses off and pull your hair back from your forehead and jawline."
  - q: "Does the detector work for all ages, genders and skin tones?"
    a: "The detector only measures geometry; it does not use gender, age or skin tone. Face landmark models can be less accurate in poor lighting, so a well-lit, front-facing position matters more than anything else. Children’s faces are still changing, so treat their results as a rough guide."
  - q: "How accurate is a face shape test?"
    a: "There is no medical or international standard for face shapes – they are a styling convention. Our detector measures your proportions consistently, but the boundaries between shapes are a judgement. That is why we show the ratios and percentages, not just a label."
sources:
  - title: "Face landmark detection guide (MediaPipe Face Landmarker)"
    url: "https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker"
    publisher: "Google AI Edge"
  - title: "What is my face shape? Use this guide to find out what glasses suit you"
    url: "https://www.allaboutvision.com/eyewear/eyeglasses/fit/what-is-my-face-shape/"
    publisher: "All About Vision"
  - title: "How do I measure my glasses?"
    url: "https://www.allaboutvision.com/eyewear/eyeglasses/fit/measuring-glasses/"
    publisher: "All About Vision"
published: 2026-12-05
updated: 2026-12-05
---

Most face shape quizzes ask you to look in a mirror and decide whether your jaw is “soft” or “angular”. That is hard to judge about your own face, and lighting and camera angle change what you see. This detector measures your face instead, shows you the numbers behind the answer and keeps everything on your device.

## How to use the face shape detector

1. **Allow camera access** when your browser asks. The camera is used only while the scan runs.
2. **Face the camera straight on,** at eye level and about an arm’s length away. Keep your head level.
3. **Pull your hair away** from your forehead and jaw, and take off thick glasses.
4. **Hold still for a few seconds.** The guide on screen tells you if you are too close, too far, tilted or turned. It only collects measurements when your head is straight.
5. **Read your result:** your best-matching shape, the percentage match for every shape and the ratios we measured.

Your result is saved to your Fit Profile in this browser, so the [frames finder](/frames/) and [glasses size calculator](/glasses-size-calculator/) can use it.

## What the detector measures

Face shape guides describe shapes by comparing a few widths and the face’s length. The detector measures the same things from facial landmarks:

| Measurement | How we measure it | Why it matters |
| --- | --- | --- |
| Face length ÷ cheekbone width | Upper forehead to chin, divided by the width across the cheekbones | Separates long shapes (oblong) from short ones (round, square) |
| Forehead ÷ cheekbones | Width at the temples divided by cheekbone width | High for heart; low for diamond and triangle |
| Jaw ÷ cheekbones | Width between the jaw corners divided by cheekbone width | High for square and triangle; low for heart and diamond |
| Chin ÷ cheekbones | Width of the chin area | Pointed (heart, diamond) vs broad (square) |
| Jaw angle | The angle at the corner of the jaw | Sharp corners (square) vs soft curves (round, oval) |

We measure face length from a landmark on the upper forehead rather than the hairline, because hairlines vary so much and are often hidden. That means our length ratios are a little lower than tape-measure guides that go to the hairline.

### From measurements to a face shape

Each of the [seven face shapes](/face-shape-chart/) has a set of reference proportions – for example, an oblong face is long relative to its width, and a heart face has a wide forehead and narrow jaw. The detector compares your ratios with each reference and turns the distances into percentages that add up to 100%. The closest shape is your result, and the percentages show how clear-cut it is.

The reference proportions are our own, based on the definitions used in eyewear styling guides. They are not a clinical classification, and we tune them as we learn more. We tell you this because many face shape tools present a single label as if it were a fact.

### Why it averages many frames

A single photo can mislead: a slight head tilt makes the jaw look wider, and a turned head changes every width. The detector checks your head position on every frame – turn, tilt and nod – and only uses frames where your head is close to straight. It then takes the median of many readings and drops outliers, so a blink or a quick movement does not change the answer.

## Understanding your result

**A clear result** (one shape well ahead of the others) means your proportions are close to that shape’s reference. Go straight to its guide: [oval](/face-shapes/oval/), [round](/face-shapes/round/), [square](/face-shapes/square/), [oblong](/face-shapes/oblong/), [heart](/face-shapes/heart/), [diamond](/face-shapes/diamond/) or [triangle](/face-shapes/triangle/).

**A split result** (two shapes close together) is common and useful. It tells you which features you share with each shape. Frames that appear on both shapes’ recommended lists are your safest choices.

**An unexpected result** usually comes from lighting, a tilted head or hair covering the forehead or jaw. Scan again in even, front-facing light. If the result is stable across two or three scans, it reflects your proportions.

## What face shape tells you about glasses

Most eyewear styling advice follows a simple idea: contrast the shape of your face. Angular frames add definition to round faces; curved frames soften square ones; deep frames shorten long faces; top-heavy frames balance a wide jaw. Your result shows frames that tend to suit your face and those that are usually less flattering.

Face shape is only half of fit, though. A flattering style in the wrong size will still look wrong. The [fit scan](/) measures your face width and [pupillary distance](/pd-meter/) as well, and recommends a lens width, bridge and total frame width. Combine the two: pick a recommended style, then filter by size in the [frames finder](/frames/).

## Privacy: how your camera is used

- The detection model runs in your browser using WebAssembly. It is loaded from our own site, not a third-party server.
- Each camera frame is analysed in memory and discarded. No photo or video is recorded, uploaded or stored.
- Only the numbers – your face shape, percentages and ratios – are saved, in your browser’s local storage. Delete them at any time from your Fit Profile.
- If you accept analytics cookies, we record that a scan finished and which face shape came out on top, never your image or measurements.

Read the full [privacy policy](/privacy/) for details.

## Limits of face shape detection

Face shape is a styling idea, not a medical measurement. Some things to keep in mind:

- **There is no standard definition.** Different guides use slightly different descriptions, and some add shapes such as rectangle or pear. We use seven common shapes and note the alternative names on each guide.
- **Hair, beards and makeup** can change how your face looks without changing its bone structure. The detector measures the structure; your stylist may consider the whole look.
- **Faces change.** Weight changes, age and dental work can shift proportions over time.
- **Lighting and camera quality matter.** Low light and wide-angle phone cameras held very close can distort widths.

If you are choosing prescription glasses, especially with a strong prescription, progressive lenses or prism, ask an optician to confirm the fit – lens thickness and fitting height matter as much as style.
