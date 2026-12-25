# Rijo New Year

A 3D New Year rocket you can send to anyone. Hold to light the fuse, let go, and it bursts into their name and the new year over a city at night. A lantern then carries up your wish.

Live site: https://rijo-newyear.netlify.app/

## Send it to someone

Add their name after the `#`. Your name and a wish are optional:

    https://rijo-newyear.netlify.app/#Anna
    https://rijo-newyear.netlify.app/#Anna--Sam   (from Sam)
    https://rijo-newyear.netlify.app/#Anna--Sam--Have-a-great-year   (with a wish)

Add `?midnight` before the `#` to see the last 40 seconds of the year.

## Built with

HTML, CSS and JavaScript, with [Three.js](https://threejs.org/) for the 3D. There is no build step.

## Files

- `index.html`: the whole site
- `rocket.jpg`: the picture shown when the link is shared
- `_redirects`: Netlify rules for the visitor count
- `count-*.html`: the private count page. Keep this repository private, or remove this file first.

## Change it

The sender's name and the wishes are near the top of the main script in `index.html` (`FROM` and `WISHES`). To update the live site, upload these files on the Deploys page of the Netlify project.
