---
title: "Virtual Glasses Try-On: Free, Private, True to Size"
description: "Try on glasses online with your camera or a photo – 12 frame styles shown at real size on your face. Free, no sign-up, nothing uploaded."
h1: "Virtual glasses try-on"
answer: "Turn on your camera or pick a photo and see 12 frame styles on your face, drawn at their real width in millimeters. You can switch frames, change colors, compare two frames side by side and save a snapshot. Everything runs in your browser, so your face is never uploaded."
eyebrow: "Try glasses on online"
keywords:
  main: "virtual glasses try on"
  support:
    [
      "glasses try on",
      "try on glasses online",
      "virtual glasses try on with photo online free",
      "try on glasses with camera",
    ]
faq:
  - q: "Is this virtual glasses try-on really free?"
    a: "Yes. There is no sign-up, no app and no paywall. The try-on runs in your web browser on your own device. We earn money from some store links (clearly marked), not from your photos or data."
  - q: "Can I try on glasses with a photo instead of my camera?"
    a: "Yes. Choose “Use a photo instead” and pick a clear, front-facing picture with your whole face visible and no glasses on. The photo is analyzed inside this browser tab and is never uploaded. You can switch frames and colors on the photo just like in live mode."
  - q: "Are the frames shown at their real size?"
    a: "They are drawn to scale. We work out millimeters per pixel from your iris, which is about 11.7 mm across in most adults, or from your saved PD if you measured it. Because iris size varies a little between people, the width on screen is usually within about 4–7% of the real width – closer if you use a measured PD. For sizing decisions, use the numbers from the fit scan."
  - q: "Do you save my photo or snapshot?"
    a: "No. Camera frames and photos stay in your browser’s memory while the page is open. A snapshot is created on your device and only leaves it if you press Download. Closing the page discards everything."
  - q: "Why does a frame look too wide or too narrow on me?"
    a: "It probably is. The hint under the preview compares the frame’s total width with your ideal range from your Fit Profile, for example “This frame is 4 mm wider than your ideal size.” A few millimeters either way is fine; more than about 5 mm usually shows as a gap or a pinch at the temples."
  - q: "Can I try on a specific frame from a store?"
    a: "Use “Try on” on a frame card in our frames finder. If the store gives us a clean front-view image we can use, you see that exact frame. Otherwise you see the closest of our drawn styles at that frame’s exact size, clearly labeled as a similar style."
sources:
  - title: "Normal values of the cornea diameter (white-to-white) in adults"
    url: "https://pubmed.ncbi.nlm.nih.gov/15778595/"
    publisher: "Rüfer F. et al., Cornea 2005"
    note: "Mean horizontal visible iris diameter ≈ 11.7 mm – the default scale for drawing frames to size."
  - title: "Face landmark detection guide"
    url: "https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker"
    publisher: "Google AI Edge (MediaPipe)"
    note: "On-device model that finds 478 face points, including the irises."
  - title: "1€ Filter: A Simple Speed-based Low-pass Filter for Noisy Input in Interactive Systems"
    url: "https://gery.casiez.net/1euro/"
    publisher: "Casiez, Roussel & Vogel, CHI 2012"
    note: "The smoothing filter that keeps the frames steady on your face."
  - title: "How do I measure my glasses?"
    url: "https://www.allaboutvision.com/eyewear/eyeglasses/how-to-measure-glasses/"
    publisher: "All About Vision"
    note: "Typical lens, bridge and temple sizes."
published: 2026-12-05
updated: 2026-12-05
---

## How the try-on works

The try-on uses the same on-device face model as our [face shape detector](/face-shape-detector/) and [PD meter](/pd-meter/). It finds 478 points on your face many times a second, including the centers of both irises, the bridge of your nose and the sides of your head near your ears. From those points we work out three things for every frame of video:

- **Where the frame sits.** The midpoint between your pupils lines up with the frame’s lens centers, set slightly below the pupils, the way most glasses sit on the nose.
- **How your head is turned.** We measure roll (tilt), yaw (turning left or right) and pitch (nodding). The frame tilts with you, gets narrower as you turn, and the temple arm on the far side disappears behind your head while the near one appears, as real glasses do.
- **How big it should be.** Every style is drawn in millimeters. To convert millimeters to screen pixels we use your iris, which is about 11.7 mm across in most adults, or your saved PD if you have measured it. A 140 mm frame is drawn about 140 mm wide on your face.

