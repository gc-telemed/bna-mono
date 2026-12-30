---
title: "Introducing PenLog"
date: "2026-12-30T12:00:00.000Z"
cover: "../../assets/blog/penlog-cover.png"
---

A clinic's laptop and a patient's phone both hold the patient's readings. Each is offline for part of the day, and each adds something while the other can't see it. When they meet again, one of them has to explain to the other what happened.

Most databases make this hard, because a row is a place that gets overwritten. If both devices changed the same place, somebody has to decide whose change survives, and the loser's change is gone. PenLog is the database I have been building so that this question comes up as rarely as possible. You write in pen. A record is added once, signed by whoever wrote it, and never edited. A correction is another record that points at the first. Two devices that meet put their records together, and each ends up with all of them.

## Why I built it

The idea is older than the code. In [Pens Without Erasers](/blog/pens) I argued that records written in pen converge on every machine, and that only a step which depends on something being absent needs a person to sign for it. [Tables in Ink, Data in Tiles](/blog/db) took that down to SQL and arrays. Both essays leaned on a small type called `PenLog` in our `@cosys/meta` library, which keeps its records in memory and can only append and merge.

A type in memory was enough to argue with. An app needs more from it: records that survive a power cut, files a thief can't read, a way to forget, and answers that arrive before the person has looked away. I could have assembled that from an ordinary table, a sync service and a list of things an app must not do. Then every app would have to remember the list, so I put the rules in the database.

## What it does for you

Every record has a kind, an author, a time, the thing it is about, links to other records, and a body. Records are packed into tiles, and a tile is named by the hash of its bytes, so it can't change without changing its name.

Everything comes in through one door. A record is parsed, its signature is checked, and your own rule says whether this author may write this kind of thing. What fails is turned away with a reason, so the code behind the door never meets a malformed record. By the time a record reaches the disk it is encrypted, and the keys sit in a separate vault.

Because a merge is a union of sets, sync needs no server that decides. Devices can exchange tiles directly or leave them in a mailbox on CouchDB or S3, in any order and as often as they like. The mailbox passes tiles along and has no say in what they mean.

Underneath, you choose what holds the log. RocksDB can be bundled with a desktop app, so there is nothing else to install. SQLite is the choice on phones, and Postgres suits people who already run it. They all hold the same tiles, so moving from one to another is a copy.

There are two implementations, in Rust and in TypeScript, held to the same test vectors. Opening an encrypted, signed log in TypeScript takes one call:

```ts
import { records } from '@cosys/penlog';
import { openFolder } from '@cosys/penlog/node';

const log = await openFolder('./data', { key, kinds: [Reading], signer });
const readings = records(log, Reading);

await readings.add({ entity: 'sensor:1', body: { degrees: 21 } });
const { value, others } = await readings.latest('sensor:1');
```

The `value` is the latest version, and `others` holds any that were written apart and that nobody has chosen between yet. PenLog shows you that the choice exists and leaves it to you. When a record isn't there, `log.explain(id)` says why: its key hasn't come, it was redacted, it was refused, or nothing here has heard of it.

## Answers that say whether they can change

If a question can only gain rows as records arrive, its answer is safe to act on now. "Which readings were above 180?" is such a question. "Which is the latest prescription?" is not, since a newer one may be sitting on a laptop that hasn't synced.

PenLog reads the plan of an SQL query before running it and works out which sort it is. A question that only grows is answered at once. For the others you can wait for a seal, which is a signed statement that the records up to some point are complete for this question, or you can take the answer marked as what is held so far.

A settled answer can also be followed. After ten new records in a log of 100,000, the new rows of a join came in 4.6 ms, against 118 ms to ask the whole question again.

## How a record is forgotten

People have a right to have things about them deleted, and a log that never deletes sounds like a bad place for that. Each record is encrypted under its own key. To redact a record, its owner signs a new record that gives the key to nobody, and every device that receives it destroys its copy of the key. What it was about and what it said can no longer be read. What stays is that a record of this kind, by this author, existed.

A device that hasn't synced can still read the record until it hears of the redaction. What someone has already read or copied elsewhere is out of reach, as it is for any database.

## Where the speed comes from

Because a record never changes, PenLog can do a piece of work on it once and keep the result.

A signature is checked once, when the record comes in. Checked at every read, signatures took about nine tenths of the time. An encrypted record hides what it is about, so an encrypted index remembers which records belong to a patient or a sensor, and the log still opens what it finds and checks for itself. The key of a record has to be on the disk before the record is. Keys are put in the vault a few at a time ahead of need, so most saves wait for the disk once. Signing uses every core. A new device asks for the newest records first and can show them while the older ones arrive.

Whatever is kept to make reading fast can be thrown away, and the answer must be the same as a pass over the whole log would give, whatever order the records came in. Tests hold every shortcut to that with random histories on several devices. A shortcut also has to forget when the record does.

## How fast it is

The plain store in these tests is the careful version of what most of us would write: a row for each record in an encrypted SQLite file, with the keys in a second one. It signs, seals and checks with the same functions PenLog uses. All times are in milliseconds, with 100,000 records already saved.

