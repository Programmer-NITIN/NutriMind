# Design System Strategy: The Living Wellness Interface

## 1. Overview & Creative North Star
**Creative North Star: "The Ethereal Lab"**
The objective of this design system is to bridge the gap between clinical precision and organic human wellness. We are moving away from the "Dashboard" aesthetic and toward a "Curated Journal" experience. This system rejects the rigid, boxy constraints of traditional SaaS web apps in favor of **Tonal Fluidity**.

By leveraging high-contrast typography scales (Manrope for editorial impact, Inter for functional clarity) and intentional asymmetry, we create a layout that feels "breathtakingly light." We prioritize negative space as a functional element, allowing the AI's intelligence to feel like a guiding whisper rather than a data overload.

---

## 2. Colors & Surface Philosophy
Our palette is rooted in a "Clean White" foundation, using the "Healthy Green" accent not just as a color, but as a pulse of life within the interface.

### The "No-Line" Rule
**Borders are a design failure.** To achieve a high-end editorial feel, you are prohibited from using 1px solid borders to section content. Boundaries must be defined through:
1.  **Background Shifts:** Place a `surface-container-low` component on a `surface` background.
2.  **Negative Space:** Use the `12` (4rem) or `16` (5.5rem) spacing tokens to create mental groupings.
3.  **Tonal Transitions:** Use subtle shifts in gray to define where one thought ends and another begins.

### Surface Hierarchy & Nesting
Treat the UI as physical layers of frosted glass.
*   **Base Layer:** `surface` (#f7f9fb)
*   **Secondary Sections:** `surface-container-low` (#f2f4f6)
*   **Interactive Cards:** `surface-container-lowest` (#ffffff)
*   **Overlays/Modals:** `surface-bright` with 80% opacity and a `24px` backdrop-blur.

### The "Glass & Gradient" Rule
Standard flat colors feel static. For main CTAs and hero progress indicators, use a **Signature Texture**:
*   **Vibrant Gradient:** Transition from `primary` (#006e2f) to `primary-container` (#22c55e) at a 135-degree angle.
*   **Glassmorphism:** For floating AI insights, use `surface_container_lowest` at 60% opacity with a `backdrop-filter: blur(20px)`.

---

## 3. Typography: The Editorial Voice
We use a dual-typeface system to balance authority with accessibility.

*   **The Authority (Manrope):** Used for `display` and `headline` scales. Its wide stance and modern geometric builds feel "intelligent" and "premium."
*   **The Utility (Inter):** Used for `title`, `body`, and `label` scales. Inter provides maximum legibility for nutritional data and AI-generated text.

**Hierarchy Strategy:**
*   **Display-LG (3.5rem):** Use for hero statements or daily calorie totals.
*   **Headline-SM (1.5rem):** Use for section headers.
*   **Body-MD (0.875rem):** Use for all primary reading content to maintain a "light" feel.

---

## 4. Elevation & Depth: Tonal Layering
Traditional shadows are too heavy for this system. We use **Ambient Depth**.

*   **The Layering Principle:** Instead of a shadow, place a `surface-container-lowest` card on top of a `surface-container` background. This creates a soft, natural lift.
*   **Ambient Shadows:** When an element *must* float (e.g., a floating action button), use a 4% opacity shadow using the `on-surface` color, with a blur radius of `32px`. It should feel like a soft glow, not a drop shadow.
*   **The "Ghost Border" Fallback:** If accessibility requires a container edge, use the `outline-variant` token at **10% opacity**. It should be barely perceptible.
*   **2xl Roundedness:** All containers and cards must use the `lg` (2rem) or `xl` (3rem) corner radius. This mimics the organic curves of nature and premium hardware (Apple Pro Display style).

---

## 5. Components

### Buttons
*   **Primary:** A gradient of `primary` to `primary-container`. `full` rounded corners. No border.
*   **Secondary:** `surface-container-high` background with `on-surface` text.
*   **Tertiary:** Ghost style. No background, `primary` text, bold weight.

### Cards & Lists
*   **The Rule:** No divider lines.
*   **Implementation:** Use `surface-container-low` backgrounds for the "track" and `surface-container-lowest` for the individual items. Space items using the `3` (1rem) spacing token to allow the background to act as the separator.

### AI Insight Chips
*   **Style:** `glassmorphism` effect. 40% opacity `primary_fixed_dim` background with a `blur(12px)`. These should appear to float over content, providing "smart" suggestions.

### Input Fields
*   **Style:** Minimalist. No bottom line or box. Use a `surface-container-low` filled background with `xl` (3rem) rounding. The label should sit inside the field in `label-md` uppercase.

### Progress Rings (The Core "Pulse")
*   **Visual:** Use the `primary_container` (#22c55e) for the progress fill. The "track" should be `surface-container-highest` at 30% opacity.

---

## 6. Do's and Don'ts

### Do
*   **Do** use asymmetrical layouts (e.g., a large display-md headline on the left with a small body-sm caption tucked under it).
*   **Do** embrace massive amounts of white space. If you think there’s enough space, add 20% more.
*   **Do** use `primary_fixed_dim` for subtle "Success" states rather than the full vibrant green to keep the UI calm.

### Don't
*   **Don't** use 100% black (#000000). Always use `on-surface` (#191c1e) for text.
*   **Don't** use sharp corners. Everything must feel "soft to the touch" (minimum `DEFAULT` 1rem).
*   **Don't** use "Card-on-Card" shadows. Use tonal shifts to differentiate nested layers.
*   **Don't** use standard "Select" dropdowns. Create custom glass-blurred overlays.