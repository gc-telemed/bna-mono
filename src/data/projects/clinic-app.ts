import type { Project } from './types';

// needs_review: Nepali version of everything here, reviewed by a native speaker.
export const clinicApp: Project = {
  slug: '/projects/clinic-app',
  paper: '/projects/whitepapers/clinic-app',
  intro: {
    title: 'The clinic’s desk,',
    accent: 'joined to the patient’s phone',
    body: [
      'A doctor has a few minutes with each patient, and often only what the patient remembers to go on.',
      'CoSys Care is a program for the computers at the clinic. Patients who choose to share bring their last month of readings with them, and the doctor sees it on one page before they sit down. What the doctor decides is signed and goes back to the patient’s phone, and prints on paper too.',
    ],
    is: [
      'Shows a patient’s month on one page, with their own question first.',
      'Lists who may need a look this week, by counts anyone can check.',
      'Sends signed plans, lab results and replies to the patient’s phone.',
      'Gives each person at the desk their own PIN.',
      'Runs on the clinic’s own computers, and keeps records for patients with no smartphone too.',
    ],
    isNot: [
      'It does not work out, suggest or check a dose.',
      'It does not rank patients or give a risk score.',
      'It is not an emergency service, and alerts are not instant.',
      'It does not show a patient who has not chosen to share.',
    ],
  },
  stands:
    'CoSys Care is not released yet. The desk itself works in our test builds: roles, lab results, signed plans, prescriptions and printing. Pairing with patients’ phones is built, and opens after a supervised trial in a clinic. The stories below show how the two will work together.',
  tourNote:
    'These screens are replicas made for this page, and everyone on them is invented. Pictures of the real screens are further down.',
  scenarios: [
    {
      id: 'ready-for-the-visit',
      title: 'Ready before the patient sits down',
      who: 'Dr Gita and Ram',
      status: { open: false, line: 'Needs Ram’s phone to be paired with the clinic.' },
      before: 'Ram has five minutes, and forgets the thing he meant to ask.',
      happens: [
        'Ram paired his phone at the front desk last time.',
        'His front sheet opens with his own question.',
        'A month of readings is under it.',
        'The nurse’s blood pressure is there too.',
      ],
      after: 'The visit starts with what matters to Ram.',
      steps: [
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'Each person signs in',
          body: 'Everyone at the desk picks their name and types their own PIN. Only a clinician can sign a clinical record, and the clinic can see later who opened what.',
          ask: 'Tap “Dr Gita”.',
          blocks: [
            { kind: 'heading', text: 'Who is at the desk?' },
            { kind: 'card', title: 'Sarita', lines: ['Nurse'] },
            { kind: 'card', title: 'Bikash', lines: ['Front desk'] },
            { kind: 'card', title: 'Dr Gita', lines: ['Clinician, can sign'], hot: true },
          ],
        },
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'The queue',
          body: 'Ram is next. The front desk checked him in when he arrived.',
          ask: 'Tap Ram’s name.',
          blocks: [
            { kind: 'heading', text: 'Waiting' },
            {
              kind: 'card',
              title: 'Ram Bahadur Thapa',
              lines: ['Here since 10:05, sharing'],
              tint: true,
              hot: true,
            },
            { kind: 'card', title: 'Sita Kumari Shrestha', lines: ['Here since 10:20, sharing'] },
          ],
        },
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'His question comes first',
          body: 'The front sheet starts with what Ram wrote on his phone. Below it are his readings against his own plan, and each range says where it came from.',
          ask: 'Tap Ram’s question.',
          blocks: [
            { kind: 'heading', text: 'Ram Bahadur Thapa' },
            {
              kind: 'card',
              title: 'Ram asks',
              lines: ['My feet tingle at night. Ask about it.'],
              tint: true,
              hot: true,
            },
            {
              kind: 'chart',
              points: [148, 162, 139, 171, 118, 155, 66, 144, 158, 127, 149, 166, 121, 137, 152],
              low: 80,
              high: 130,
              label: 'Fasting, target 80 to 130 mg/dL, from his plan',
            },
          ],
        },
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'The rest of the month, on one page',
          body: 'Dr Gita has the figures at hand and asks about his feet. What they mean is the doctor’s call. The desk counts, and it does not interpret.',
          blocks: [
            { kind: 'heading', text: 'Ram’s last month' },
            {
              kind: 'rows',
              rows: [
                ['Under 70 mg/dL', '1'],
                ['Blood pressure, today', '133/86'],
                ['Weight, today', '64.2 kg'],
                ['HbA1c', '7.6 %'],
              ],
            },
            { kind: 'button', text: 'Print the front sheet', plain: true },
          ],
        },
      ],
    },
    {
      id: 'signed-plan',
      title: 'A new plan that reaches home',
      who: 'Dr Gita and Sita',
      status: {
        open: false,
        line: 'Signing and printing work at the desk today. Sending to the phone is not open yet.',
      },
      before: 'The patient’s copy is handwritten, and can go missing on the way.',
      happens: [
        'Dr Gita writes the plan as she would on paper.',
        'She reads what she is about to sign.',
        'Her PIN signs it.',
        'It prints, and it reaches Sita’s phone.',
      ],
      after: 'Sita, her family and the pharmacy all read the same plan.',
      steps: [
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'Write the plan',
          body: 'Medicines go in as text, just as the doctor writes them. Nothing here works out or checks a dose.',
          ask: 'Tap “Review what I am signing”.',
          blocks: [
            { kind: 'heading', text: 'Change the plan for Sita' },
            { kind: 'text', text: 'The paper prescription is the prescription.', quiet: true },
            { kind: 'field', label: 'Before breakfast', value: '80 to 130 mg/dL' },
            { kind: 'field', label: 'Medicine', value: 'Metformin 500 mg, 08:00 and 20:00' },
            { kind: 'button', text: 'Review what I am signing', hot: true },
          ],
        },
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'Read it, then sign',
          body: 'The summary comes before the PIN. Signing puts the doctor’s name and registration number on the plan.',
          ask: 'Tap “Sign”.',
          blocks: [
            { kind: 'heading', text: 'You are signing' },
            {
              kind: 'rows',
              rows: [
                ['For', 'Sita Kumari Shrestha'],
                ['Medicine', 'Metformin 500 mg'],
                ['Times', '08:00, 20:00'],
                ['Starts', 'Today'],
              ],
            },
            { kind: 'field', label: 'Your PIN', value: '••••••' },
            { kind: 'button', text: 'Sign', hot: true },
          ],
        },
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'On paper and on the phone',
          body: 'The signed plan prints for the pharmacy. It goes to Sita’s phone straight away if she is in the building, or later through a sealed mailbox.',
          ask: 'Tap “See Sita’s phone”.',
          blocks: [
            { kind: 'heading', text: 'Signed' },
            {
              kind: 'card',
              title: 'Plan for Sita',
              lines: ['Signed by Dr Gita', 'Sent to the phone'],
              tint: true,
            },
            { kind: 'button', text: 'Print', plain: true },
            { kind: 'button', text: 'See Sita’s phone', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Sita’s phone',
          title: 'On the way home',
          body: 'The phone shows the plan in the doctor’s name, unchanged. If Dr Gita signs a new one later, this one stays readable as an earlier version.',
          blocks: [
            { kind: 'heading', text: 'Doctor’s plan' },
            { kind: 'text', text: 'Signed by Dr Gita, today', quiet: true },
            { kind: 'card', title: 'Metformin 500 mg', lines: ['08:00 and 20:00'], tint: true },
            {
              kind: 'rows',
              rows: [
                ['Before breakfast', '80 to 130'],
                ['After a meal', '80 to 180'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'needs-a-look',
      title: 'Who needs a look this week',
      who: 'Sarita, the nurse',
      status: { open: false, line: 'Needs patients’ phones to be paired with the clinic.' },
      before: 'Nobody knows how patients are doing until they come back.',
      happens: [
        'Needs attention counts readings past published lines.',
        'Kamala had three readings under 70 this week.',
        'The clinic writes to her.',
        'She replies from her phone.',
      ],
      after: 'The clinic gets in touch before the next appointment.',
      steps: [
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'A list built from counts',
          body: 'The list counts readings past lines that are published, each with its source, and the clinic can change them. There is no score, and no patient is ranked.',
          ask: 'Tap Kamala’s row.',
          blocks: [
            { kind: 'heading', text: 'Needs attention, last 7 days' },
            {
              kind: 'card',
              title: 'Kamala Poudel',
              lines: ['3 readings under 70, 1 under 54'],
              tint: true,
              hot: true,
            },
            { kind: 'card', title: 'Hari Gurung', lines: ['1 message not read'] },
            { kind: 'card', title: 'Mina Rai', lines: ['Not shared for 6 days'] },
          ],
        },
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'Write to the patient',
          body: 'Dr Gita reads the record and writes to Kamala. Each message carries the name of the person who wrote it.',
          ask: 'Tap “Send”.',
          blocks: [
            { kind: 'heading', text: 'Message to Kamala' },
            {
              kind: 'card',
              title: 'Dr Gita',
              lines: ['Please come in on Sunday morning, and bring your meter.'],
            },
            { kind: 'button', text: 'Send', hot: true },
          ],
        },
        {
          device: 'phone',
          who: 'Kamala’s phone',
          title: 'Kamala answers',
          body: 'The message is on Kamala’s phone when it next connects. This is for planning a visit. In an emergency she calls for help.',
          ask: 'Tap “I will come on Sunday”.',
          blocks: [
            { kind: 'heading', text: 'Your clinic' },
            {
              kind: 'card',
              title: 'Dr Gita',
              lines: ['Please come in on Sunday morning, and bring your meter.'],
            },
            { kind: 'button', text: 'I will come on Sunday', hot: true },
          ],
        },
        {
          device: 'desk',
          who: 'The clinic’s desk',
          title: 'Closed by a person',
          body: 'The reply comes back to the same list. A person marks it as reviewed, and the record shows who did.',
          blocks: [
            { kind: 'heading', text: 'Kamala Poudel' },
            { kind: 'card', title: 'Kamala', lines: ['I will come on Sunday'], tint: true },
            { kind: 'button', text: 'Mark as reviewed' },
          ],
        },
      ],
    },
  ],
};
