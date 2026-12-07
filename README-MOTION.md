# MaaZeen Premium Motion & Animation Layer Guide

The MaaZeen site features a custom, lightweight, zero-dependency motion layer powered by `assets/motion.css` and `assets/motion.js`.

---

## 1. Core Principles & Safety
1. **Visible by Default**: In pure CSS (`assets/motion.css`), every `[data-anim]` element is initialized to `opacity: 1; transform: none;`. If JavaScript is disabled or delayed, the site is 100% visible and readable immediately.
2. **Instant Deep Links**: When a user arrives with an anchor hash (such as `#packages`, `#contact`, `#faq`), all elements inside that section receive `.anim-play` immediately without delay.
3. **Safety Nets**: Even under slow network or layout delays, dual safety nets trigger at `1.5s` and on `load + 1.0s`, automatically promoting any remaining `.anim-init` elements to `.anim-play`.
4. **Mobile Adaptations (< 900px)**: Heavy effects (blur, 3D card tilt, magnetic buttons, parallax) are automatically disabled. Translations are capped to a max of 20px.
5. **Accessibility**: Full respect for `prefers-reduced-motion: reduce`. When enabled, all animations, transitions, and transforms are bypassed.

---

## 2. How to Add `data-anim` to a New Element

Simply add the desired `data-anim` attribute and optional delay to your HTML element:

### Available Variants
| Variant | Attribute | Description |
| :--- | :--- | :--- |
| **Fade Up** | `data-anim="fade-up"` | Fades from 0 to 1 while rising 32px (20px on mobile). |
| **Fade Left** | `data-anim="fade-left"` | Slides in from the left (-48px on desktop, -20px on mobile). |
| **Fade Right** | `data-anim="fade-right"` | Slides in from the right (+48px on desktop, +20px on mobile). |
| **Zoom In** | `data-anim="zoom-in"` | Scales up gently from 0.94 to 1.00 with fade. |
| **Blur In** | `data-anim="blur-in"` | Desktop blur-in (8px to 0). On mobile, converts to clean fade + short slide. |
| **Clip Up** | `data-anim="clip-up"` | Elegant vertical curtain wipe using CSS `clip-path`. |
| **Clip Arch** | `data-anim="clip-arch"` | Unfolds architectural arch photo shape (`radius: 999px 999px 32px 32px`). |
| **Line Reveal** | `data-anim="line-reveal"` | Headline mask reveal for nested `.line-wrap-inner` elements. |
| **Stagger** | `data-anim="stagger"` | Staggers reveal of child `[data-anim]` elements by 80ms each. |

### Optional Delays
Add `data-delay="[100|150|200|250|300|400|500]"` to delay the trigger in milliseconds:
```html
<p class="section-lead" data-anim="fade-up" data-delay="150">
  Bespoke care rooted in ancient Ayurvedic texts.
</p>
```

---

## 3. How to Turn Off All Motion

To disable all motion, animations, and transitions across the entire site with one global flag:

```javascript
window.MOTION_OFF = true;
```

You can set this in the console, before `motion.js` runs, or dynamically at runtime:
```html
<script>
  window.MOTION_OFF = true;
</script>
```
When `window.MOTION_OFF` is `true`, all elements render instantly in their final visible state with zero movement or opacity changes.
