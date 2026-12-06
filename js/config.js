/*
 * Site-wide settings. Every external/placeholder URL and the Industry
 * potential card data live here and nowhere else.
 */
window.CAPTIENCE_CONFIG = {
  /* Applied by main.js to any element with a matching data-link attribute,
     e.g. <a data-link="linkedin">. */
  links: {
    linkedin: 'https://www.linkedin.com/company/captience/',
    x: 'https://x.com/joincaptience',
    privacy: 'privacy.html'                // placeholder page; relative so it also works when hosted in a subfolder
  },

  /* Contact section services. If a value is removed or invalid, that widget
     is simply left out (and a warning is logged in the browser console).

     NEVER put a secret key here. This file is public. The Turnstile SECRET key
     belongs only in the Formspree dashboard (form settings → CAPTCHA →
     Cloudflare Turnstile), where Formspree uses it to verify each submission. */
  contact: {
    // Calendly event link (an https://calendly.com/… URL)
    calendlyUrl: 'https://calendly.com/contact-joincaptience/30min',

    // Formspree form endpoint (https://formspree.io/f/<form id>)
    formspreeEndpoint: 'https://formspree.io/f/myejylol',

    // Cloudflare Turnstile SITE key (public, safe to publish). The widget only
    // works on hostnames listed for it in Cloudflare: joincaptience.com (and
    // www.joincaptience.com), marcellonora.github.io,
    // plus 'localhost' / '127.0.0.1' for local testing. For a quick local try,
    // Cloudflare's always-pass test key is '1x00000000000000000000AA'.
    turnstileSiteKey: '0x4AAAAAAGjG5sIOQaOFULZL'
  },

  /* Industry potential cards, in display order.
     - members: the member count exactly as Skool shows it, written as a plain
       number (Skool's "27.9k" is 27900). It's displayed the way Skool shows it
       (989, 27.9k, 2k, 8.4k).
     - monthlyPrice: listed price in US dollars per month.
     - imageAlt: what the banner image shows, for screen readers (the name is
       already read out from the card title, so don't just repeat it).
     Theoretical monthly revenue is calculated in main.js as
     members × monthlyPrice, so never type it in here. */
  communities: [
    {
      name: 'Blue-Collar Biz Accelerator',
      image: 'assets/skool/blue-collar.png',
      imageAlt: 'Blue Collar Business Accelerator logo: stars-and-stripes lettering with a rising arrow on black',
      members: 989,
      monthlyPrice: 1597
    },
    {
      name: 'The Stronger Human Movement',
      image: 'assets/skool/stronger-human.png',
      imageAlt: 'Banner reading "Move like an athlete in 30 days with Rope Flow" beside a man training with ropes',
      members: 27900,
      monthlyPrice: 7
    },
    {
      name: 'The Lady Change',
      image: 'assets/skool/lady-change.png',
      imageAlt: 'The Lady Change logo on pink beside a smiling woman in workout clothes',
      members: 2000,
      monthlyPrice: 37
    },
    {
      name: 'Health IS Looks',
      image: 'assets/skool/health-is-looks.png',
      imageAlt: 'Health IS Looks banner with before-and-after face photos and the line "Improve your Looks by fixing your Health"',
      members: 8400,
      monthlyPrice: 39
    }
  ]
};
