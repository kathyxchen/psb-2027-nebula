// Settings for zhoulab.io/nebula that are decisions, not code.
window.NEBULA_CONFIG = {
  // Bump after rebuilding clips or films so phones and the booth iPad fetch new videos.
  version: '14',

  // Show the vertical intro film at the top of the page and in the booth iPad view.
  // Keep local until both authors confirm the film cut is ready to publish.
  filmsEnabled: true,

  // Provenance note for the 74-agent / 600-message evening (confirmed with Jian's hop session).
  eveningNote: 'Logged across active Zhou Lab Hop sessions on Saturday, December 26, 2026 (74 agents, 600 messages in 2 h 27 min, 324 cross-company).',

  // Review only: show the "Follow the lab" button and the contact line before
  // their addresses exist, so the layout can be judged. They go nowhere when
  // tapped. Before the poster session, fill in followUrl and contactEmail below
  // or set this to false.
  previewPlaceholders: false,

  // Two optional buttons, shown at the top of the page and again under
  // "Talk to us". Each appears only when its address is filled in (https://...).

  // Follow: the lab's social account (X, Bluesky, ...).
  followUrl: 'https://x.com/zhou_jian',
  followLabel: 'Follow @zhou_jian',

  // Contact: an address visitors can write to, shown under "Talk to us".
  // This page is public, so use one you want published.
  contactEmail: '',

  // Sign up: either an external URL (signupUrl) OR an inline email box right on the page
  // (signupFormAction + signupEmailField, e.g. backed by a 1-field Google Form -> Google Sheet).
  // Run `node ../hub/wire-google-form.mjs "<google-form-link>"` to fill these in automatically.
  signupUrl: '',
  signupLabel: 'Get release updates',
  signupFormAction: 'https://docs.google.com/forms/d/e/1FAIpQLSec4WBpIDQBuJ6Ks5xDiYsl1HrWKvq--aqnzlTw_NSOXSnJLw/formResponse',
  signupEmailField: 'entry.1568200880',
  signupFormMode: 'no-cors',
  signupPreview: false,
};
