/*
 * Site-wide settings. Every external/placeholder URL and the Industry
 * potential card data live here and nowhere else.
 */
window.CAPTIENCE_CONFIG = {
  /* Applied by main.js to any element with a matching data-link attribute,
     e.g. <a data-link="linkedin">. */
  links: {
    linkedin: 'https://www.linkedin.com/', // TODO: replace with the Captience LinkedIn page
    x: 'https://x.com/',                   // TODO: replace with the Captience X profile
    privacy: '/privacy.html'               // TODO: page doesn't exist yet
  },

  /* Contact section services. Anything still starting with "REPLACE_WITH_"
     counts as not configured: that card then shows a "not configured yet"
     note instead of loading the widget.

     NEVER put a secret key here. This file is public. The Turnstile SECRET key
     belongs only in the Formspree dashboard (form settings → CAPTCHA →
     Cloudflare Turnstile), where Formspree uses it to verify each submission. */
  contact: {
    // TODO: your Calendly event link, e.g. 'https://calendly.com/your-name/30min'
    calendlyUrl: 'REPLACE_WITH_CALENDLY_URL',

    // TODO: your Formspree form endpoint, e.g. 'https://formspree.io/f/abcdwxyz'
    formspreeEndpoint: 'REPLACE_WITH_FORMSPREE_ENDPOINT',

    // TODO: your Cloudflare Turnstile SITE key (public, safe to publish).
    // Add your domain (and 'localhost' for local testing) to the widget's
    // hostnames in Cloudflare. Cloudflare's always-pass test site key
    // '1x00000000000000000000AA' works anywhere for trying the form out.
    turnstileSiteKey: 'REPLACE_WITH_TURNSTILE_SITE_KEY'
  },

  /* Industry potential cards, in display order.
     - members: the member count exactly as Skool shows it, written as a plain
       number (Skool's "27.9k" is 27900). It's displayed the way Skool shows it
       (989, 27.9k, 2k, 8.4k).
     - monthlyPrice: listed price in US dollars per month.
     Theoretical monthly revenue is calculated in main.js as
     members × monthlyPrice, so never type it in here. */
  communities: [
    {
      name: 'Blue-Collar Biz Accelerator',
      image: 'assets/skool/blue-collar.png',
      members: 989,
      monthlyPrice: 1597
    },
    {
      name: 'The Stronger Human Movement',
      image: 'assets/skool/stronger-human.png',
      members: 27900,
      monthlyPrice: 7
    },
    {
      name: 'The Lady Change',
      image: 'assets/skool/lady-change.png',
      members: 2000,
      monthlyPrice: 37
    },
    {
      name: 'Health IS Looks',
      image: 'assets/skool/health-is-looks.png',
      members: 8400,
      monthlyPrice: 39
    }
  ]
};
