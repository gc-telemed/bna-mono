/** What a project's page says in plain words, its use cases, and the tour that plays them. */

/** One piece of a replica screen. `hot` marks the one the visitor taps to go on. */
export type Block = { hot?: boolean } & (
  | { kind: 'heading'; text: string }
  | { kind: 'text'; text: string; quiet?: boolean }
  | { kind: 'card'; title?: string; lines: string[]; tint?: boolean }
  | { kind: 'rows'; rows: [label: string, value: string][] }
  | { kind: 'field'; label: string; value: string }
  | { kind: 'chips'; items: string[]; on?: string }
  | { kind: 'button'; text: string; plain?: boolean }
  | { kind: 'chart'; points: number[]; low: number; high: number; label: string }
  | { kind: 'meter'; value: string; unit: string }
  | {
      kind: 'net';
      path: 'direct' | 'prelay' | 'mailbox' | 'none';
      from: string;
      to: string;
      toOff?: boolean;
      label: string;
    }
);

export interface Step {
  device: 'phone' | 'desk' | 'network';
  /** Whose screen it is. */
  who: string;
  title: string;
  body: string;
  /** What to do next, said beside the screen. The last step has none. */
  ask?: string;
  blocks: Block[];
}

export interface Scenario {
  id: string;
  title: string;
  who: string;
  /** Whether someone with the app can do this now, and a line that says so plainly. */
  status: { open: boolean; line: string };
  /** The situation, before. */
  before: string;
  /** What happens, in order, in plain words. */
  happens: string[];
  /** What it changes for them. */
  after: string;
  steps: Step[];
}

export interface Project {
  /** The project's page, as `slug` in PRODUCTS. */
  slug: string;
  paper: string;
  intro: { title: string; accent: string; body: string[]; is: string[]; isNot: string[] };
  /** Where the project stands today, said before anything else. */
  stands: string;
  /** Said under the tour: what the screens are. */
  tourNote: string;
  scenarios: Scenario[];
}