A light smoothing filter (the “1€ filter” from human–computer interaction research) keeps the frame steady when you hold still without making it lag when you move.

## Why real size matters more than looks

Most online try-ons scale each frame to fit your face. That flatters every frame, which is the opposite of what you need when you are deciding. Here, a large frame looks large and a narrow one looks narrow. If you have a [Fit Profile](/) on this device, the hint under the preview tells you how each frame compares with your ideal width, for example “This frame is 4 mm wider than your ideal size.”

As a rule of thumb from our [glasses size calculator](/glasses-size-calculator/):

- **Within your range:** the frame front is about as wide as your face at the temples.
- **2–5 mm too wide:** usually still fine, especially with adjustable nose pads.
- **More than 5 mm too wide:** gaps at the temples, and the glasses slide down.
- **More than 5 mm too narrow:** pinching at the temples and lenses that sit too close together for your PD.

Use the **Size** switch to see the same style in small, medium and large, or at **My size** if you have done the fit scan.

## The 12 styles

All the drawings are our own, simplified versions of common frame shapes, not copies of any brand’s design:

| Style            | Reads as                                       | Often suggested for     |
| ---------------- | ---------------------------------------------- | ----------------------- |
| Rectangle        | Straight, structured                           | Round, oval             |
| Square           | Bold, defined corners                          | Round, oval, oblong     |
| Round            | Soft, vintage, light                           | Square, heart, oblong   |
| Oval             | Gentle, understated                            | Square, heart, diamond  |
| Cat-eye          | Lifted, retro                                  | Square, diamond         |
| Aviator          | Teardrop, metal, relaxed                       | Square, heart, oval     |
| Browline         | Strong upper line                              | Diamond, triangle       |
| Geometric        | Flat-sided, modern                             | Round, oval             |
| Oversized square | Big, fashion-forward                           | Oblong, oval            |
| Rimless          | Barely there                                   | Square, heart, diamond  |
| Classic D-frame  | Flat top, rounded bottom – an everyday classic | Round, oval, triangle   |
| Butterfly        | Large, dramatic flare at the top               | Diamond, triangle       |

Tick **Only styles that suit** to filter the list by face shape. The suggestions follow the usual styling idea of contrast: curved frames soften angular faces, and angular frames add structure to soft ones. It is styling advice, not science, so try anything you like. Each [face shape guide](/face-shape-chart/) explains the reasoning.

## Tips for a realistic try-on

- **Light from the front.** A window or lamp in front of you works best. Strong light behind you makes your face dark and the tracking less steady.
- **Glasses off.** The model needs to see your eyes. Reflections on your own lenses can confuse it.
- **Arm’s length.** Hold your phone or sit about 40–60 cm (16–24 in) from the camera, at eye level.
- **Turn slowly.** Turn your head a little to each side to see the frame in profile. The near temple arm appears as you turn.
- **Compare two at a time.** Press **Compare 2 frames**. The current frame becomes A, and whatever you pick next shows as B, side by side.
- **Snapshot and decide later.** A snapshot is created on your device. Download it if you want to keep it or ask a friend; nothing is sent anywhere unless you send it.

If your device struggles to run the live view smoothly (below about 12 frames per second), the try-on switches to photo mode automatically, using a still from your camera that stays on your device.

## Photo mode

No camera, or prefer not to use it? Choose **Use a photo instead**. A good photo:

- faces the camera straight on, with both ears roughly equally visible;
- shows your whole face and some hair, without glasses;
- is sharp and evenly lit.

The face model finds your eyes in the photo, and you can switch frames, colors and sizes as in live mode. Scaling from a photo uses the iris, so a sharp, high-resolution photo gives the most accurate size.

## From try-on to the right frame

Liking a style is half the decision; the other half is fit. Once you have a favorite shape:

1. Check your numbers with the free [fit scan](/) (face width, PD and frame size), or read the numbers inside your current glasses with the [size calculator](/glasses-size-calculator/).
2. Open [frames in your size](/frames/) and filter by that shape. Each frame card has a **Try on** button.
3. Before you order, confirm your PD. If you have a strong prescription, need progressives or prism, or are buying for a child, ask an optician to measure you.

## Privacy

The try-on is built so that your face never leaves your device. The face model and its files are served from our own domain and run in your browser. Video frames are processed in memory and discarded. Photos you pick are opened only inside this tab. Snapshots exist only on your device. There are no ads on this page. The only analytics are the ones described in our [privacy policy](/privacy/), and they record events like “try-on started” – never images or measurements.
