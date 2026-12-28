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
| Logos traced from the brand kit | `assets/brand/` |

## Common changes

**Add a project photo.** Put `name.webp` (1600 px on the long side) and `name-sm.webp` (900 px) in `assets/img/`, then add an `img('name', 'English caption', 'Spanish caption')` line to the project in `js/content.js`.

**Receive bid requests without the visitor's email app.** Create a free access key at [web3forms.com](https://web3forms.com) with the inbox that should receive the requests, and paste it in `formKey` in `js/content.js`. While it is empty, the form prepares an email to `humberto@swd-construction.com` in the visitor's own email app.

**Link straight to Spanish.** Add `?lang=es` to the address.

## Notes

- The plaza follows the Lawrenceville Gateway Trailhead. Its dimensions were estimated from photos, so it is an illustration, not a survey.
- Visitors who ask for reduced motion see the finished plaza without the scroll animation. Browsers without WebGL see the site photo.
- three.js (MIT) is included in `js/vendor/`. Anton and Montserrat are under the SIL Open Font License.
