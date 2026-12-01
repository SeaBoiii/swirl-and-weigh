# Swirl & Weigh

Swirl & Weigh is an unofficial browser game inspired by the Yo-Chi self-serve frozen yoghurt experience. The shop, characters, and artwork were made for this game.

[Play on GitHub Pages](https://seaboiii.github.io/swirl-and-weigh/)

## Play

Read the customer's ticket for the ingredients and target weight. Start at the yoghurt machine, visit the fruit and chewy toppings and the crunchy toppings, then serve at the scale. Choose a portion from Light to Heaped before adding any yoghurt or topping. Build the cup by eye. The actual weight and accuracy appear after you serve. Go back to revisit a station or undo your last addition.

- **Solo shift.** Serve four orders in each of three shifts. Each shift narrows the acceptable weight range. The browser saves your current cup, station, and best shift tips.
- **Vs AI.** Read a shared ticket, then start a 45-second race. Both racers receive up to 70 points for ingredients and weight and up to 30 for speed. The higher total wins. Equal scores draw.
- **Keyboard controls.** Press `←` or `→` to move and `1`–`4` to scoop an ingredient at your current station. All controls also work with touch or a mouse.

## Artwork

The shop panorama (`assets/shop-line.webp`) and cup backdrop (`assets/cup-stage.webp`) were created with built-in ChatGPT image generation. The cup, yoghurt, toppings, customer portraits, and the AI rival are drawn in Canvas.

<details>
<summary>Image generation prompts</summary>

**Shop panorama**

> Use case: stylized-concept. Production background for the browser game Swirl & Weigh. Generate a single uninterrupted extra-wide horizontal panorama of an original Australian-style self-serve frozen yoghurt shop as a handcrafted isometric 3D miniature. The camera is near-front orthographic with a slight downward tilt so the entire long service counter reads clearly from left to right, all four sections along the same back wall and visible at once, wide 3:1 game-banner composition (keep all important details inside the central horizontal 55% of the canvas height for safe widescreen crop). Exact left-to-right stations: (1) four tall soft serve taps in pale cream housing with original tart, pink strawberry, mango gold, and matcha green indicator details, (2) chilled open display with three visible pans of red sliced strawberries, small pink popping pearls, and colorful square mochi, (3) adjacent open pans of tan granola, dark chocolate chips and chocolate cookie crumbs, (4) a lavender checkout with a clearly visible flat digital scale, blank small screen and a stack of lime-green paper cups. Relatively large equipment shaped for readability, simple repeated geometry. Counter base grape-purple/lavender with a lime-green trim line, creamy yellow walls, graphic lilac checkerboard floor in foreground, occasional small potted plant or scalloped awning high in background, generous floor strip in front for moving game markers. Render in a polished soft plastic/clay diorama style with tactile matte bevels, studio shadows, pleasant warm light, violet/lime/vanilla palette and well-separated color accents. This is a decorative background for on-screen HTML controls. No people, no cartoon character, no writing, no words, no numbers, no visible trademarks, no watermark, no gradients over the image, no black empty borders. The shop fills the entire landscape canvas and the station equipment remains clear at small scale.

**Cup backdrop**

> Use case: stylized-concept. Generate a landscape background plate for the close-up froyo cup preview in an original browser game. Quiet stylized clay/3D toy-diorama dessert counter. A single tall very simple pale lavender scalloped niche in a lavender tiled wall, gentle buttery daylight from the upper right, soft warm lavender contact shadows and delicate reflections, flat pastel lilac and violet checkerboard counter across the lowest 22%, pale cream highlight and tiny lime accent details at far edges. The center and middle foreground must be completely clean and empty to overlay an animated toy-like lime froyo cup. Crop safe for a landscape 1.6:1 graphic, near-front orthographic view, same polished smooth matte sculpted-clay look as a cozy game shop. Use low contrast and soften all background texture. No scale, no cup, no people, no toppings, no text, no logo, no watermark, no frame, no solid borders.

</details>

## Run locally

Open `index.html` in a modern browser. The game uses plain HTML, CSS, JavaScript, and Canvas. It has no install step, external assets, or server dependencies.

## Host on GitHub Pages

In the repository's **Settings → Pages**, set the source to **Deploy from a branch** and choose **main** and **/ (root)**. The `.nojekyll` file lets GitHub Pages serve the static game as-is. Future pushes to the publishing branch update the live game.
