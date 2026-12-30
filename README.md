# Gid portfolio

The interactive city, gallery and About page run on Three.js and Vite. Fonts, artwork and audio are served from this project.

## Run locally

Use Node.js 22.12 or newer. From this folder, run `npm ci` once and `npm run dev` to start the site. Open the address printed by Vite.

Run `npm run build` and `npm run preview` to check the production build. Static hosting needs an `index.html` fallback for `/tutorial`, `/works`, `/works/infos` and `/about`. The built files in `dist` assume the site is hosted at the root of the domain.

The Vite development and preview servers include a WebSocket endpoint at `/plaza`. Visitors connected to the same server can see each other move. Static hosting without the endpoint gives each visitor a private city.

## Personalize the portfolio

- [src/portfolio.js](src/portfolio.js) contains the identity, sample biography in English and Japanese, email, social links and projects. Empty contact fields stay hidden. Update the page title and description in [index.html](index.html) before publishing.
- The first three entries use artwork in [public/art](public/art) and are featured on the city screens. For a new entry use a wide image, title, description, alt text, category and optional URL. With no URL, Visit opens the full image.
- The remaining 22 entries are animated examples. [src/sculpture.js](src/sculpture.js) renders the 3D studies. Their matching stills in [public/art/studies](public/art/studies) appear in the image viewer and static mode. To swap a study for a project, replace its row in the exported projects list or remove it from `studies` and add a regular project with its own image. Set the palette in the same order as the projects.
- [src/reel.js](src/reel.js) controls screen playback and transitions. [src/world.js](src/world.js) controls camera movement. [src/motion.js](src/motion.js) and [src/motion.css](src/motion.css) control interface animation and timing.
- [src/district.js](src/district.js) draws the signs around the front of the square and sets their positions and lighting. [src/render.js](src/render.js) controls the reflections and glow. [src/tunnel.js](src/tunnel.js) draws the light trails on the About page.
- The original Sound loop and interaction effect are in [public/audio](public/audio). [src/sound.js](src/sound.js) controls playback.

## Controls

Try each movement key and jump to finish the tutorial, or press Skip. Use WASD, the arrow keys or the mobile joystick to move. Drag to turn, and use Space or the jump button to jump. Select Explore again to recenter.

Click a billboard, approach a guide and press G, or open Works directly. Use left and right, the project selector, the wheel or a vertical swipe to change projects. Infos opens details. Escape closes the current view.

Sound starts after the first tutorial interaction. The lower-right button toggles audio. Select Control on desktop to replay the tutorial. Devices without WebGL 2 can still browse the gallery and About page.
