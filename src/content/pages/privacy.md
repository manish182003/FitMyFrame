---
title: "Privacy Policy – FitMyFrames"
description: "Your camera images never leave your device. How FitMyFrames handles measurements, local storage, analytics cookies and affiliate links."
h1: "Privacy policy"
answer: "Our camera tools run entirely in your browser: photos and video frames are never uploaded, saved or sent to us or anyone else. Your measurements stay on your device. If you allow it, we use Google Analytics to count visits and tool use – never your image or exact measurements."
eyebrow: "Legal"
faq:
  - q: "Do you upload or store my face or camera images?"
    a: "No. Camera frames are analyzed in your browser’s memory and discarded immediately. In card mode, one still frame is kept in memory while you mark the card’s edges and then discarded. Nothing is uploaded, and we have no server that could receive images."
  - q: "Where are my measurements stored?"
    a: "In your browser’s local storage on this device only. We cannot see them. Delete them with the “Delete from this device” button on your Fit Profile, or by clearing your browser’s site data."
  - q: "How do I change my cookie choice?"
    a: "Click “Cookie settings” in the footer of any page and choose Accept or Reject. Your choice is saved in your browser."
sources:
  - title: "Face landmark detection guide (MediaPipe Face Landmarker)"
    url: "https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker"
    publisher: "Google AI Edge"
    note: "The on-device face model our camera tools run in your browser."
  - title: "Consent mode overview"
    url: "https://developers.google.com/tag-platform/security/concepts/consent-mode"
    publisher: "Google for Developers"
    note: "How Google Consent Mode controls analytics cookies."
  - title: "How Google uses information from sites or apps that use our services"
    url: "https://policies.google.com/technologies/partner-sites"
    publisher: "Google"

published: 2026-12-05
updated: 2026-12-06
---

> **Placeholder notice:** the operator’s legal name and postal address below must be completed before launch, and this policy should be reviewed by a qualified professional for your jurisdictions.

**Who we are:** FitMyFrames (fitmyframes.com) is operated by **[legal name – to be completed]**, **[postal address – to be completed]**. Contact: [hello@fitmyframes.com](mailto:hello@fitmyframes.com).

## The short version

- **Your camera image never leaves your device.** All face and eye analysis runs in your browser. There is no upload, and we keep no images.
- **Your measurements stay on your device** in local storage. We do not have accounts or a database of users.
- **Analytics are optional.** If you accept, Google Analytics helps us count visits and see which tools are used. We never send images or exact measurements to it.
- **We do not sell your personal information** and we do not show ads.

## Camera and face data

When you use the fit scan, face shape detector or PD meter, your browser asks for permission to use your camera. With your permission:

1. Video frames are passed to a face-tracking model (Google’s MediaPipe Face Landmarker) that runs inside your browser using WebAssembly. The model files are downloaded from our own website.
2. The model returns the positions of points on your face for each frame. Our code turns these into measurements – for example, the distance between your pupils.
3. Each frame is discarded as soon as it has been analyzed. No photo or video is recorded.
4. In card calibration mode, one still frame is held in your browser’s memory while you mark the card’s edges, then discarded. It is never saved or uploaded.

If you choose **“Use a photo instead”**, the photo you pick is opened by your browser, analyzed in memory in the same way and discarded. It is not uploaded – “choosing a file” here never sends it anywhere.

The camera stops when the scan finishes or when you leave the page. You can also revoke camera permission at any time in your browser settings. Our site tells browsers that only fitmyframes.com itself may request the camera.

We do not use your face for identification, recognition or any purpose other than giving you measurements.

## Virtual try-on and snapshots

The [virtual try-on](/try-on/) works the same way: video frames are analyzed in your browser to find your eyes and head position, frames are drawn on top, and each frame is discarded. Nothing is recorded or uploaded.

If you press **Take a snapshot**, one picture is made **in your browser’s memory** and offered to you as a download. It is not uploaded, not saved by us and not added to any gallery. It disappears when you delete it, take another one or leave the page. If you download it, the file is saved to your device, and what you do with it is up to you.

## Prescription tools

The [prescription reader](/how-to-read-glasses-prescription/) and the [glasses to contacts calculator](/glasses-to-contacts-calculator/) work entirely in your browser. The values you type are not saved, not stored in your Fit Profile and not sent to us or to Google Analytics. Analytics may record only that a tool was used (for example, “prescription explained for both eyes”).

