---
title: "Introducing PenLog 1.0"
date: "2026-12-30T12:00:00.000Z"
cover: "../../assets/blog/penlog-cover.png"
---

A clinic's laptop and a patient's phone both hold the patient's readings. Each is offline for part of the day, and each adds something while the other can't see it. When they meet again, one of them has to explain to the other what happened.

Most databases make this hard, because a row is a place that gets overwritten. If both devices changed the same place, somebody has to decide whose change survives, and the loser's change is gone. PenLog is the database I have been building so that this question comes up as rarely as possible. You write in pen. A record is added once, signed by whoever wrote it, and never edited. A correction is another record that points at the first. Two devices that meet put their records together, and each ends up with all of them.

PenLog 1.0 is out on npm and JSR, together with 1.0 of PrismQL, the library for querying it. Both are open source under Apache 2.0. We will go through why I built the database, write a first program with it, and then look at how fast it is and where I would like to take it.

```sh
npm install @cosys/penlog @cosys/prismql @cosys/crypto zod
```

## Why I built it

The idea is older than the code. In [Pens Without Erasers](/blog/pens) I argued that records written in pen converge on every machine, and that only a step which depends on something being absent needs a person to sign for it. [Tables in Ink, Data in Tiles](/blog/db) took that down to SQL and arrays. Both essays leaned on a small type called `PenLog` in our `@cosys/meta` library, which keeps its records in memory and can only append and merge.

A type in memory was enough to argue with. An app needs more from it: records that survive a power cut, files a thief can't read, a way to forget, and answers that arrive before the person has looked away. I could have assembled that from an ordinary table, a sync service and a list of things an app must not do. Then every app would have to remember the list, so I put the rules in the database.

## What it does for you

Every record has a kind, an author, a time, the thing it is about, links to other records, and a body. Records are packed into tiles, and a tile is named by the hash of its bytes, so it can't change without changing its name.

Everything comes in through one door. A record is parsed, its signature is checked, and your own rule says whether this author may write this kind of thing. What fails is turned away with a reason, so the code behind the door never meets a malformed record. By the time a record reaches the disk it is encrypted, and the keys sit in a separate vault.

Because a merge is a union of sets, sync needs no server that decides. Devices can exchange tiles directly or leave them in a mailbox on CouchDB or S3, in any order and as often as they like. The mailbox passes tiles along and has no say in what they mean.

Underneath, you choose what holds the log. RocksDB can be bundled with a desktop app, so there is nothing else to install. SQLite is the choice on phones, and Postgres suits people who already run it. They all hold the same tiles, so moving from one to another is a copy.

There are two implementations, in Rust and in TypeScript, held to the same test vectors.

## A first program

