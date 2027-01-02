import type { Project } from './types';

// needs_review: Nepali version of everything here, reviewed by a native speaker.
export const diabetesApp: Project = {
  slug: '/projects/diabetes-app',
  paper: '/projects/whitepapers/diabetes-app',
  intro: {
    title: 'A notebook for your sugar readings',
    accent: 'that stays on your phone',
    body: [
      'If you have diabetes, you check your sugar at home, take your medicines, and see a doctor every few months. Most of what happens in between is forgotten by the next visit.',
      'The Diabetes App keeps it for you. You take a photo of your meter and type the number, and the photo stays beside it. The app shows how your readings are going, keeps your doctor’s plan where you can see it, and makes a summary to take to your next visit.',
    ],
    is: [
      'Keeps your readings, with the photo of the meter beside the number.',
      'Suggests values from a lab report, for you to check one by one.',
      'Reminds you of the medicines your doctor gave you.',
      'Makes a PDF summary for your doctor.',
      'Works with no internet, in English and Nepali.',
    ],
    isNot: [
      'It does not work out or suggest an insulin dose.',
      'It does not give medical advice. Your doctor decides.',
      'It is not an emergency service, and alerts are not instant.',
      'It does not keep a copy of your record in a cloud.',
    ],
  },
  stands:
    'The app is not open to the public yet. Logging, the plan, reminders, summaries and backups work in our test builds on Android. Sharing with family and clinics is built, and stays switched off until we have tested pairing with people. Reading the number from the meter photo is still being measured, so for now you type it.',
  tourNote:
    'These screens are replicas made for this page, with an invented person and invented readings. Nothing you tap is saved.',
  scenarios: [
    {
      id: 'morning-reading',
      title: 'A reading before breakfast',
      who: 'Sita, 58, at home',
      status: { open: true, line: 'Works with no internet.' },
      before: 'Sita writes her sugar on loose paper, and some mornings she forgets.',
      happens: [
        'She photographs the meter.',
        'She types 112 and saves it, with no internet.',
        'The photo stays with the reading.',
        'It joins the rest of her month.',
      ],
      after: 'The month is already written down when she next sees her doctor.',
      steps: [
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'Start with a photo',
          body: 'Sita has just pricked her finger. She opens the app and takes a photo of the meter, so the number can be checked later.',
          ask: 'Tap “Photo of my meter”.',
          blocks: [
            { kind: 'heading', text: 'Good morning' },
            { kind: 'text', text: 'Airplane mode is on. Logging still works.', quiet: true },
            { kind: 'button', text: 'Photo of my meter', hot: true },
            { kind: 'button', text: 'Type a reading', plain: true },
            { kind: 'card', title: 'Today’s medicines', lines: ['Metformin 500 mg, 08:00'] },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'Type the number beside the photo',
          body: 'The photo stays on the phone and is kept with the entry. We are still measuring how well the phone can read a meter, so Sita types the number herself.',
          ask: 'Tap “Save 112”.',
          blocks: [
            { kind: 'heading', text: 'What does the meter say?' },
            { kind: 'meter', value: '112', unit: 'mg/dL' },
            { kind: 'field', label: 'When', value: 'Before breakfast, 07:10' },
            { kind: 'card', lines: ['Your photo is attached'] },
            { kind: 'button', text: 'Save 112', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'See the month',
          body: 'The reading joins the others. The shaded band is the target range from her doctor’s plan. The app shows where each reading falls and leaves what it means to her doctor.',
          ask: 'Tap “Make a summary”.',
          blocks: [
            { kind: 'heading', text: 'Last 14 days' },
            {
              kind: 'chart',
              points: [124, 131, 118, 142, 109, 126, 88, 117, 134, 121, 104, 138, 119, 112],
              low: 80,
              high: 130,
              label: 'Before breakfast, target 80 to 130 mg/dL',
            },
            {
              kind: 'rows',
              rows: [
                ['In range', '10 of 14'],
                ['Under 70', '0'],
                ['Range from', 'Your doctor'],
              ],
            },
            { kind: 'button', text: 'Make a summary', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'A summary for the doctor',
          body: 'The summary is a PDF Sita can show, print or send. A question she marked “ask my doctor” is on the first page, so it is not forgotten in a short visit.',
          blocks: [
            { kind: 'heading', text: 'Summary for your visit' },
            {
              kind: 'card',
              title: 'Ask my doctor',
              lines: ['Can I take my medicine after food?'],
              tint: true,
            },
            {
              kind: 'rows',
              rows: [
                ['Readings', '28'],
                ['Average before breakfast', '120 mg/dL'],
                ['HbA1c, from lab report', '7.1 %'],
              ],
            },
            { kind: 'button', text: 'Share as PDF' },
          ],
        },
      ],
    },
    {
      id: 'family-helps',
      title: 'A daughter helps from far away',
      who: 'Sita and her daughter Anu',
      status: { open: false, line: 'Opens once we have tested pairing with people.' },
      before: 'Anu works abroad and asks about the readings on every call.',
      happens: [
        'Sita adds Anu and picks what she sees.',
        'Sita picks “Range only”, so the numbers stay with her.',
        'Anu’s phone shows a word for each reading.',
        'Sita can stop sharing whenever she likes.',
      ],
      after: 'Anu knows how it is going, and Sita keeps what she wants to keep.',
      steps: [
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'Add one person',
          body: 'Sharing starts with Sita. She and Anu pair their phones and read a short code to each other, so each knows it is really the other.',
          ask: 'Tap “The codes match”.',
          blocks: [
            { kind: 'heading', text: 'Pair with Anu' },
            { kind: 'text', text: 'Read this to each other. Is it the same on both phones?' },
            { kind: 'meter', value: '48 20 71', unit: 'the same on both phones' },
            { kind: 'button', text: 'The codes match', hot: true },
            { kind: 'button', text: 'They are different', plain: true },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'Choose what Anu sees',
          body: 'There are three levels, and each person gets their own. With “Range only”, the number is taken out on Sita’s phone before anything is sent.',
          ask: 'Tap “Range only”.',
          blocks: [
            { kind: 'heading', text: 'What can Anu see?' },
            { kind: 'card', title: 'Numbers', lines: ['Your readings, as you logged them'] },
            {
              kind: 'card',
              title: 'Range only',
              lines: ['Below, in or above your range, with no number'],
              hot: true,
            },
            {
              kind: 'card',
              title: 'Alerts only',
              lines: ['Nothing, unless a reading crosses a line'],
            },
          ],
        },
        {
          device: 'phone',
          who: 'Anu’s phone',
          title: 'What Anu sees',
          body: 'Anu sees a word for each reading. Her phone never received the numbers, and she cannot change her mother’s record.',
          ask: 'Tap Sita’s card to go back to her phone.',
          blocks: [
            { kind: 'heading', text: 'People I help' },
            {
              kind: 'card',
              title: 'Sita',
              lines: ['This morning: in range', 'Shared with you: range only'],
              tint: true,
              hot: true,
            },
            {
              kind: 'rows',
              rows: [
                ['Yesterday evening', 'Above'],
                ['Yesterday morning', 'In range'],
                ['Sunday evening', 'In range'],
              ],
            },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'Stop at any time',
          body: 'Sita can change the level or end the share. She can also ask Anu’s app to remove what it received. The app says plainly that it cannot take back a screenshot or something written down.',
          blocks: [
            { kind: 'heading', text: 'Shared with Anu' },
            {
              kind: 'rows',
              rows: [
                ['Level', 'Range only'],
                ['Emergency contact', 'Yes'],
              ],
            },
            { kind: 'button', text: 'Change the level', plain: true },
            { kind: 'button', text: 'Stop sharing', plain: true },
          ],
        },
      ],
    },
    {
      id: 'doctors-plan',
      title: 'The doctor’s plan, out of the drawer',
      who: 'Sita, after a visit',
      status: {
        open: true,
        line: 'Sita copies the plan from paper. A plan signed at the clinic comes later.',
      },
      before: 'The paper with the medicine times gets lost in a drawer.',
      happens: [
        'Sita copies the plan from the paper once.',
        'The app shows that she typed it in.',
        'The phone reminds her at those times.',
        'One tap records that she took it.',
      ],
      after: 'The plan is where she can see it, and nothing in it was made up by an app.',
      steps: [
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'Copy the plan from the paper',
          body: 'Back from the clinic, Sita types in what the doctor wrote: the medicine, the times and the target range.',
          ask: 'Tap “Save to my plan”.',
          blocks: [
            { kind: 'heading', text: 'My plan' },
            { kind: 'field', label: 'Medicine', value: 'Metformin 500 mg' },
            { kind: 'field', label: 'Times', value: '08:00 and 20:00' },
            { kind: 'field', label: 'Before breakfast', value: '80 to 130 mg/dL' },
            { kind: 'button', text: 'Save to my plan', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'The plan, with its source',
          body: 'The card says where each line came from. The app does not change the plan or add to it, and it never suggests a dose.',
          ask: 'Tap the medicine.',
          blocks: [
            { kind: 'heading', text: 'My plan' },
            { kind: 'text', text: 'Copied by you from your doctor’s paper', quiet: true },
            {
              kind: 'card',
              title: 'Metformin 500 mg',
              lines: ['08:00 and 20:00'],
              tint: true,
              hot: true,
            },
            { kind: 'rows', rows: [['Before breakfast', '80 to 130']] },
            { kind: 'card', title: 'If I feel unwell', lines: ['What your doctor told you to do'] },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'A reminder at the right time',
          body: 'At eight the phone reminds her. If she does not answer, one more reminder comes 30 minutes later, and never more than one.',
          ask: 'Tap “Taken”.',
          blocks: [
            { kind: 'heading', text: '08:00' },
            { kind: 'card', title: 'Metformin 500 mg', lines: ['From your plan'] },
            { kind: 'button', text: 'Taken', hot: true },
            { kind: 'button', text: 'Snooze', plain: true },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'Done for the morning',
          body: 'Reminders are set on the phone itself, so they come with no internet too.',
          blocks: [
            { kind: 'heading', text: 'Today' },
            {
              kind: 'rows',
              rows: [
                ['Metformin, 08:00', 'Taken'],
                ['Metformin, 20:00', 'Tonight'],
                ['Before breakfast', '112 mg/dL'],
              ],
            },
          ],
        },
      ],
    },
  ],
};
