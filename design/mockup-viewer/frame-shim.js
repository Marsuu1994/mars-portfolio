/* Mockup Viewer frame shim (design/README.md › Mockups › Viewing on a phone).
   build.sh puts this script at the top of every mockup it copies into the viewer; the mockup in
   the repository never carries it. It fixes two things that break a mockup's Design tab inside
   the viewer artifact, whatever the mockup's own code does:
   - Blank frame: the artifact's sandbox won't load a frame from a blob: URL. When a page sets an
     iframe's src to a blob: URL made from an HTML string, this gives the frame that string
     through srcdoc instead.
   - # links: in a srcdoc frame, href="#about" resolves against the viewer's own address, so a
     click loads the viewer inside the frame. Every page given to a frame through srcdoc gets a
     small script that scrolls to the link's target in place. */
(() => {
  const hashLinks =
    '<script>document.addEventListener("click", function (event) {' +
    ' if (event.defaultPrevented) return;' +
    ' var link = event.target.closest && event.target.closest("a[href^=\\"#\\"]");' +
    ' if (!link) return;' +
    ' event.preventDefault();' +
    ' var target = document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1)));' +
    ' if (target) target.scrollIntoView(); else window.scrollTo(0, 0);' +
    ' });<\/script>';
  const withHashLinks = (page) => {
    const text = String(page);
    return /<\/body>/i.test(text) ? text.replace(/<\/body>/i, `${hashLinks}</body>`) : text + hashLinks;
  };

  const htmlOfUrl = new Map();
  const NativeBlob = window.Blob;
  window.Blob = class extends NativeBlob {
    constructor(parts = [], options = {}) {
      super(parts, options);
      const isHtml = /^text\/html/i.test(options.type || '');
      if (isHtml && parts.every((part) => typeof part === 'string')) this.viewerHtml = parts.join('');
    }
  };
  const createObjectURL = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (object) => {
    const url = createObjectURL(object);
    if (object && typeof object.viewerHtml === 'string') htmlOfUrl.set(url, object.viewerHtml);
    return url;
  };

  const frame = HTMLIFrameElement.prototype;
  const srcProperty = Object.getOwnPropertyDescriptor(frame, 'src');
  const srcdocProperty = Object.getOwnPropertyDescriptor(frame, 'srcdoc');
  Object.defineProperty(frame, 'srcdoc', {
    ...srcdocProperty,
    set(page) {
      srcdocProperty.set.call(this, withHashLinks(page));
    },
  });
  Object.defineProperty(frame, 'src', {
    ...srcProperty,
    set(url) {
      if (htmlOfUrl.has(String(url))) this.srcdoc = htmlOfUrl.get(String(url));
      else srcProperty.set.call(this, url);
    },
  });
  const setAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    const attribute = String(name).toLowerCase();
    if (this instanceof HTMLIFrameElement && (attribute === 'src' || attribute === 'srcdoc')) this[attribute] = value;
    else setAttribute.call(this, name, value);
  };
})();
