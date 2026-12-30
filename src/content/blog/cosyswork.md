---
title: "Building local-first apps with your agent"
date: "2026-12-27T06:00:00.000Z"
cover: "../../assets/blog/cosyswork-cover.png"
---

Ask a coding agent for a peer review system and it will usually give you a submission portal: a server, a login page, and a database that belongs to whoever runs the server. Most of the code it learned from is built that way.

Reviewing a paper doesn't need one. A few people read the same manuscript, write down what they think, and sign it. I wanted to be able to ask for that directly: every reader keeps the paper and its reports on their own machine, and the reports travel from person to person.

At cosys.work we have been building enterprise, electoral, social and medical apps this way, and the libraries under them are public, on JSR, npm and crates.io. `cosyswork` is the toolkit that hands those libraries to your agent, along with the instructions it needs to use them well. In this post we use it to build the review app.

## The whole prompt

Here is the prompt for the whole app. Paste it into your coding agent in an empty folder, on a machine with Node 22.13 or later. It makes the agent tell you two things before it writes any code, so read those before you say go.

```text
Build a peer-to-peer peer review app for research papers. No server owns the
reviews: everyone keeps the paper and its reports on their own laptop, and the
laptops sync with each other.

Start with `npx cosyswork new paper-review` and work in that folder. Use the
cosyswork skill and the skills of the libraries it installs. The starter already
signs, stores and syncs rows, so do most of the work in src/app.ts, and tell me
why if you have to change src/cosy.

Before you write any code, tell me:
1. every kind of row the app will write, and which ones may travel;
2. what I have to run or provide myself.
Then wait for my answer.

Who can review
- A local reviewer is someone the author named as a reviewer of that paper. This
  is separate from the invite that pairs two devices.
- An organizational reviewer is vouched for by an organization, such as a
  society or a journal. The organization signs a row that names the reviewer's
  key. It counts only for readers who already trust that organization's key,
  and they get the key from the organization, never from the paper.
- An open reviewer is anyone else who reports on a paper its author has opened
  to all.
- Show which of the three each report comes from. If someone is more than one,
  show the organization first, then local. Work this out when reading and never
  store it, so it corrects itself when a late row arrives.
- Nobody reviews their own paper. Until the author opens the paper, hide a
  report from someone nobody vouches for.
- Never add reports up into a score.

Rules for the records
- Nothing is edited or deleted in place. A changed paper or report is a new row
  that supersedes the old one, and only the author of a row can supersede it.
- Authors sign their rows. Every device checks every row it receives, even when
  somebody else passes it on, and refuses one that does not verify.
- Drafts never leave the device they were written on.
- A paper row has the title and the SHA-256 of the manuscript. The file itself
  travels too, also to someone who got the row by mail, and a device shows it
  only if it matches.
- When an author replaces a paper, its reports and invites stay with it, and a
  report on an earlier version says so.
- A review is finished when an organization the reader trusts signs a decision
  that names the reports it read. A report that arrives later still shows, marked
  as one the decision did not take into account.

Connecting
- Two people pair with an invite, shown as text and as a QR code (run
  `npx cosyswork add qr`). Nothing syncs until both have confirmed the same
  number.
- A device passes on the rows it holds, so a reviewer can read a paper without
  ever connecting to its author.
- Use the starter's TCP connection, and its mailbox for a laptop that is off.

Prove it with tests
- A report sent in someone else's name is refused.
- Nobody can replace another reviewer's report.
- A membership signed by an organization the reader does not trust changes
  nothing.
- A draft is never sent.
- Two devices that got the same rows in a different order show the same review.
- A row still syncs after the laptop's clock has gone back a minute.

The starter's own tests show reports from anyone. Where my rules hide them, have
the test invite the reviewer or open the paper first, and change nothing else in
those tests.

Finish with a demo command that plays a whole review: Asha the author, Bina a
local reviewer, Chen for the Hill Society, Devi an open reviewer, and the
society itself, from the first invite to the signed decision. Run the tests and
the demo, show me the output, and list anything you left out.
```

The rest of this post explains what is in it: who can review, why the records work this way, and what each library does.

## What is in it

`cosyswork` is a small command-line tool. It has a starter app, a catalogue of the libraries, an installer, and a set of skills.