You need Node 22.13 or later, which brings its own SQLite, and any schema library that follows [Standard Schema](https://standardschema.dev). I use Zod here. We start with a kind, which is a name for one sort of record together with the schema of its body. The samples are examples that the schema should accept or refuse.

```ts
import { generateSigningKey, randomBytes } from '@cosys/crypto';
import { kind, records, signerOf } from '@cosys/penlog';
import { openFolder } from '@cosys/penlog/node';
import { z } from 'zod';

const Reading = kind('reading@1', {
  body: z.object({ degrees: z.number() }),
  samples: [{ degrees: 21 }, { degrees: 'warm' }],
});

const key = randomBytes(32); // in an app, from the system's keystore
const ana = signerOf(generateSigningKey()); // this one too
const log = await openFolder('./data', {
  key,
  kinds: [Reading],
  signer: ana,
});
const readings = records(log, Reading);

const first = await readings.add({
  entity: 'sensor:1',
  body: { degrees: 12 },
});
await readings.replace({ entity: 'sensor:1', body: { degrees: 21 } });

const { value, others } = await readings.latest('sensor:1');
const { value: versions } = await readings.history('sensor:1');
```

The log in `./data` is now encrypted and signed. `value` is the reading of 21 degrees, and `versions` has both, because we added the second one and left the first as it was. If two devices correct the same reading while they are apart, there will be two latest versions. PenLog then gives you one of them in `value` and the rest in `others`, and your app can show both and let a person choose.

For a screen there is `readings.watch`, which first gives you everything there is to show, and after that only what a save, a sync or a redaction has changed.

Now we add a second device. The first one pushes its log to a mailbox and the second pulls from there. In an app the mailbox would be on CouchDB or S3, through `couchRemote` or `s3Remote`. For a test we can use one in memory:

```ts
import { encrypted, memoryRemote } from '@cosys/penlog';

const bina = signerOf(generateSigningKey());
const phone = await openFolder('./phone', {
  key: randomBytes(32),
  kinds: [Reading],
  signer: bina,
  door: ({ author }) =>
    [ana.author, bina.author].includes(author) ? null : 'not on the roll',
});

const mailbox = encrypted(memoryRemote(), randomBytes(32));
await log.push(mailbox);
await phone.pull(mailbox);

(await phone.explain(first)).says; // 'It is waiting for its key.'
await phone.accept(await log.keys([first]));
(await phone.explain(first)).state; // 'open'
```

Your own rule about who may write goes into the `door`, which answers with a reason to turn a record away, or with `null` to let it in. The mailbox passes on the records without their keys. So the phone has the reading but cannot open it until the owner sends the key, and an app needs a secure channel of its own for that.

We asked `explain` about a record whose key had not arrived. It answers in the same way for a record that was redacted or refused, or that this device has not heard of, so an app can tell its user why something is missing.

## Answers that say whether they can change

If a question can only gain rows as records arrive, its answer is safe to act on now. "Which readings were above 180?" is such a question. "Which is the latest prescription?" is not, since a newer one may be sitting on a laptop that hasn't synced.

PenLog reads the plan of an SQL query before running it and works out which sort it is. A question that only grows is answered at once. For the others you can wait for a seal, which is a signed statement that the records up to some point are complete for this question, or you can take the answer marked as what is held so far.

PrismQL makes the same distinction for everyday requests. You give it a schema and an open log, and write the requests much as you would for Prisma. Here the log has three readings:

```ts
const db = clientOf(engine, ana.author);

await db.reading.findMany({ where: { degrees: { gt: 30 } } });
// settled

await db.reading.aggregate({ _count: true, _max: { degrees: true } });
// settled: at least 3 readings, and a maximum of at least 36

await db.reading.aggregate({ _avg: { degrees: true } });
// deferral, needs a close: 'an average moves both ways'

await db.reading.aggregate({ _avg: { degrees: true }, asHeld: true });
// as held: 29.67, from the 3 records in its cut
```

The count comes back as "at least 3", since more readings can only raise it. An average can go up or down with the next reading. So PrismQL either waits until somebody signs that the readings are complete, or gives you the average of what this device has, if you ask for it with `asHeld`. The [README](https://www.npmjs.com/package/@cosys/prismql) shows how the engine is set up.

Some things do change, such as the name of a weather station. If you declare a kind of record as versioned, you can use `update`, `updateMany` and `upsert` on it. They write a new version, and you can still look up the old one. To get the current version you ask for `latest`, either once or as a subscription:

```ts
const station = db.station.latest({ where: { entity: 'station:1' } });

const now = await station;
const { unsubscribe } = station.subscribe((answer) => show(answer));
```

The query runs again after each change, and `show` is called only when the answer is different. PrismQL also accepts a good part of Prisma's and Drizzle's own JSON, and it tells you by name what it does not support. For SQL you need [`@cosys/datafusion`](https://www.npmjs.com/package/@cosys/datafusion) as well.

A settled answer can also be followed. After ten new records in a log of 100,000, the new rows of a join came in 4.6 ms, against 118 ms to ask the whole question again.

## How a record is forgotten

People have a right to have things about them deleted, and a log that never deletes sounds like a bad place for that. Each record is encrypted under its own key. To redact a record, its owner signs a new record that gives the key to nobody, and every device that receives it destroys its copy of the key. What it was about and what it said can no longer be read. What stays is that a record of this kind, by this author, existed.

In our program we can redact the first reading. After the laptop has pushed again, the phone destroys its copy of the key when it next pulls:

```ts
await log.redact([first], { stamp: Date.now() });

(await log.explain(first)).says;
// 'Its key was destroyed, so nobody can read it again.'
```

Sometimes a record only has to be taken out of the current answers, for example when a visit was entered for the wrong person. That is a deletion in PrismQL, and the visit can still be found among the old versions. Since somebody must have asked for it, on administrative or legal grounds, the deletion has to name that request, and the request is a record as well.

A device that hasn't synced can still read the record until it hears of the redaction. What someone has already read or copied elsewhere is out of reach, as it is for any database.

## Where the speed comes from

Because a record never changes, PenLog can do a piece of work on it once and keep the result.

A signature is checked once, when the record comes in. Checked at every read, signatures took about nine tenths of the time. An encrypted record hides what it is about, so an encrypted index remembers which records belong to a patient or a sensor, and the log still opens what it finds and checks for itself. In the Rust version the index takes in each record as it is saved, so the first question about a patient doesn't have to wait for it to be built. A device that has just synced builds the index when it's first asked, or earlier in the background if the app calls `warm`. The index also keeps track of the latest version of each thing, and finding that one doesn't mean reading the older ones. The key of a record has to be on the disk before the record is. Keys are put in the vault a few at a time ahead of need, so most saves wait for the disk once. Signing uses every core. A new device asks for the newest records first and can show them while the older ones arrive.

Whatever is kept to make reading fast can be thrown away, and the answer must be the same as a pass over the whole log would give, whatever order the records came in. Tests hold every shortcut to that with random histories on several devices. A shortcut also has to forget when the record does.

## How fast it is

The plain store in these tests is the careful version of what most of us would write: a row for each record in an encrypted SQLite file, with the keys in a second one. It signs, seals and checks with the same functions PenLog uses. The laptop ran version 0.3.0 of the Rust crate, and the phone ran 0.1.0. All times are in milliseconds, with 100,000 records already saved.

| On a laptop | Plain store | PenLog, SQLite | PenLog, RocksDB |
| --- | ---: | ---: | ---: |
| Save all, 1,000 at a time | 21,580 | 8,092 | 5,878 |
| Save one | 1.6 | 0.85 | 0.88 |
| Read everything on one thing, first time | 4,246 | 2.0 | 1.9 |
| Read it again | 4,192 | 0.71 | 0.61 |
| First sync of another device | 18,660 | 2,363 | 1,434 |
| Sync with nothing new | 1,300 | 0.26 | 0.66 |
| Redact one | 3.4 | 4.1 | 4.0 |
| Redact 500 | 119 | 69 | 66 |
| Open again and read one thing | 4,181 | 103 | 100 |

| On a Galaxy M16 phone | Plain store | PenLog, SQLite |
| --- | ---: | ---: |
| Save all, 1,000 at a time | 63,480 | 24,158 |
| Save one | 1.3 | 1.5 |
| Read everything on one thing, first time | 22,495 | 4,505 |
| Read it again | 23,089 | 4.2 |
| First sync of another device | 46,128 | 9,348 |
| Sync with nothing new | 4,284 | 0.62 |
| Redact one | 3.7 | 3.8 |
| Redact 500 | 437 | 336 |
| Open again and read one thing | 23,531 | 442 |

*The laptop's figures are from 31 December 2026 and are medians of seven runs. The phone's are from 30 December and are the mean of two. The laptop's disk sometimes stalls, which shows most when everything is saved: the plain store took between 20 and 41 seconds, PenLog on SQLite between 8 and 28, and on RocksDB between 6 and 22.*

The tables are for one size. I also wanted to see how the times grow, so I ran the same program on the laptop with 3,000, 10,000, 30,000 and 100,000 records.

![Milliseconds to read everything on one thing again, and to sync with nothing new, at 3,000 to 100,000 records on log scales: the plain store climbs with the log, PenLog on SQLite and on RocksDB stays at or below 1 ms](../../assets/blog/penlog-again.png)

To read one thing again, the plain store goes through all its records, so its time grows with the log. PenLog looks in its index and takes a millisecond or less at all four sizes. A sync with nothing new has the same shape.

![Milliseconds to read everything on one thing the first time, and to open the log again and read one thing, at 3,000 to 100,000 records on log scales, for the plain store and PenLog on SQLite and RocksDB](../../assets/blog/penlog-reads.png)

The first read here is on the device that saved the records. The plain store goes through all of them, while PenLog has its index ready and took about 2 ms at 100,000 records. After a first sync there is no index yet. Version 0.3.1 builds one at that size in about 0.3 seconds on SQLite, where 0.3.0 took 1.3. Opening the log again and reading one thing went from 30 ms or less at 3,000 records to about 100 ms at 100,000.

![Milliseconds to save all records 1,000 at a time, and for the first sync of another device, at 3,000 to 100,000 records on log scales, for the plain store and PenLog on SQLite and RocksDB](../../assets/blog/penlog-writes.png)

Saving and a first sync touch every record, so all the lines climb. Saving on SQLite took PenLog about a third of the plain store's time at each size. In the first sync the gap widened with the log, from about three times to nearly eight on SQLite.

*The points at 100,000 are the ones in the table. The rest are medians of three runs. Redacting one record took 3 to 4 ms in all the stores at every size, so it has no graph.*

![Milliseconds on a Galaxy M16 to read everything on one thing the first time and again, at 3,000 to 100,000 records on log scales, for the plain store and PenLog on SQLite](../../assets/blog/penlog-phone.png)

*The mean of two runs on the phone at each size.*

On the phone, saving one record takes slightly longer than in the plain store, and at the smaller sizes so does redacting one. The phone's storage answers so quickly that the extra pages PenLog writes for its indexes start to show. On the laptop, redacting one record takes about the same time in both, and PenLog takes a little less room at this size, 104 MB on SQLite against 115.

I also put the plain store on a server, in Postgres behind PostgREST, and gave PenLog the same Postgres for its log.

| 100,000 records, on a laptop | Plain store, PostgREST | PenLog, Postgres |
| --- | ---: | ---: |
| Save all, 1,000 at a time | 9,846 | 6,203 |
| Save one | 1.3 | 1.0 |
| Read everything on one thing, first time | 4,448 | 3.2 |
| Read it again | 4,426 | 2.4 |
| First sync of another device | 5,953 | 1,876 |
| Sync with nothing new | 402 | 1.3 |
| Redact one | 1.3 | 8.2 |
| Redact 500 | 48 | 113 |
| Open again and read one thing | 4,333 | 111 |

*Medians of seven runs.*

Redaction is quicker in the plain store here, and the two are not doing the same work. Postgres leaves a deleted key in the old pages of its table until a vacuum clears them. PenLog has overwritten the key by the time the call returns.

## Vectors, images and series

Not every body is a few fields. An app may want to keep the embedding of a note, a tile of a scan or a stretch of a signal beside the record it belongs to. PenLog packs a long list of numbers as plain bytes before it encrypts the record, and a schema still sees an ordinary list. The same signature covers it, it syncs with everything else, and a redaction closes it with the rest of the record.

I measured this with version 1.2.0 of the TypeScript package on the laptop, in encrypted SQLite files. The question for the vectors was the ten nearest to a new one, for the image a square of 512 by 512 pixels, and for the readings the summary of each hour.

| | Numbers alone, MB | On disk, MB | First answer, ms | First answer with copies, ms | Asked again, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4,000 vectors of 384 numbers | 6.1 | 9.5 | 483 | 121 | 4.7 |
| 64 image tiles of 256 by 256 | 4.2 | 4.4 | 430 | 74 | 3.6 |
| 10,000 single readings | 0.2 | 8.2 | 521 | 22 | 4.2 |

*Medians of three runs. The first answer is the one after the log is opened again.*

The first answer has to decrypt the records. PenLog can also keep the opened columns in a file of their own, encrypted under keys that go when a record in them is redacted, and the column "with copies" shows what that saves. Image tiles take up little more than their pixels. A single reading takes about 800 bytes, because each one is a record with its own signature and key, so a fast signal is better saved as stretches of many readings.

These bodies can be corrected like any other. With `current: true`, a question about them leaves out what a later record has replaced. If you add `asOf`, you get the answer as it was at that time.

## Letting an agent ask

An AI assistant inside an app often needs to look things up, and a full connection to the database would give it more than it needs. With `agentTools` we can make a few read-only tools from a log instead. They have the names, descriptions and JSON Schemas that an MCP server or a model provider expects.

```ts
const tools = agentTools({
  log,
  entity: 'sensor:1',
  concepts: {
    'reading@1': {
      about: 'A measurement.',
      fields: { degrees: { type: 'number', about: 'How warm it was.', unit: 'C' } },
    },
  },
});
```

This agent can see the degrees of one sensor and no other field or sensor. The answers also tell it whether a later record could change them. Text inside a record may still try to give the agent orders, so I would be careful about what else that agent is allowed to do.

For coding agents, both packages include a skill file that explains how to use them.

## What it shares with the voting work

PenLog grew up beside our voting command line, `vt`, which I wrote about in [Eleven Minutes in Ink](https://risav.dev/vt). Both follow from two papers.

[*Collaboration Is Composition*](https://doi.org/10.5281/zenodo.24026645) treats every party as a machine over its own log. One result says that machines which only add records reach the same state under any fair order of delivery. So voters, officers and keyholders exchange signed records and don't agree on their order first. Another says that a part can be replaced by one that behaves the same without anybody else noticing. In `vt` that let us run the same election on two different storage and network stacks and compare them call by call.

[*What Absence Costs*](https://doi.org/10.5281/zenodo.24978085) asks which facts need somebody's authority. Registering, casting a vote and stamping it only need records to exist. "The roll is complete" and "the polls are closed" depend on nothing being missing, so those get a seal from a quorum. Agreement is spent on those few steps and left out of the rest. On four nodes with a simulated 150 ms round trip, a write confirmed by signed receipts took 315 ms, and the same write took 627 ms when the nodes had to agree on its position first.

The habit of keeping an index that must answer as the whole log would also started there. With it, one voter's registration took about 0.47 s with 4,096 voters on the network, much as it did with 4. A voter's device holds 37 records however large the electorate is. In our latest run with 8,192 registered voters, officers used 215 s of processor time where they had used 791. The inspirions team has carried the checks, the counting and the indexes over to the canonical voting command line, where listing an officer's requests at 5,000 rows went from 209 ms to 9.

`vt` keeps its own stores and doesn't run on PenLog.

## What comes next: merge as a join

Everything above rests on one small piece of algebra. Put two logs together in either order and you get the same log. Group three of them any way you like, or merge one twice, and nothing changes. An operation with those properties is the join of a semilattice, and it is the reason sync needs no referee. I want to take that further than sets of records, toward data spread over many machines.

The first step is to let summaries merge the way logs do. The greatest value seen, the set of authors, and the version history of a record all have a join of their own. If each machine keeps such a summary of what it holds, any machine can combine the summaries it receives, along whatever route they came, and hearing the same one twice does no harm. Nobody has to collect the raw records in one place.

Counts and sums are harder, because adding the same number twice does change the result. The way through is to keep them with the names of the tiles they came from. A tile never changes, so its total never does, and merging becomes a union of named totals that are added up at the end. What is left to solve is the overlap when a record sits in two tiles, which happens when small tiles are packed into larger ones.

The second step is semirings. In a semiring you can add and multiply, and Green, Karvounarakis and Tannen showed in 2007 that database queries follow the same two operations. Alternatives add, and records used together multiply. Mark each record with a symbol and every row of an answer comes out with a formula that says which records it rests on. The formula can then be read in different ways: as a count, as yes or no for a reader who trusts only some authors, or as whether the row still stands once a certain record is redacted. One run of the query would answer all of these.

PenLog has pieces of this today. You can ask why a row is there and get a smallest set of records that produces it, and you can read a log as someone who believes only certain authors. Finding the reason still means asking the query again over fewer and fewer records, which took 0.4 to 1.3 s in a log of 100,000. Its array operations already accept other operations in place of sum and product, so the same code that multiplies matrices can find shortest paths. Carrying the formula along with every row is the part still to build, and formulas can grow large, so I expect to spend most of the effort on keeping them small.

A join between two large tables on different machines still has to move data. But a machine can start on what it has, pass on partial results, and never take one back. Where a question depends on nothing being missing, it still needs a seal. Seals have an order too, since one that covers more records contains the one that covers fewer, and I want to use that to tell a large system which answers it can already rely on.

## Where PenLog is going

I want PenLog to be the one place an app keeps its records, from a test that holds a few in memory to a clinic's desk with years of them. At the moment I am working on searches over more vectors than fit in memory, which in 1.0 need a Postgres with pgvector next to the log. In one test without it I searched 100,000 vectors of 128 numbers with 8 MB of memory to work in. Finding the ten nearest took 94 ms, and going through all of them took 494. That was on a cloud machine with four cores, and the vectors formed groups, as embeddings tend to. On random vectors it was slower than going through them all, so I am not sure yet how much it will help with real data.

There are also limits that you should know about. Only one program at a time may have an encrypted log open. And a signature only shows which key wrote a record, so somebody who steals a key can write with it and redact the records that belong to it. I would work out how your app reports and refuses a stolen key before you put sensitive records in it.

I am still working on speed too, starting with redaction and with single saves on a phone. Merging summaries and carrying formulas will take longer. If they hold up at scale, many machines could each work on the part of the data they hold and combine their answers the way two devices combine their logs now.

## Try it

The database is [`@cosys/penlog`](https://www.npmjs.com/package/@cosys/penlog) on npm and [JSR](https://jsr.io/@cosys/penlog). To query it, use [`@cosys/prismql`](https://www.npmjs.com/package/@cosys/prismql). The Rust crate is [`cosys-penlog`](https://crates.io/crates/cosys-penlog), which has its own version number and is at 0.3. For something smaller, the `PenLog` in [`@cosys/meta`](https://www.npmjs.com/package/@cosys/meta) holds records in memory. With `@cosys/penlog` loaded, that same class opens a log on disk, and a program can move to it with its records as they are. [Building local-first apps with your agent](/blog/cosyswork) shows how it fits with our other published libraries.

The source is in [one public repository](https://github.com/cosys-work/cosys) with the rest of them. If PenLog refuses something it should accept, or gives you an answer you did not expect, please [open an issue](https://github.com/cosys-work/cosys/issues) and say what you ran. The reasoning all of this started from is in [Pens Without Erasers](/blog/pens).
