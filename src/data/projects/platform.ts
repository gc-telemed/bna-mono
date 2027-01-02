import type { Project } from './types';

// needs_review: Nepali version of everything here, reviewed by a native speaker.
export const platform: Project = {
  slug: '/projects/platform',
  paper: '/projects/whitepapers/platform',
  intro: {
    title: 'The part that carries things',
    accent: 'between your devices',
    body: [
      'Most apps send everything to a company’s computers, and your phone asks for it back. Ours send it straight from one person’s device to another’s, like handing over a letter.',
      'Sometimes the other phone is hard to reach, or switched off. Then helpers step in: a prelay passes the sealed letter along, and a mailbox holds it until the phone wakes up. Neither has the key to open it.',
    ],
    is: [
      'Connects two devices directly whenever it can.',
      'Passes sealed messages through a prelay when it cannot.',
      'Holds them in a mailbox when the other device is off.',
      'Lets you end a share, and ask for what was sent to be removed.',
      'Is made of open-source libraries that anyone can build on.',
    ],
    isNot: [
      'It does not keep a readable copy of your record.',
      'It is not invisible: a helper can see that two devices talk, and when.',
      'It cannot reach into a device and erase a photo somebody took of the screen.',
      'It is not an app you install. Developers build it into apps.',
    ],
  },
  stands:
    'The parts described here are published as open-source libraries that anyone can use today. In our health apps they stay switched off until we have tested pairing with people, and our public prelay and mailbox are not running yet.',
  tourNote:
    'These drawings show the route a message takes. They are not live connections, and nothing you tap is sent anywhere.',
  scenarios: [
    {
      id: 'finding-a-way',
      title: 'A message finds its way',
      who: 'Two phones',
      status: { open: false, line: 'Works in the libraries. Not switched on in our health apps.' },
      before: 'Two phones on two home networks, and no company in the middle.',
      happens: [
        'The phones try each other directly.',
        'If a network blocks that, a prelay passes the message on.',
        'If the other phone is off, a mailbox holds it.',
        'It is opened only on the other phone.',
      ],
      after: 'The message arrives, and only the two phones could read it.',
      steps: [
        {
          device: 'network',
          who: 'The network',
          title: 'Straight across',
          body: 'Sita’s phone knows Anu’s phone by its key, and not by an account name. Each proves who it is, and the message goes directly.',
          ask: 'Tap “Block the direct way”.',
          blocks: [
            {
              kind: 'net',
              path: 'direct',
              from: 'Sita',
              to: 'Anu',
              label: 'The message goes directly from Sita’s phone to Anu’s phone',
            },
            {
              kind: 'rows',
              rows: [
                ['Route', 'Direct'],
                ['Who can read it', 'Sita and Anu'],
              ],
            },
            { kind: 'button', text: 'Block the direct way', plain: true, hot: true },
          ],
        },
        {
          device: 'network',
          who: 'The network',
          title: 'Through a prelay',
          body: 'Some networks do not let two phones meet. Both can still reach a prelay, which passes the sealed message on. It sees that something went by, and how big it was. It cannot read it.',
          ask: 'Tap “Switch off Anu’s phone”.',
          blocks: [
            {
              kind: 'net',
              path: 'prelay',
              from: 'Sita',
              to: 'Anu',
              label: 'The message goes from Sita’s phone through a prelay to Anu’s phone',
            },
            {
              kind: 'rows',
              rows: [
                ['Route', 'Prelay'],
                ['Who can read it', 'Sita and Anu'],
              ],
            },
            { kind: 'button', text: 'Switch off Anu’s phone', plain: true, hot: true },
          ],
        },
        {
          device: 'network',
          who: 'The network',
          title: 'Waiting in a mailbox',
          body: 'Anu’s phone is off, so Sita’s phone seals the message for Anu’s key and leaves it in a mailbox. Mail nobody collects is removed after about 30 days.',
          ask: 'Tap “Switch Anu’s phone on”.',
          blocks: [
            {
              kind: 'net',
              path: 'mailbox',
              from: 'Sita',
              to: 'Anu',
              toOff: true,
              label: 'The sealed message waits in a mailbox because Anu’s phone is switched off',
            },
            {
              kind: 'rows',
              rows: [
                ['Route', 'Mailbox, waiting'],
                ['Who can read it', 'Sita and Anu'],
              ],
            },
            { kind: 'button', text: 'Switch Anu’s phone on', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Anu’s phone',
          title: 'Opened at the other end',
          body: 'Anu’s phone collects the message, checks that Sita signed it, and opens it. However it travelled, it is the same message.',
          blocks: [
            { kind: 'heading', text: 'From Sita' },
            {
              kind: 'card',
              title: 'This morning: in range',
              lines: ['Signature checked'],
              tint: true,
            },
          ],
        },
      ],
    },
    {
      id: 'meeting-safely',
      title: 'Two people meet safely',
      who: 'Ram and his son',
      status: {
        open: false,
        line: 'Works in the libraries. We test it with people before it opens.',
      },
      before: 'With no accounts, how do you know it is really him?',
      happens: [
        'Ram shows an invitation.',
        'His son’s phone answers it.',
        'Both phones show the same pictures and number.',
        'They read them out, and agree.',
      ],
      after: 'From then on the two phones recognise each other by key.',
      steps: [
        {
          device: 'phone',
          who: 'Ram’s phone',
          title: 'Invite',
          body: 'The invitation can go through any chat app. It holds Ram’s public key and a promise about a number that is shown later.',
          ask: 'Tap “Send the invitation”.',
          blocks: [
            { kind: 'heading', text: 'Invite someone' },
            { kind: 'field', label: 'For', value: 'My son' },
            { kind: 'button', text: 'Send the invitation', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'His son’s phone',
          title: 'Answer',
          body: 'His son’s phone answers with its own key. Neither phone trusts the other yet.',
          ask: 'Tap “Accept”.',
          blocks: [
            { kind: 'heading', text: 'Ram invites you' },
            { kind: 'text', text: 'You will both check a code before anything is shared.' },
            { kind: 'button', text: 'Accept', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Both phones',
          title: 'Read the code aloud',
          body: 'Both phones work out the same four pictures and six digits. If somebody had slipped in between, the two codes would be different.',
          ask: 'Tap “It is the same”.',
          blocks: [
            { kind: 'heading', text: 'Is it the same on both?' },
            { kind: 'meter', value: '🌙 🐟 🔑 🌳', unit: 'Moon, fish, key, tree' },
            { kind: 'meter', value: '305 918', unit: 'Read this to each other' },
            { kind: 'button', text: 'It is the same', hot: true },
          ],
        },
        {
          device: 'network',
          who: 'The network',
          title: 'Connected',
          body: 'The phones now know each other’s keys. Nothing is shared until Ram chooses what.',
          blocks: [
            {
              kind: 'net',
              path: 'direct',
              from: 'Ram',
              to: 'His son',
              label: 'Ram’s phone and his son’s phone are connected directly',
            },
            {
              kind: 'rows',
              rows: [
                ['Paired', 'Yes'],
                ['Shared so far', 'Nothing'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'ending-a-share',
      title: 'Ending a share',
      who: 'Mina and a former carer',
      status: { open: false, line: 'Works in the libraries. Opens together with sharing.' },
      before: 'Mina’s carer has moved on, and still has a year of her readings.',
      happens: [
        'Mina ends the share.',
        'Nothing new is sent from that moment.',
        'The carer’s app removes what it received.',
        'It sends back a signed receipt.',
      ],
      after: 'Mina knows what was removed, and what software cannot reach.',
      steps: [
        {
          device: 'phone',
          who: 'Mina’s phone',
          title: 'Choose how to end it',
          body: 'Mina can just stop sending, or also ask for what was sent to be removed.',
          ask: 'Tap “Stop and ask to remove”.',
          blocks: [
            { kind: 'heading', text: 'Shared with Puja' },
            { kind: 'button', text: 'Stop sending', plain: true },
            { kind: 'button', text: 'Stop and ask to remove', hot: true },
          ],
        },
        {
          device: 'network',
          who: 'The network',
          title: 'The last message',
          body: 'Mina’s phone sends one more signed message, which says that the share has ended. Nothing else goes to Puja after it.',
          ask: 'Tap “See the answer”.',
          blocks: [
            {
              kind: 'net',
              path: 'direct',
              from: 'Mina',
              to: 'Puja',
              label: 'The message that ends the share goes from Mina’s phone to Puja’s phone',
            },
            {
              kind: 'rows',
              rows: [
                ['Sent', 'The share has ended'],
                ['New readings', 'Not sent'],
              ],
            },
            { kind: 'button', text: 'See the answer', plain: true, hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Mina’s phone',
          title: 'A signed receipt',
          body: 'Puja’s app answers with what it removed and what is left. The receipt is a signed statement. It is not proof that no copy exists, and the app says so.',
          ask: 'Tap “What can’t be reached?”.',
          blocks: [
            { kind: 'heading', text: 'Receipt from Puja’s phone' },
            {
              kind: 'rows',
              rows: [
                ['Removed', '412 entries'],
                ['Left', 'None in the app'],
              ],
            },
            { kind: 'button', text: 'What can’t be reached?', plain: true, hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Mina’s phone',
          title: 'Told plainly',
          body: 'Software can remove what software keeps. It cannot unsee a screen.',
          blocks: [
            { kind: 'heading', text: 'What can’t be reached' },
            {
              kind: 'card',
              lines: ['A file Puja exported', 'A photo of the screen', 'Anything written down'],
            },
          ],
        },
      ],
    },
  ],
};
