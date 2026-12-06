---
title: "Glasses to Contacts Prescription Calculator (Vertex)"
description: "Estimate how your glasses prescription changes for contact lenses, using vertex distance math per meridian. An estimate, not a contact lens prescription."
h1: "Glasses to contacts calculator"
answer: "Contact lenses sit on the eye, about 12 mm closer than glasses, so prescriptions stronger than ±4.00 D need a different power: minus powers get weaker and plus powers get stronger. Enter your glasses prescription to see the estimated contact lens power. You still need a contact lens fitting and prescription to buy lenses."
eyebrow: "Vertex distance calculator"
keywords:
  main: "glasses to contacts prescription calculator"
  support: ["convert glasses prescription to contacts", "vertex distance calculator", "contact lens power calculator", "why is my contact prescription different"]
faq:
  - q: "Can I convert my glasses prescription to contacts?"
    a: "You can estimate the power, and that is what this calculator does. But a contact lens prescription also needs a base curve, a diameter and a specific lens brand, which are chosen at a contact lens fitting. In the US, contact lenses can only be sold with a valid contact lens prescription."
  - q: "Why is my contact lens prescription weaker than my glasses?"
    a: "If you are nearsighted, a lens closer to the eye needs less minus power to do the same job. Glasses sit about 12 mm in front of the eye; contacts sit on it. Above about ±4.00 D, the difference is at least one 0.25 D step."
  - q: "Why does the calculator not change my −3.00 prescription?"
    a: "Below ±4.00 D the vertex change is smaller than one 0.25 D lens step, so it rounds back to the same number. Your contact lens power may still differ slightly for other reasons decided at the fitting."
  - q: "What is the vertex distance formula?"
    a: "Fc = F ÷ (1 − d × F), where F is the glasses power in diopters and d is the vertex distance in meters (0.012 for 12 mm). We apply it to each principal meridian and round to the nearest 0.25 D."
  - q: "What about astigmatism?"
    a: "Astigmatism means the lens has two different powers in two directions. We convert each direction separately and then rebuild the sphere and cylinder, which is why the cylinder can change too. Astigmatism of about 0.75 D or more may need toric contact lenses, which come in fewer powers and axes."
  - q: "Can I use this for multifocal or reading contacts?"
    a: "No. Multifocal and monovision contact lenses are designed and fitted individually. Talk to your optometrist about them."
sources:
  - title: "Vertex distance"
    url: "https://en.wikipedia.org/wiki/Vertex_distance"
    publisher: "Wikipedia"
    note: "Fc = F / (1 − dF); compensation matters for powers beyond about ±4.00 D."
  - title: "Contact Lens Rule"
    url: "https://www.ftc.gov/legal-library/browse/rules/contact-lens-rule"
    publisher: "US Federal Trade Commission"
  - title: "Buying Contact Lenses"
    url: "https://www.fda.gov/medical-devices/contact-lenses/buying-contact-lenses"
    publisher: "US Food and Drug Administration"
    note: "Contact lenses are medical devices; buy them with a valid prescription."
  - title: "Understanding Your Prescription Rights for Glasses and Contact Lenses"
    url: "https://www.consumer.ftc.gov/articles/understanding-your-prescription-rights-glasses-and-contact-lenses"
    publisher: "US Federal Trade Commission"
    note: "The contact lens prescription is released after the fitting is complete."
published: 2026-12-06
updated: 2026-12-06
---

If you have ever compared your glasses prescription with a contact lens box, you may have noticed the numbers do not match. That is not a mistake. Glasses and contact lenses sit at different distances from your eye, and a lens’s effect depends on where it sits. This calculator shows how big that difference is for your prescription. It is a learning tool, not a way to order lenses.

## Why the power changes: vertex distance

Glasses sit a little in front of your eyes – usually about 12 mm from the front of the cornea. That gap is called the **vertex distance**. A contact lens sits directly on the eye, so its vertex distance is zero.

Moving a lens closer to the eye changes its effect:

