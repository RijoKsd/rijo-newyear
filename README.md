# Rijo New Year

A 3D New Year rocket you can send to anyone. Hold to light the fuse, let go, and it bursts into their name and the new year over a city at night. A lantern then carries up your wish.

Live site: https://rijo-newyear.netlify.app/

## Send it to someone

Add their name after the `#`. Your name and a wish are optional:

    https://rijo-newyear.netlify.app/#Anna
    https://rijo-newyear.netlify.app/#Anna--Sam   (from Sam)
    https://rijo-newyear.netlify.app/#Anna--Sam--Have-a-great-year   (with a wish)

Add `?midnight` before the `#` to see the last 40 seconds of the year.

The year comes from the visitor's clock, so the same link works again next year.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 22.12 or newer.

    npm install
    npm run dev       # opens the site while you change it
    npm run build     # makes the finished site in dist/
    npm run preview   # shows the finished site

## Built with

[Vite](https://vite.dev/) and [Three.js](https://threejs.org/), in plain JavaScript.

## Folders

    index.html          the page
    count-*.html        the private count page
    public/             files copied as they are: share picture, Netlify rules
    src/
      main.js           starts here: words first, then the 3D
      experience.js     loads the 3D parts in order
      config.js         your name and the wishes
      state.js          values shared between the parts
      loop.js           runs on every frame
      scene/            sky, city, river, pier, lanterns, camera
      fireworks/        rockets, bursts, sparks, words in the sky, drawing
      show/             the launch and the finale
      shaders/          small programs for the graphics chip
      render/           glow, picture quality, screen size
      ui/               names, buttons, countdown, touch, send form
      audio/            music and sounds
      services/         visitor count
      count/            the count page's script and style
      styles/           page styles
      utils/            small helpers

## Change it

The sender's name and the wishes are in `src/config.js` (`FROM` and `WISHES`). To update the live site, run `npm run build` and upload everything inside `dist/` on the Deploys page of the Netlify project.

The count page's address is private. Keep this repository private, or remove `count-*.html` first.
