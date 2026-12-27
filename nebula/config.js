// Settings for zhoulab.io/nebula that are decisions, not code.
window.NEBULA_CONFIG = {
  // Bump after rebuilding clips so phones fetch the new videos.
  version: '2',

  // Review only: show the "Follow the lab" button and the contact line before
  // their addresses exist, so the layout can be judged. They go nowhere when
  // tapped. Before the poster session, fill in followUrl and contactEmail below
  // or set this to false.
  previewPlaceholders: true,

  // Two optional buttons, shown at the top of the page and again under
  // "Talk to us". Each appears only when its address is filled in (https://...).

  // Follow: the lab's social account (X, Bluesky, ...).
  followUrl: '',
  followLabel: 'Follow the lab',

  // Contact: an address visitors can write to, shown under "Talk to us".
  // This page is public, so use one you want published.
  contactEmail: '',

  // The address "Send this to myself" passes on. Leave empty to use wherever the
  // page is being viewed; set it to https://zhoulab.io/nebula once that is live.
  shareUrl: '',

  // Sign up: for people who want to hear more (a Google Form, a mailing list,
  // a GitHub Discussions page).
  signupUrl: '',
  signupLabel: 'Stay in touch',
};