- **Minus lenses (nearsighted)** become more effective when moved closer, so a contact lens needs **less** minus power. A −6.00 glasses lens is about −5.50 as a contact lens.
- **Plus lenses (farsighted)** become less effective when moved closer, so a contact lens needs **more** plus power. A +6.00 glasses lens is about +6.50 as a contact lens.

For weak prescriptions the change is tiny. Below ±4.00 D it is smaller than a 0.25 D step, so the power usually stays the same. That is why many people with mild prescriptions see the same number on their glasses and their contact lens box.

## The formula

The calculator uses the standard optics formula:

**Fc = F ÷ (1 − d × F)**

- **F** is the glasses power in diopters.
- **d** is the vertex distance in meters: 0.012 for 12 mm.
- **Fc** is the power needed at the eye.

For example, a −8.00 D glasses lens gives −8.00 ÷ (1 + 0.096) = −7.30 D, which rounds to **−7.25 D**.

We round to the nearest 0.25 D because lenses are made in quarter-diopter steps, and we leave any value of ±4.00 D or less unchanged. Every step is shown under the result, so you can check the math yourself.

| Glasses | Exact at the eye | Rounded contact estimate |
| --- | --- | --- |
| −4.00 | −3.82 | −4.00 (unchanged) |
| −5.00 | −4.72 | −4.75 |
| −6.00 | −5.60 | −5.50 |
| −8.00 | −7.30 | −7.25 |
| −10.00 | −8.93 | −9.00 |
| +5.00 | +5.32 | +5.25 |
| +8.00 | +8.85 | +8.75 |

## Astigmatism: one meridian at a time

A lens with cylinder has two different powers at right angles to each other, called the **principal meridians**. With SPH −5.00, CYL −2.00, axis 180, the power along 180° is −5.00 and the power along 90° is −7.00.

The vertex change is different for each, so the calculator converts them separately (−5.00 → −4.75 and −7.00 → −6.50) and then rebuilds the prescription: sphere −4.75, cylinder −1.75, axis 180. That is why the cylinder can get smaller too.

Astigmatism of about 0.75 D or more may call for **toric** contact lenses, which keep a set orientation on the eye. They come in fewer cylinder powers and axis steps than glasses, so your fitter picks the closest match and checks how the lens sits and rotates on your eye.

## Why this is not a contact lens prescription

Even with the power converted, you cannot buy contact lenses from this estimate:

1. **Fit matters as much as power.** A contact lens prescription also includes the **base curve** and **diameter**, chosen so the lens moves and breathes correctly on your eye. Only a fitting with an eye care professional can measure that.
2. **The brand is part of the prescription.** Materials, oxygen permeability and replacement schedules differ, and your eye doctor chooses a lens that suits your eyes.
3. **It is the law in the US.** Under the FTC’s Contact Lens Rule, sellers may only sell contact lenses with a valid contact lens prescription, which the prescriber releases after the fitting is complete. The FDA treats contact lenses as medical devices and advises buying them only with a valid prescription.
4. **Your eyes need checking.** A fitting also looks at the health of your cornea and tear film, which affects whether contacts are right for you.

Use the estimate to understand your numbers, to compare them with a contact lens prescription you already have, or to know what to expect at your fitting.

## When the estimate will not match

Your real contact lens prescription may differ from this estimate:

- **A different vertex distance.** Some frames sit closer or further than 12 mm, which changes strong prescriptions a little.
- **Over-refraction at the fitting.** Your fitter checks your vision with trial lenses in and adjusts the power.
- **Toric availability.** The closest available toric cylinder and axis may differ from the converted ones.
- **Reading needs.** If you have an ADD on your glasses prescription, contacts may be multifocal or monovision. This calculator does not cover those.

## Related tools

The [prescription reader](/how-to-read-glasses-prescription/) explains every value on your glasses prescription and checks it for copying errors. If you are ordering glasses online as well, you will also need your [PD](/pd-meter/).
