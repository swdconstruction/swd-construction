# SWD Construction website

Static site: no build step, no dependencies to install. Open it through any web server.

```
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Where things are

| What | Where |
| --- | --- |
| English copy | `index.html` |
| Spanish copy, projects, photos, services, form settings | `js/content.js` |
| Page behavior (language, scroll, carousel, form) | `js/main.js` |
| 3D plaza | `js/plaza.js` |
| Styles and brand colors | `css/site.css` |
| Logos, icons and the image shown when the link is shared | `assets/brand/` |
| Privacy and "page not found" pages | `privacy.html`, `404.html` |

## Common changes

**Add a project photo.** Run `python3 tools/photos.py name.jpg`, which saves the sizes the site needs in `assets/img/`. Then add an `img('name', 'English caption', 'Spanish caption')` line to the project in `js/content.js`.

**Receive bid requests without the visitor's email app.** Create a free access key at [web3forms.com](https://web3forms.com) with the inbox that should receive the requests, and paste it in `formKey` in `js/content.js`. While it is empty, the form prepares an email to `humberto@swd-construction.com` in the visitor's own email app.

**Link straight to Spanish.** Add `?lang=es` to the address.

**Move to the company domain.** Replace `https://swdconstruction.github.io/swd-construction/` in `index.html`, `robots.txt` and `sitemap.xml`.

## Notes

- The plaza follows the Lawrenceville Gateway Trailhead. Its dimensions were estimated from photos, so it is an illustration, not a survey.
- The plaza builds in steps: one scroll, swipe or arrow key plays the next part. With reduced motion turned on, the camera barely moves and videos wait for a tap. Browsers without WebGL see the site photo.
- After changing a CSS or JS file, raise its `?v=` number wherever it appears (`index.html`, `privacy.html`, `js/`) so phones do not keep the old copy.
- three.js (MIT) is included in `js/vendor/`. Anton and Montserrat are under the SIL Open Font License.
