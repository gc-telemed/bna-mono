---
title: "Building local-first apps with your agent"
date: "2026-12-27T06:00:00.000Z"
cover: "../../assets/blog/cosyswork-cover.png"
---

Ask a coding agent for a peer review system and it will usually give you a submission portal: a server, a login page, and a database that belongs to whoever runs the server. Most of the code it learned from is built that way.

Reviewing a paper doesn't need one. A few people read the same manuscript, write down what they think, and sign it. I wanted to be able to ask for that directly: every reader keeps the paper and its reports on their own machine, and the reports travel from person to person.

At cosys.work we have been building enterprise, electoral, social and medical apps this way, and the libraries under them are public, on JSR, npm and crates.io. `cosyswork` is the toolkit that hands those libraries to your agent, along with the instructions it needs to use them well. In this post we use it to build the review app.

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

Say what people do with it, who may be believed about what, and what must never leave a device. The agent can work out the libraries from that.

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

Someone who passes on reports could also leave one out. In the starter every row names its author's previous row, so the next one shows the gap and the app asks everyone for what is missing. If the missing report is the author's latest, nothing follows it yet and nobody can tell.

### The decision

When is a review finished? No device can tell, because a report could still be on its way from someone who has been offline since Tuesday. I wrote about this kind of question in [The hidden geometry of absence](/blog/papers): a fact that depends on something not being there needs somebody to sign for it.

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

## What each package helps with

You won't need all of these. The review app rests on `record`, `peer` and `crypto`, and the rest are there for when your app grows into them.

### Keep a record

[`@cosys/record`](https://jsr.io/@cosys/record) defines what a row looks like. You name the kinds your app writes and say which may travel, as we did for papers, reports and drafts, and a row of a kind nobody registered is refused. It also gives you the rows for a correction and a deletion, references from one row to another, and views that share only part of a record. Storing the rows is up to your app.

[`@cosys/meta`](https://jsr.io/@cosys/meta) is for finding out which answers your devices can reach on their own and which need someone to sign. "Which reports have I seen?" is the first sort, and "is the review finished?" is the second. It has a log that only grows and merges the same way everywhere. If you write a merge of your own, it tests the merge against the laws it has to keep, using generated data.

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

[`@cosys/datafusion`](https://jsr.io/@cosys/datafusion) runs SQL over tables you hand it from your own code. It helps when you need a join or a grouping that would be tedious to write in TypeScript, such as reports per reviewer per year. It only reads, so a query can't change anything. It keeps nothing between calls, so send just the rows a query needs.

[`@cosys/parquet`](https://jsr.io/@cosys/parquet) treats a Parquet file on disk as a read-only SQL table, and reads only the columns and rows a query asks for. Reach for it when old records have been packed away into files. It reads whole numbers, decimals stored as floats, text, yes/no values and raw bytes. Dates and exact decimals aren't supported yet, so store those as text.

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

You choose how devices reach each other. The starter's TCP connection works on one network, over a VPN or to a public address. To connect devices behind different routers, add `@cosys/piroh` and run a relay both can reach, such as `prelay`. So far I have tested it only between two devices on one machine. There is no browser transport yet, so a web app needs one written for it.

If two devices are never on at the same time, somebody has to run the mailbox. The starter's is a small server that keeps letters on disk, which is enough for a group like this one. For a larger app there is `@cosys/mailbox`, with CouchDB behind it. It isn't a drop-in replacement: it speaks its own protocol, and your app reaches it through the mailbox clients in `@cosys/peer`. Neither one can read a letter, but both see who writes to whom, and either should sit behind HTTPS on the open internet.

The npm packages run on Node, Bun and Deno, and through a bundler such as Vite. The starter uses `tsx` for its own TypeScript files. In a Deno project, `deno run -A npm:cosyswork add peer` installs the JSR copies.

The example and the starter leave out things a real review system would want. There is no anonymous review: every report names its author's key. They carry the manuscript's hash but not the file, which `@cosys/peer` can send as an attachment. And an author who opens a paper to anyone will need a way to stop pairing with people who send junk.

## Coming next: a starter for phones and desktops

We are working on a second starter pack, a monorepo for phone apps built with NativeScript and Solid 2.0. You will be able to write it in TypeScript or in ReactiveScript. On the desktop, the same UI core will run in Tauri 2.0.

The monorepo will come already configured for the cosys framework, laws and batteries included.

## Try it, and help us improve it

This goes for the peer review app and for every library in the list above.

Take a draft you were going to email around anyway, and review it in the app with two colleagues. Or pick the one library your own project needs and use it by itself, since none of them asks you to take the whole set.

The app, the `@cosys` packages and the Rust crates are all in [one public repository](https://github.com/cosys-work/cosys). If the app loses a report, a library surprises you, or a skill tells your agent something wrong, please [open an issue](https://github.com/cosys-work/cosys/issues). Say which package it was and what you ran, and add the prompt if an agent was involved.

[Pull requests](https://github.com/cosys-work/cosys/pulls) are welcome too, if you would like to do careful work with us. A good one fixes a single thing, comes with a test that fails without it, and says what you ran. For anything large, open an issue first so we can agree on the shape before you spend a weekend on it.

If you want somewhere to start, the review app could use anonymous reports and a way to send the manuscript itself. Among the libraries, a browser transport for `@cosys/peer` is what I would love help with most.