A skill is a short Markdown file that a coding agent reads when a task calls for it. Ours say when to use a library, show it working, and list the rules that keep an app correct. They follow the open [Agent Skills](https://agentskills.io) layout, so they are not tied to one agent. A TypeScript library carries its own skill, so your agent reads about the version you installed. The Rust crates' skills come with `cosyswork`.

There is also one skill for the whole set, called `cosyswork`. It helps the agent pick libraries, tells it what order to build in, and comes with a worked example.

## Start a project

You need Node 22.13 or later.

```sh
npx cosyswork new paper-review
cd paper-review
npm test
```

`new` copies a small app into the folder, installs it, and puts the skills where your agent looks: `.claude/skills` for Claude Code and `.agents/skills` for most others. The app is already a peer review. It has papers, reports and private drafts, and it runs as a separate process on each device. It keeps rows in SQLite, connects two devices over TCP, and leaves sealed mail for one that is off. The code is yours to change.

If you have a project already, run `npx cosyswork add peer` in it. That installs the library with the package manager you use and copies its skills. `npx cosyswork list` prints every library with a line on what it helps with.

The starter knows one kind of reviewer. The skill comes with a fuller example, which is where we are heading:

```sh
npx tsx .claude/skills/cosyswork/example/run.mts
```

That runs a whole review, with five devices simulated in one process:

```text
Asha and Bina compared 582091

Snowmelt and spring wells
  Devi (open): revise. My village well disagrees.
  Bina (local): accept. Units added, thank you.
  Chen (for Hill Society): accept. The method holds.
  accepted by Hill Society, having read 3 reports
```

The number is different on every run.

## Who gets to review

Asha wrote a paper on snowmelt and wells. Three kinds of reviewer can report on it.

- Bina is a local reviewer. She works down the corridor, and Asha invited her by name.
- Chen reviews for an organization. The Hill Society says so, and a reader who trusts the society can check that it did.
- Devi has never met any of them. Asha opened the paper to anyone, so Devi joined and wrote a report.

Every report shows which of the three it is. Until an author opens a paper, a report from someone nobody vouches for doesn't show at all. The app never adds reports up into a score. In an open review one person can join under ten names, so a tally would reward whoever bothered to.

## Ask for the app

The prompt at the top asks for everything at once. You can also start with less and add to it step by step, which is how I would do it for an app of your own. Say what people do with it, who may be believed about what, and what must never leave a device. The agent can work out the libraries from that.

> Extend this peer review app. It runs on the reviewers' own laptops. Authors invite local reviewers, organizations vouch for theirs, and an author can open a paper to anyone who joins. A report must be checkable even when someone else passes it on. Drafts stay on the device they were written on. Use the cosyswork skill, and tell me what I have to run myself before you start.

I would keep the last sentence in every first prompt. The skill lists what an app must bring, and it is better to hear that before the code exists.

The starter handles signing, storage and sync in `src/cosy`, so most of the agent's work is in `src/app.ts`.

Go one step at a time. The code below is from the example, which does by hand what the starter does for you, so you can see what is going on underneath.

### The rows

Ask for the list of rows before anything else: "List every kind of row the app writes, and say which ones may travel."

```ts
registerKinds('review', {
  'review:paper': { travels: true },
  'review:invite': { travels: true },
  'review:open': { travels: true },
  'review:member': { travels: true },
  'review:report': { travels: true },
  'review:decision': { travels: true },
  'review:draft': { travels: false },
});
```

A new version of the paper, or a changed report, is a new row that supersedes the old one. So there is no row for "edit". In the starter you list the kinds in `defineRows`, together with the shape of each.

### Reports that prove who wrote them

Devi will read Bina's report, but she gets it from Asha. A sync proves which device is on the other end. It says nothing about who wrote the rows that device passes on, and a dishonest one could put words in Bina's mouth. So each author signs each row, and every device checks every row that arrives.

"Sign each row with its author's key, and refuse a row that doesn't verify. Prove it by sending a report in someone else's name."

```ts
const signedBytes = (row: SyncEntry, body: unknown): Uint8Array =>
  signedRowMessage('paper-review/1', row, [row.supersedesId, body]);

export function isGenuine(row: SyncEntry): boolean {
  try {
    const { body, signature } = JSON.parse(row.payload);
    return (
      hasShape(row.kind, body) &&
      verifySignature(fromBase64(signature), signedBytes(row, body), hexToBytes(row.deviceId))
    );
  } catch {
    return false;
  }
}
```

`isGenuine` goes into the sync as `admit`, the question the library asks about each arriving row. The library insists on an answer, but it can't tell a careful one from one that says yes to everything, so make sure your agent shows you the forged report being refused.

While you are here, ask for one more proof: that a row still syncs after the laptop's clock has gone back a minute. Rows are fetched in the order of their ids, and an id contains the time. The library has a function for this, `nextRowTime`, and the app has to call it. The starter does both, and its tests check them.

### Who stands behind a report

Nothing in a report says "I am from the Hill Society", because anyone could write that. The society signs a row that names Chen's key, and each reader works out the label from the rows they hold:

```ts
const standingOf = (reviewer: string): Standing | null => {
  if (reviewer === author) return null; // nobody reviews their own paper
  const society = members.get(reviewer);
  if (society) return `for ${society}`;
  if (invited.has(reviewer)) return 'local';
  return isOpen ? 'open' : null;
};
```

`members` only counts rows signed by societies this reader already trusts. The reader has to get the society's key from the society. If the paper supplied it, an author could invent a journal.

The labels are worked out when you read and never stored. Chen's report may reach Devi before the society's word about Chen does. It shows as open until then, and corrects itself when the row arrives.

### Pairing and passing on

"Show the invite as a QR code as well as text, and keep making both people confirm the same number."

Asha pairs with Bina, Devi and the society, and the society pairs with Chen. That is enough. Chen never connects to Asha, and still reads her paper and ends up in her list of reports, because each device passes on what it holds. If the society's laptop is on and Chen's is not, the rows wait in a mailbox that can't read them.

![Asha is paired with Bina, Devi and the Hill Society, and the society is paired with Chen. Chen and Asha never connect, and the paper and reports still reach both.](../../assets/blog/cosyswork-review.png)

Someone who passes on reports could also leave one out. In the starter every row names its author's previous row, so the next one shows the gap and the app asks everyone for what is missing. If the missing report is the author's latest, nothing follows it yet and nobody can tell.

### The decision

No device can tell when a review is finished, because a report could still be on its way from someone who has been offline since Tuesday. I wrote about this kind of question in [The hidden geometry of absence](/blog/papers): a fact that depends on something not being there needs somebody to sign for it.

So the society signs a decision, and the row names the reports it read:

```ts
await write(society, 'review:decision', { paper: paper.id, outcome: 'accepted', read });
```

A report that turns up later is still shown, and anyone can see that the decision didn't take it into account.

### Try to cheat

Ask the agent to attack what it built. At the end of the example, Devi's app sends a report in Chen's name, tries to replace Bina's report with her own, and signs herself a membership. The first is refused on arrival. The other two are kept, since she did sign them. Her replacement shows up as one more open report under her own key, and Bina's still stands, because only Bina can replace it. The membership does nothing, since Devi is not a society anyone trusts.

### The real connection

The example runs in memory, and the starter runs for real. To try it with someone on your network, each of you makes a project and names your device:

```sh
npm run app -- init Asha
npm run app -- invite
```

Send them the invite. They run `npm run app -- join` with it, and you both answer yes if the numbers match. Then leave `npm run app -- serve` running on both laptops, and put up a paper from another terminal:

```sh
npm run app -- paper "Snowmelt and spring wells" paper.pdf
npm run app -- watch
```

For someone whose laptop is often off, run `npm run app -- mailbox` with their key on a computer that stays on. The project's README has the details.

When you upgrade a library, run `npx cosyswork skills` and the agent's instructions catch up with the code. `npx cosyswork check` fails when they have drifted, so it can sit in CI. If you edited a skill to suit your project, your version is kept.

## Why the rows come first

In these apps nothing is edited in place. When Bina changed "revise" to "accept", her first report stayed on record and a second one superseded it, which is also what I would want from a review. Two devices that have seen the same rows then show the same review, whatever order the rows came in, and nobody has to ask a server which copy is right.

An agent used to databases will reach for `UPDATE`, so the skills say plainly that it must not. I went through the reasons at length in [Pens Without Erasers](/blog/pens).

## How the parts fit together

The review app runs on laptops and needs little else. A larger app has phones in it, people who are often offline, and records that come from somewhere else. It helps to know what each part is for before you ask your agent to build one.

![A phone app and a desktop app each keep their own rows and key, and connect directly when they can. A relay introduces them, a mailbox holds sealed mail, and a bridge brings in records from an outside system.](../../assets/blog/cosyswork-network.png)

Every person's device is a node. It has its own copy of the records and its own key, and it works with the network off. The relay, the mailbox and the bridge run on servers. None of them has the master copy, because there isn't one.

In [an earlier post](https://risav.dev/matrix-computation) I called a relay a sink: it receives, keeps and serves what other people wrote. A mailbox is one too. A sink never becomes a source. When what it holds disagrees with where it came from, the source wins.

### A node on a phone and on a desktop

![A phone node and a desktop node side by side. Your rules, the record library and the peer library are the same in both. Screens, storage and the connection differ.](../../assets/blog/cosyswork-nodes.png)

The middle of the app is the same in both: your rules, the records, and the code that pairs and syncs. What surrounds it changes.

A phone node keeps its rows in SQLite and its key in the phone's secure storage. It reaches other devices through the `piroh` crate, loaded as a native module. In our own React Native app the bindings for it are generated from the Rust code. `@cosys/piroh` covers Node, Bun and Deno only, so for a phone you make that binding yourself. Phones also stop apps that are in the background, so expect a phone to be unreachable much of the day and give it a mailbox.

A desktop node can be a Tauri app, with your screens in the window and `piroh` linked straight into the Rust side. It can also be a plain Node process like the starter. A desktop has the disk and the time for longer jobs, such as a query over ten years of reports, and it can stay on and pass rows between people who are never online together.

### The relay

Most laptops and phones sit behind a router that won't let a stranger's call in. A relay gets around that, because both devices call out to it.

![Both devices connect to the relay and show a token. The relay introduces them. If their networks allow it, encrypted rows go straight across. If not, the relay passes the same encrypted rows on unread.](../../assets/blog/cosyswork-relay.png)

Once the relay has introduced them, the two devices try to reach each other directly. If that works, the rows no longer go through the relay. If it doesn't, the relay passes them on. The rows are encrypted between the two devices either way, so where they travel changes how long they take and nothing else.

### The mailbox

A relay needs both devices to be on. A mailbox is for when they aren't.

![Bina's device fetches Chen's signed mailbox key, seals the report, gets a five-minute token and leaves the report. When Chen's laptop opens, it signs in, collects the report, checks it, keeps it, and only then has it removed.](../../assets/blog/cosyswork-mailbox.png)

Bina finishes a report while Chen's laptop is closed. Her app looks up the mailbox key that Chen has signed and published, and seals the report so that only that key can open it. Then it proves who it is by signing a challenge. It gets a token that lets it do one thing for five minutes: leave mail for Chen.

When Chen's laptop opens, it gets a token of its own to collect. It checks each row just as it would in a live sync, and the server removes the mail only after the rows are safely stored. That is how `@cosys/mailbox` works. The starter's own small mailbox does the same job in a simpler way.

| | Relay | Mailbox |
| --- | --- | --- |
| Both devices have to be on | Yes | No |
| What it keeps | Nothing | Sealed mail, until it is collected or about 30 days pass |
| Can it read the rows? | No | No |
| What it learns | Who connects to whom, and when | Who writes to whom, when, and how much |
| What you run | `prelay` | `@cosys/mailbox` and CouchDB, or the starter's |

### The bridge

Say the Hill Society already has years of reports in an old submission system that exports CSV files. A bridge brings them in.

![Items from outside go to the bridge's inbox, then to a codec that decides to write, wait or refuse. The outbox signs what is written and leaves it in the mailbox of one person, who paired with the bridge first.](../../assets/blog/cosyswork-bridge.png)

It has three parts. The inbox reads what arrives and trusts none of it. The codec translates one item at a time, and it has three answers: write this as a row, wait because something it needs isn't here yet, or refuse it. You write the codec, and it can't send, sign or look anything up, which makes it easy to test with a few files. The outbox signs each row with the bridge's own key and names the item it came from.

So a reader can always tell a row that a bridge brought in from one that a person signed, and can trace it back to the line in the old system.

### MACER

Two apps can exchange signed rows all day and still disagree about what a report is. MACER is how I describe records so that they agree. The name comes from its five levels, and I have used it in my notes since about 2016.

![MACER's levels for a review report. Metatype: time, an organization, a key. Archetype: a set of reports, put together when copies merge. Concept: report, version 1. Entity: Bina's report. Relation: replaces her first report.](../../assets/blog/cosyswork-macer.png)

- A metatype is the domain a value belongs to, with what always holds there. Time, money, land and elections are metatypes.
- An archetype is the shape of a value, and it fixes how two copies merge. A tally adds up in any order. A request that one person approves and another rejects needs someone with standing to settle it.
- A concept is a named and versioned kind of record, such as a review report.
- An entity is one record of a concept: the report Bina signed.
- A relation is a typed link between entities, such as the earlier report that hers replaces.

Metatypes and archetypes hold the rules, and the archetype decides which answers a device can work out alone. Everyone's reports can be put together in any order. A decision can't, which is why the society signs it.

Concepts are records too, signed and replaced when they change, so a schema grows the way the data does. A report written against version 1 stays as it was when version 2 arrives.

The review app doesn't use MACER. It names its kinds of row with `@cosys/record`, and that is enough while everybody runs the same app. You will want MACER when somebody else's software has to read your records and reach the same answer. `@cosys/macer` has the record types, and `@cosys/meta` has the logs, merges and seals. The [welcome page](https://risav.dev/welcome) on my blog goes through the levels one essay at a time.

## What each package helps with

You won't need all of these. The review app rests on `record`, `peer` and `crypto`, and the rest are there for when your app grows into them.

### Keep a record

[`@cosys/record`](https://jsr.io/@cosys/record) defines what a row looks like. You name the kinds your app writes and say which may travel, as we did for papers, reports and drafts, and a row of a kind nobody registered is refused. It also gives you the rows for a correction and a deletion, references from one row to another, and views that share only part of a record. Storing the rows is up to your app.

[`@cosys/meta`](https://jsr.io/@cosys/meta) is for finding out which answers your devices can reach on their own and which need someone to sign. "Which reports have I seen?" is the first sort, and "is the review finished?" is the second. It has a log that only grows and merges the same way everywhere. If you write a merge of your own, it tests the merge against the laws it has to keep, using generated data.

[`@cosys/penlog`](https://jsr.io/@cosys/penlog) is a database for such a log. It keeps signed, encrypted records on SQLite, Postgres, RocksDB or DuckDB, and merges them in any order. A record can be redacted later by destroying its key, and you can give an AI agent read-only tools for the kinds and fields you choose. There is a Rust crate too, [`cosys-penlog`](https://crates.io/crates/cosys-penlog), and [a post about how it works](/blog/penlog).

[`@cosys/prismql`](https://jsr.io/@cosys/prismql) asks questions of that log and writes to it, with the operation names Prisma uses. It tells you whether an answer can still change, and a screen can subscribe to the latest version of a record. Requests are typed JSON, so you can send one from another program.

[`@cosys/cbor`](https://jsr.io/@cosys/cbor) turns a value into bytes, and the same value always gives the same bytes. You want that before you hash or sign something, because JSON can write one object in several ways. It is just as strict when reading: bytes that encode a value any other way are refused, and you can have a record refused if it holds a field your code didn't read. It carries CBOR.js unchanged and adds types. If your app only signs rows through `@cosys/peer`, you don't need to call it yourself.

[`@cosys/macer`](https://jsr.io/@cosys/macer) has the record types of MACER, our formal model of records, with code to read, write and check them. The types are generated from a specification in Lean, and so is a Rust version, so programs in the two languages agree byte for byte. Most apps can skip it until they exchange these records with another system.

### Connect people and devices

[`@cosys/peer`](https://jsr.io/@cosys/peer) is the centre of the set. It gives each device an identity, pairs two people by having them compare a short number, and syncs their rows over an encrypted session. It can also seal mail for a device that is off, share part of a record with someone, take that share back, and ask a holder to erase what they have and sign a receipt for it. You supply the connection underneath and the storage.

[`@cosys/mailbox`](https://jsr.io/@cosys/mailbox) is the server that holds that sealed mail. You run it yourself, beside CouchDB. A device signs in with its key and gets a token that opens one mailbox, in one direction, for five minutes, so there are no accounts or passwords to look after.

[`@cosys/piroh`](https://jsr.io/@cosys/piroh) gives `@cosys/peer` a direct connection between two devices in Node, Bun and Deno. You name one relay, where the devices find each other. After that they talk directly if their networks allow it, and otherwise the relay passes on traffic it cannot read. Your app decides whose device to accept, so a stranger is turned away. The relay does learn which devices talk and when.

[`piroh`](https://crates.io/crates/piroh) is the Rust crate underneath it, built on iroh. Use it from a Rust program, or to write a binding for a phone. It contacts the relay you gave it and the peers it meets there, and looks up nothing else.

[`prelay`](https://crates.io/crates/prelay) is that relay, a single program you run on your own server. Each device shows a token made from a key you build into your app, so strangers can't use your relay to carry their traffic. Someone who takes your app apart can find the key, so change it with each release.

[`@cosys/crypto`](https://jsr.io/@cosys/crypto) does the hashing, signing, encryption, passphrase keys, random bytes and ids for all of the above. It wraps the `@noble` libraries, pinned to exact versions, and behaves the same on Node, in a browser and in React Native. In the review app it signs every report.

[`@cosys/qr`](https://jsr.io/@cosys/qr) makes the QR code for a pairing invite. You get a grid of dark and light squares and draw it however you like, on a page or in a terminal. It has no dependencies, because a pairing code is how two people exchange keys.

[`@cosys/posts`](https://jsr.io/@cosys/posts) adds posts, replies, reactions, reshares and votes, addressed to people or to circles. It works out who should receive each one, and a post can only cite another post. In the review app it could carry a discussion under a paper.

### Open the edges

[`@cosys/bridge`](https://jsr.io/@cosys/bridge) brings in records from a system that knows nothing about yours, such as a FHIR feed or a folder of CSV files. You write the part that reads the source. It signs each item as a row that says where it came from, and leaves it in the mailbox of the one person it is about. That person has to pair with the bridge first, using a one-time code, so it never guesses whose record an item belongs to. Anything that arrives before then waits, for a number of days you set. The origin on each row also stops the same item from being imported twice. It runs on a server.

[`@cosys/plugins`](https://jsr.io/@cosys/plugins) lets you run code from somebody else inside your app. A plugin is a WebAssembly file with a manifest. The host checks that the file is exactly the one the manifest names, and lets it call only the functions the manifest grants.

[`cosys-plugin-media`](https://crates.io/crates/cosys-plugin-media) is one such plugin, in Rust. It looks inside an MP3, MP4, Ogg or WebM file, refuses a malformed one, and reports the length, size and codec. Your app then knows what it is about to play before handing the file to its own player, because the plugin decodes nothing itself.

[`cosys-plugin-pdf`](https://crates.io/crates/cosys-plugin-pdf) is another. It reads the text of each page of a PDF, which a review app could use to search a manuscript. It can reach only the file you give it, and ignores any JavaScript inside. A scanned page has no text to read, so you would need text recognition for that.

### Query data on the device

[`@cosys/datafusion`](https://jsr.io/@cosys/datafusion) runs SQL over tables you hand it from your own code. It helps when you need a join or a grouping that would be tedious to write in TypeScript, such as reports per reviewer per year. It only reads, so a query can't change anything. If you have many questions about the same rows, you can hand them over once, as columns, and ask as often as you like.

[`@cosys/parquet`](https://jsr.io/@cosys/parquet) reads a Parquet file on disk, and takes only the columns and rows you name. Reach for it when old records have been packed away into files, and hand what it reads to `@cosys/datafusion` when you want SQL. It reads whole numbers, decimals stored as floats, text, yes/no values and raw bytes. Dates and exact decimals aren't supported yet, so store those as text.

[`@cosys/arrow-flight`](https://jsr.io/@cosys/arrow-flight) serves a folder of Parquet files to other programs on the same machine, such as a Python notebook. Each file becomes a table named after it, and a caller needs a token you choose. Queries can only read. It has no stop call and runs until its process ends, so start it in a process of its own.

Each of the three has its Rust side on crates.io. From a Rust program, use [`cosys-datafusion-core`](https://crates.io/crates/cosys-datafusion-core) for the queries or [`cosys-flight-core`](https://crates.io/crates/cosys-flight-core) for the server. [`cosys-parquet`](https://crates.io/crates/cosys-parquet), [`cosys-datafusion`](https://crates.io/crates/cosys-datafusion) and [`cosys-flight`](https://crates.io/crates/cosys-flight) are the Node add-ons that the npm packages load, so you won't normally add those yourself.

npm installs the native part of these three for macOS, for Windows on x64, and for Linux on x64 or arm64 (with glibc). A single paper's review won't need them. A society looking back over ten years of reports might.

### Write the rest of the app

[`@cosys/log`](https://jsr.io/@cosys/log) makes you declare every log code and its fields up front. A field can only be a number, a string, a yes or no, or empty, so a whole report can't slip into a log line as an object. You decide where the lines go.

[`@cosys/func`](https://jsr.io/@cosys/func) handles missing values and failures as plain values, without exceptions. For example, it can check a whole form and return every error at once. It has no dependencies and comes with a tutorial.

[`@cosys/graphoidal`](https://jsr.io/@cosys/graphoidal) has graphs, and hypergraphs, where one edge can join many nodes. It puts tasks in order, finds cycles, and finds the shortest path between two things, such as papers that cite each other. It is built on `@cosys/func` and has a tutorial as well.

[`@cosys/patro`](https://jsr.io/@cosys/patro) converts dates to and from Bikram Sambat, Nepal's calendar, for the years 1970 to 2090 BS. The month lengths are announced year by year, so it also tells you how sure it is of each year. Month names come in English and Nepali.

## What you still bring

The libraries stop short of a finished app, and your plan should say who does the rest.

You write the screens. The starter's `live` runs a query again when its answer changes, so a screen has something to draw from. On a phone or in a browser you also write the storage behind `PeerStore`.

You choose how devices reach each other. The starter's TCP connection works on one network, over a VPN or to a public address. To connect devices behind different routers, add `@cosys/piroh` and run a relay both can reach, such as `prelay`. So far I have tested it only between two devices on one machine. The libraries have no browser transport yet. The starter for phones and desktops syncs over WebSocket, which also works in a browser.

If two devices are never on at the same time, somebody has to run the mailbox. The starter's is a small server that keeps letters on disk, which is enough for a group like this one. For a larger app there is `@cosys/mailbox`, with CouchDB behind it. It isn't a drop-in replacement: it speaks its own protocol, and your app reaches it through the mailbox clients in `@cosys/peer`. Neither one can read a letter, but both see who writes to whom, and either should sit behind HTTPS on the open internet.

The npm packages run on Node, Bun and Deno, and through a bundler such as Vite. The starter uses `tsx` for its own TypeScript files. In a Deno project, `deno run -A npm:cosyswork add peer` installs the JSR copies.

The example and the starter leave out things a real review system would want. There is no anonymous review: every report names its author's key. They carry the manuscript's hash but not the file, which `@cosys/peer` can send as an attachment. And an author who opens a paper to anyone will need a way to stop pairing with people who send junk.

## A starter for phones and desktops

The second starter pack is a monorepo for apps with screens. Add `--ui` and you get a shared list that runs on Android and iOS in NativeScript's own views, and on a computer in a Tauri 2.0 window. Both draw from one core built on Solid 2.0. It comes configured for the cosys framework, with the laws and the batteries included: signed rows, pairing, sync, a relay and the tests that check them.

```sh
npx cosyswork new my-list --ui        # screens in TypeScript
npx cosyswork new my-list --ui --rx   # screens in ReactiveScript
```

Two people pair by passing an invite and comparing a six-digit number, as in the review app. From then on their devices sync by themselves, with no sync button. Anyone can tick an item off, and only the person who added it can remove it.

A device first tries the other one's own address, which works on a home or office network. If that fails, the two meet at a relay you run with `npm run relay`. When the other device is off, a sealed letter waits for it there. The relay can't read the rows or the letters, though it does learn which devices talk and when. All of this goes over WebSocket, so a page in a browser can sync through the relay too. To watch it happen on one computer, start the relay with `npm run web` beside it, and open the page in two windows.

The model is one TypeScript file that knows nothing about screens. The screens are written once from a small set of components, and each component is drawn twice, for a page and for a phone. With `--rx` the screens are in [ReactiveScript](https://www.npmjs.com/package/@reactivescript/compiler), a small language that compiles to Solid. This is how it draws the list:

```tsx
{for item in items {
  <Row>
    <Check label={item.title} on={item.done} onChange={() => { send({ type: "toggle", id: item.id }) }} />
    {if item.mine {
      <Button label="Remove" about={item.title} onPress={() => { send({ type: "remove", id: item.id }) }} />
    }}
  </Row>
}}
```

ReactiveScript is still experimental, so the starter fixes its version, and TypeScript is what you get unless you ask for the other.

With that many ways to draw one app, I wanted a check that they all behave the same. The starter has a small bisimulation harness for it. You describe the app once as a plain list, with no screen, signature or network. The harness then makes up a sequence of steps for two people who write at the same time and sync now and then. It gives the same steps to that description and to every kind of screen, and after each step it compares what both people see and what both devices have stored. When something differs, it names the step. You can save that sequence as a file and keep it as a test.

This is also useful when your agent rewrites a screen. Put the new one beside the old one in the list of candidates, let the harness compare them, and delete the old one once they agree.

The tests draw the phone's screens in memory, so they can't tell you how a view looks in the hand. If you run the starter on a phone, on Windows or on a Mac, I would like to hear [how it went](https://github.com/cosys-work/cosys/issues).

For your own app, ask your agent to start from it:

```text
Start with `npx cosyswork new field-notes --ui` and work in that folder. Use the
cosyswork skill and read the README first. Change packages/model/src/app.ts, then
the screens, then the plain description in test/devices.ts, and keep `npm test`
passing after each change.
```

## Checks that skip what hasn't changed

An agent runs the tests after every change. In a repository with several packages that soon becomes the slow part, because one edit runs the tests of everything.

```sh
npx cosyswork cache
```

This looks at the script that runs your checks, usually a line like `npm run lint && npm test -w api && npm test -w web`. It installs [Nx](https://nx.dev) and makes each step a task of its own. From then on you run `npx nx check`. The steps run side by side, and a step that has already passed on the same files is skipped.

That covers tests, type checks and lint alike. Change a file in `api`, and the tests of `api` run again, along with those of every package that depends on it. The rest come from the cache. A test that failed runs again each time until it passes.

A step is cached as a whole, so a change to one test file runs all the tests in that step. If a package has a slow suite, give it a script of its own.

Skipping a test is only safe when you know what it reads. A step that names a package reads that package, the packages it depends on, and shared files such as the lockfile. Lint names none, so at first any change in the repository runs it again, and you can narrow that in `nx.json`. A step you add later that names no package runs every time until you say what it reads. If a test opens a file outside its own package, add that file there too, or a change to it goes unnoticed. A step that asks a server belongs under `uncached`, and so does a build, because the cache remembers that a step passed and doesn't keep the files it wrote.

The cache stays on your machine. A new `nx.json` turns off Nx's cloud service and its analytics, and one you already have keeps its settings. It works with npm, pnpm, Yarn and Bun, and we test it every week against the newest Nx.

I use the setup this grew out of on our own repository, where the full check has almost a hundred steps. It takes just under three minutes with an empty cache, and about half a minute when it runs again with nothing changed.

## Try it, and help us improve it

This goes for the peer review app and for every library in the list above.

Take a draft you were going to email around anyway, and review it in the app with two colleagues. Or pick the one library your own project needs and use it by itself, since none of them asks you to take the whole set.

The app, the `@cosys` packages and the Rust crates are all in [one public repository](https://github.com/cosys-work/cosys). If the app loses a report, a library surprises you, or a skill tells your agent something wrong, please [open an issue](https://github.com/cosys-work/cosys/issues). Say which package it was and what you ran, and add the prompt if an agent was involved.

[Pull requests](https://github.com/cosys-work/cosys/pulls) are welcome too, if you would like to do careful work with us. A good one fixes a single thing, comes with a test that fails without it, and says what you ran. For anything large, open an issue first so we can agree on the shape before you spend a weekend on it.

If you want somewhere to start, the review app could use anonymous reports and a way to send the manuscript itself. Among the libraries, a browser transport for `@cosys/peer` is what I would love help with most.