## Sharing your result

The **Share my result** button uses your device’s own share menu, or copies a short text to your clipboard. The text contains only your face shape and recommended frame size – never your PD or any image – and you decide where it goes. We record only that a share happened and whether it used the share menu or the clipboard.

## Embedded PD meter

Other websites may embed our PD meter in a frame. The embedded version works exactly like the tool on our site: everything runs in your browser and no image is uploaded. It loads **no analytics and no cookie banner**, so we do not track visitors on other websites. The website that embeds it may have its own privacy policy and analytics.

## Measurements and local storage

Your results – face shape and its percentages, face ratios, PD, face width and recommended frame size – are saved in your browser’s local storage as your “Fit Profile”, so you can use them across our tools. We also store:

| Key | What it holds | Why |
| --- | --- | --- |
| fmf.fitProfile.v1 | Your measurements and recommended size | So the tools and frames finder can use them |
| fmf.consent | Your analytics and advertising choices (“granted” or “denied” for each) | Remembers your cookie choice |
| fmf.theme | “light” or “dark” | Remembers your color theme |
| fmf.screenPxPerMm | Pixels per millimeter for your screen | So you do not need to recalibrate the on-screen ruler |
| fmf.pdHistory (session storage) | Your last three PD results | Lets you compare repeat scans; cleared when you close the tab |

Local storage stays on your device and is not sent to us with your requests. Delete your Fit Profile with the “Delete from this device” button, or clear all of it by clearing this site’s data in your browser.

If you copy your Fit Profile as text, it goes to your clipboard. What you do with it after that – for example, pasting it into a store’s order form – is governed by that store’s privacy policy.

<h2 id="cookies">Cookies and analytics</h2>

We use **Google Analytics 4** to understand how many people visit, which pages they read and whether the tools work. We use **Google Consent Mode**, which controls whether Google Analytics may set cookies:

- **Visitors in the European Economic Area, the UK and Switzerland:** analytics cookies are off until you click Accept.
- **Visitors elsewhere:** analytics cookies are on by default; click Reject to turn them off.
- **Advertising cookies are off for everyone** until you allow them. We do not run ads at the moment.

You can change your choice at any time on the [cookie settings](/cookie-settings/) page, linked in the footer. Our tools work the same whichever you choose. When analytics cookies are off, Google may still receive cookieless signals (such as a page view without an identifier) under Consent Mode, which it uses in aggregate.

**What we send to Google Analytics:** page views and a small set of events, such as that a scan started or finished, which face shape came out on top, a rough PD band (for example “60–62 mm”), that a filter or tool was used, that an affiliate link or embed code was clicked, and your cookie choice. We never send images, your exact PD or face measurements, or anything you type.

Google Analytics may collect information such as your approximate location, device and browser type. See [how Google uses information from sites that use its services](https://policies.google.com/technologies/partner-sites).

## Affiliate links

Some links to online stores may be affiliate links. When you click one, you go through a short redirect on our site (/go/…) and then to the store. The store or its affiliate network may set cookies to record that you came from us so they can pay us a commission. Their privacy policies apply once you are on their site. Read our [affiliate disclosure](/affiliate-disclosure/).

## Hosting and server logs

Our website is hosted on Cloudflare (Workers static assets). Like any web host, Cloudflare processes technical data such as IP addresses and request details to deliver pages and protect the site against abuse. See [Cloudflare’s privacy policy](https://www.cloudflare.com/privacypolicy/). We do not run our own application server and do not keep our own access logs.

## Email

If you email us, we receive your email address and message and use them only to reply. We keep emails only as long as needed to handle your request.

## Children

Our tools can be used to estimate a child’s PD with a parent or guardian present, but this website is not directed at children and we do not knowingly collect personal information from children. Measurements stay on the device used.

## Your rights

Depending on where you live – for example under the GDPR in the EU and UK, or state privacy laws in the US such as California’s – you may have rights to access, correct, delete or object to the processing of personal information about you, and to withdraw consent. Because we do not hold your measurements, the main data we could have about you is analytics data held by Google and any emails you send us. Contact us at [hello@fitmyframes.com](mailto:hello@fitmyframes.com) and we will help. You may also complain to your local data protection authority.

## Changes

If we change this policy, we will update the date shown on this page. Significant changes – for example, if we ever began processing images on a server, which we do not plan to do – would be announced clearly on the site before taking effect.