| On a laptop | Plain store | PenLog, SQLite | PenLog, RocksDB |
| --- | ---: | ---: | ---: |
| Save all, 1,000 at a time | 25,130 | 7,345 | 5,537 |
| Save one | 4.5 | 0.8 | 0.7 |
| Read everything on one thing, first time | 4,521 | 1,503 | 1,791 |
| Read it again | 4,466 | 1.0 | 1.0 |
| First sync of another device | 23,350 | 3,041 | 1,918 |
| Sync with nothing new | 1,335 | 0.5 | 0.9 |
| Redact one | 3.7 | 4.0 | 3.4 |
| Redact 500 | 105 | 87 | 86 |
| Open again and read one thing | 4,358 | 124 | 123 |

| On a Galaxy M16 phone | Plain store | PenLog, SQLite |
| --- | ---: | ---: |
| Save all, 1,000 at a time | 63,996 | 25,278 |
| Save one | 1.2 | 1.4 |
| Read everything on one thing, first time | 22,636 | 4,898 |
| Read it again | 22,677 | 5.7 |
| First sync of another device | 46,404 | 11,895 |
| Sync with nothing new | 4,252 | 1.2 |
| Redact one | 1.7 | 3.7 |
| Redact 500 | 322 | 520 |
| Open again and read one thing | 23,899 | 502 |

*Measured on 30 December 2026. The plain store's two slowest rows vary a lot on the laptop: from run to run, saving everything took it between 23 and 36 seconds, and a first sync between 14 and 23.*

The tables are for one size. I also wanted to see how the times grow, so I ran the same program on the laptop with 3,000, 10,000, 30,000 and 100,000 records.

![Milliseconds to read everything on one thing again, and to sync with nothing new, at 3,000 to 100,000 records on log scales: the plain store climbs with the log, PenLog on SQLite and on RocksDB stays at or below 1 ms](../../assets/blog/penlog-again.png)

To read one thing again, the plain store goes through all its records, so its time grows with the log. PenLog looks in its index and takes a millisecond or less at all four sizes. A sync with nothing new has the same shape.

![Milliseconds to read everything on one thing the first time, and to open the log again and read one thing, at 3,000 to 100,000 records on log scales, for the plain store and PenLog on SQLite and RocksDB](../../assets/blog/penlog-reads.png)

The first read grows in every store: the plain store goes through its records, and PenLog builds its index then. Once the index is on the disk, opening the log again and reading one thing went from about 30 ms at 3,000 records to 124 ms at 100,000.

![Milliseconds to save all records 1,000 at a time, and for the first sync of another device, at 3,000 to 100,000 records on log scales, for the plain store and PenLog on SQLite and RocksDB](../../assets/blog/penlog-writes.png)

Saving and a first sync touch every record, so all the lines climb. Saving on SQLite took PenLog about a third of the plain store's time at each size. In the first sync the gap widened with the log, from three times to nearly eight.

*The points at 100,000 are the ones in the table. The rest are medians of three runs, or the mean of two at 3,000. Redacting one record took about 4 ms in all the stores at every size, so it has no graph.*

![Milliseconds on a Galaxy M16 to read everything on one thing the first time and again, at 3,000 and 100,000 records on log scales, for the plain store and PenLog on SQLite](../../assets/blog/penlog-phone.png)

*The phone was measured at two sizes, 3,000 and 100,000.*

On the phone, saving one record and redacting take longer than in the plain store. The phone's storage answers so quickly that the extra pages PenLog writes for its indexes start to show. On the laptop, redacting one record takes about the same time in both. PenLog also takes about a quarter more room at this size, 148 MB against 115.

I also put the plain store on a server, in Postgres behind PostgREST, and gave PenLog the same Postgres for its log.

| 100,000 records, on a laptop | Plain store, PostgREST | PenLog, Postgres |
| --- | ---: | ---: |
| Save all, 1,000 at a time | 10,684 | 6,066 |
| Save one | 1.8 | 1.5 |
| Read everything on one thing, first time | 4,501 | 1,716 |
| Read it again | 4,415 | 2.4 |
| First sync of another device | 6,298 | 2,489 |
| Sync with nothing new | 428 | 1.1 |
| Redact one | 1.5 | 5.9 |
| Redact 500 | 49 | 150 |
| Open again and read one thing | 4,388 | 119 |

*The mean of two runs.*

Redaction is quicker in the plain store here, and the two are not doing the same work. Postgres leaves a deleted key in the old pages of its table until a vacuum clears them. PenLog has overwritten the key by the time the call returns.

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

I want PenLog to be the one place an app keeps its records, from a test that holds a few in memory to a clinic's desk with years of them. The small `PenLog` in [`@cosys/meta`](https://www.npmjs.com/package/@cosys/meta) is the place to start today. Once the full database is published, the same class will open a log on disk, and a program can move to it with its records as they are.

The next format keeps vectors and arrays as plain bytes inside the encryption, beside the records they belong to. They will sync and be redacted by the same rules as everything else. I am also still working on speed, starting with redaction and with single saves on a phone.

Merging summaries and carrying formulas will take longer. If they hold up at scale, many machines could each work on the part of the data they hold and combine their answers the way two devices combine their logs now. The reasoning all of this started from is in [Pens Without Erasers](/blog/pens).
