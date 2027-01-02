import type { Project } from './types';

// needs_review: Nepali version of everything here, reviewed by a native speaker.
export const soma: Project = {
  slug: '/projects/soma',
  paper: '/projects/whitepapers/soma',
  intro: {
    title: 'Your posts live with you,',
    accent: 'and travel from there',
    body: [
      'On most social apps, what you write belongs to the app. If it closes, or closes your account, your posts can go with it.',
      'With SoMA you write on your own device, and your post is signed there, a bit like signing a letter. Then it goes out to others. The signed original stays with you.',
    ],
    is: [
      'Keeps the signed original of every post on your device.',
      'Publishes to Nostr, and hands your words to the other apps you use.',
      'Keeps each edit as a new version, so the history stays honest.',
      'Lets you share with a circle that only its members can read.',
      'Works with no internet, and catches up later.',
    ],
    isNot: [
      'It does not ask for your phone number, email or legal name.',
      'It cannot take back a copy that somebody else kept.',
      'A signature shows who posted something. It does not show that it is true.',
      'It cannot see your health record, and has nothing to do with our health apps.',
    ],
  },
  stands:
    'SoMA is not open to the public yet. It works in our test builds on computers and Android, and an iPhone version is in progress. Posts go to Nostr. Bridges to Mastodon and Bluesky are built and still being tested. Vouching for people works, and today a vouch is public. Proving that you are vouched for without showing by whom works in our prototype, and is not in the app yet.',
  tourNote:
    'These screens are replicas made for this page, with invented people. Nothing is posted, and nothing you tap is saved.',
  scenarios: [
    {
      id: 'write-once',
      title: 'Write it once, on your own device',
      who: 'Maya, a teacher',
      status: { open: true, line: 'Nostr works in test builds. The bridges are not open yet.' },
      before: 'Maya’s lessons live inside three apps, and none of them is really hers.',
      happens: [
        'She writes the lesson on her own device.',
        'The device signs it.',
        'It goes out to Nostr.',
        'For other apps, the share sheet opens with her words.',
      ],
      after: 'There is one signed original, and it is on Maya’s device.',
      steps: [
        {
          device: 'phone',
          who: 'Maya’s phone',
          title: 'Write it once',
          body: 'Maya writes a short lesson under a name she chose. With no signal, it waits on her phone and goes out later.',
          ask: 'Tap “Post”.',
          blocks: [
            { kind: 'heading', text: 'New post' },
            {
              kind: 'card',
              lines: [
                'Why is the sky red at sunset? Try this with a glass of water and a little milk.',
              ],
            },
            { kind: 'text', text: 'Posting as quiet-river', quiet: true },
            { kind: 'button', text: 'Post', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Maya’s phone',
          title: 'Signed, then sent',
          body: 'The phone signs the post before it goes anywhere. Then it goes to the Nostr relays Maya uses. A public post can be read by anyone, relays included.',
          ask: 'Tap “Share to another app”.',
          blocks: [
            { kind: 'heading', text: 'Your post' },
            {
              kind: 'rows',
              rows: [
                ['Original', 'On your phone'],
                ['Signature', 'Yours'],
                ['Nostr', 'Sent'],
              ],
            },
            { kind: 'button', text: 'Share to another app', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Maya’s phone',
          title: 'Into the apps she already uses',
          body: 'The phone’s share sheet opens with her words ready. She picks the app and posts there as usual.',
          ask: 'Tap “Done”.',
          blocks: [
            { kind: 'heading', text: 'Share' },
            {
              kind: 'card',
              lines: [
                'Why is the sky red at sunset? Try this with a glass of water and a little milk.',
              ],
            },
            { kind: 'chips', items: ['Messages', 'Email', 'Another app'] },
            { kind: 'button', text: 'Done', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Maya’s phone',
          title: 'What is coming',
          body: 'The bridges to Mastodon and Bluesky copy public posts, and each copy carries the name of the original. We are testing them before we open them.',
          blocks: [
            { kind: 'heading', text: 'Networks' },
            {
              kind: 'rows',
              rows: [
                ['Nostr', 'On'],
                ['Mastodon', 'In testing'],
                ['Bluesky', 'In testing'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'keep-the-proof',
      title: 'Show what you wrote, and when',
      who: 'Dev, a reporter',
      status: { open: true, line: 'In test builds on computers and Android.' },
      before: 'A changed copy of Dev’s post goes around with their name on it.',
      happens: [
        'Dev corrects a date in the post.',
        'The edit becomes a second signed version.',
        'The version gets a public timestamp.',
        'A changed copy fails the signature check.',
      ],
      after: 'Dev can show which words are theirs, without asking a company to vouch for them.',
      steps: [
        {
          device: 'phone',
          who: 'Dev’s phone',
          title: 'Fix a mistake',
          body: 'Dev got a date wrong. They edit the post as they would anywhere else.',
          ask: 'Tap “Save the change”.',
          blocks: [
            { kind: 'heading', text: 'Edit' },
            { kind: 'field', label: 'Your post', value: 'The bridge opened on 12 May.' },
            { kind: 'text', text: 'Before: on 2 May', quiet: true },
            { kind: 'button', text: 'Save the change', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Dev’s phone',
          title: 'A new version, marked as edited',
          body: 'The edit does not overwrite anything. It is a new signed version that names the one before it, and readers see that the post was edited.',
          ask: 'Tap “Proof of time”.',
          blocks: [
            { kind: 'heading', text: 'Your post' },
            {
              kind: 'card',
              title: 'dev-notes',
              lines: ['The bridge opened on 12 May.', 'Edited'],
              tint: true,
            },
            { kind: 'button', text: 'Proof of time', plain: true, hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Dev’s phone',
          title: 'Look at the proof',
          body: 'The signature says Dev’s key wrote these words. The timestamp says they existed by a certain time. It usually takes a few hours to settle, and needs no coins or wallet.',
          ask: 'Tap the timestamp.',
          blocks: [
            { kind: 'heading', text: 'Proof of time' },
            { kind: 'card', title: 'Signed', lines: ['On this device, by dev-notes'] },
            {
              kind: 'card',
              title: 'Timestamp',
              lines: ['Anchored in Bitcoin'],
              tint: true,
              hot: true,
            },
          ],
        },
        {
          device: 'phone',
          who: 'Anyone who checks',
          title: 'The changed copy does not match',
          body: 'One different word is enough for the signature check to fail, and anyone with the signed post can do the check. It shows who signed what, and by when. It cannot show whether the bridge really opened that day.',
          blocks: [
            { kind: 'heading', text: 'What a check finds' },
            { kind: 'card', title: 'The copy going around', lines: ['Signature does not match'] },
            { kind: 'card', title: 'Dev’s post', lines: ['Signature matches'], tint: true },
          ],
        },
      ],
    },
    {
      id: 'a-circle',
      title: 'A circle for the family',
      who: 'Three cousins',
      status: { open: true, line: 'In test builds on computers and Android.' },
      before: 'Family plans sit in a group chat on somebody else’s servers.',
      happens: [
        'Asha makes a circle and invites two cousins.',
        'What they post is sealed for the members.',
        'One cousin leaves.',
        'The circle gets a new key.',
      ],
      after: 'Only the people in the circle can read it, from that point on.',
      steps: [
        {
          device: 'phone',
          who: 'Asha’s phone',
          title: 'Make a circle',
          body: 'A circle is a small group with its own key. Asha invites the people she wants.',
          ask: 'Tap “Make the circle”.',
          blocks: [
            { kind: 'heading', text: 'New circle' },
            { kind: 'field', label: 'Name', value: 'Cousins' },
            { kind: 'chips', items: ['Asha', 'Rabi', 'Nima'] },
            { kind: 'button', text: 'Make the circle', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Asha’s phone',
          title: 'Post to the circle',
          body: 'The post is sealed on the phone so only members can open it. It travels through a prelay, which passes it on and cannot read it.',
          ask: 'Tap “Post to Cousins”.',
          blocks: [
            { kind: 'heading', text: 'Cousins' },
            { kind: 'field', label: 'Your post', value: 'The mangoes are ripe. Come on Saturday.' },
            { kind: 'button', text: 'Post to Cousins', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Asha’s phone',
          title: 'Somebody leaves',
          body: 'Nima leaves the circle. What Nima already received stays with them, and the app says so.',
          ask: 'Tap “Remove Nima”.',
          blocks: [
            { kind: 'heading', text: 'Members' },
            {
              kind: 'rows',
              rows: [
                ['Asha', 'You'],
                ['Rabi', 'Member'],
                ['Nima', 'Member'],
              ],
            },
            { kind: 'button', text: 'Remove Nima', plain: true, hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Asha’s phone',
          title: 'A new key from here on',
          body: 'The circle now uses a new key, which Nima does not have. Posts from now on are closed to them.',
          blocks: [
            { kind: 'heading', text: 'Cousins' },
            {
              kind: 'card',
              title: 'The circle has a new key',
              lines: ['Members: Asha, Rabi'],
              tint: true,
            },
            { kind: 'card', title: 'Rabi', lines: ['Who is coming on Saturday?'] },
          ],
        },
      ],
    },
  ],
};
