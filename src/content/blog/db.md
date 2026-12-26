---
title: "Tables in Ink, Data in Tiles"
date: "2026-12-13T13:28:01.980Z"
cover: "../../assets/blog/d8537518-8b4e-4797-8839-a1bb7229fedc.png"
---

[Part 1](/blog/databases) of this series followed my data work from array tiles in Bremen to category-theoretic databases, and on the way it multiplied matrices in SQL and set the published benchmarks for that beside each other. [Part 2](/blog/pens), *Pens Without Erasers*, argued that records written in pen converge on every machine and that only a step depending on an absence needs someone to sign for it. This part brings that argument down to SQL. I want to write a schema in pen, find the part of SQL that stays monotone over it, and follow a table as it turns into an array, so that the grids I worked on in Bremen and the ledgers of part 2 obey the same rules.

The thread of this essay is one claim from part 2 applied to one language. A SQL table that only grows by insertion converges wherever it is copied, a query over it converges when it is built from the monotone operators, and every other query or constraint names a commitment that someone has to make. Weighted relations let the same claim reach arrays, because an array is a relation whose keys are coordinates and whose rows carry numbers.

A note on reading this. Part 1 already showed matrix products written as joins and aggregates, with the measurements of how they compare to array kernels, so I do not repeat them here. The middle of this essay, from "Weights on rows" to "Arrays in pen", leans on database theory. I assume you can read a `SELECT` with a join and a `GROUP BY`. I do not assume you know semirings or Complete CALM, and each section opens with its point in plain words. The further reading at the end has a starting tier and a deeper tier.

## A schema in pen

A table in pen accepts new rows and refuses everything else. In SQL that means a table with an identifier, an author, a time stamp, references to earlier records and a body, plus a rule that only `INSERT` may touch it.

```sql
CREATE TABLE record (
  id      TEXT PRIMARY KEY,
  concept TEXT NOT NULL,
  author  TEXT NOT NULL,
  stamp   INTEGER NOT NULL,
  entity  TEXT NOT NULL,
  refs    TEXT NOT NULL DEFAULT '[]',
  body    TEXT NOT NULL
);

INSERT INTO record (id, concept, author, stamp, entity, refs, body)
VALUES (:id, :concept, :author, :stamp, :entity, :refs, :body)
ON CONFLICT (id) DO NOTHING;
```

The `ON CONFLICT DO NOTHING` clause makes a repeated insert of the same record harmless, which is what lets two copies exchange their rows in any order and as often as they like. PostgreSQL added the clause in version 9.5, and I suspect few keywords in SQL do as much useful work by doing nothing. It also hides a different record arriving under an identifier the table already has, so a pen store needs one more check after the insert, comparing what arrived with what was there and refusing the write when they differ. The SDK I am writing for MACER and MAVEN does both in its log type, `PenLog`. Appending an identical record changes nothing, and appending a different record under a known id throws an error. Its companion, `penGuard`, looks at a SQL statement before it runs and refuses `UPDATE`, `DELETE`, `REPLACE`, `INSERT OR REPLACE` and `ON CONFLICT ... DO UPDATE` on any table not explicitly exempted. Comments and string literals are stripped first, so the word `delete` inside a note does not trip it.

With that guard in place the table has the property part 2 relied on. Merging two copies amounts to a union by id, and union is commutative, associative and idempotent, so copies that have seen the same records contain the same rows, whatever order those records came in.

The first query most people write over such a table already leaves that property behind. A current-state view picks the latest record for each entity.

```sql
CREATE VIEW current AS
SELECT * FROM (
  SELECT r.*, ROW_NUMBER() OVER (
    PARTITION BY entity ORDER BY stamp DESC, id DESC) AS rn
  FROM record r)
WHERE rn = 1;
```

A record arriving later with a higher stamp pushes the previous row out of the view. The table grew, and the view lost a row. That loss marks the view as non-monotone, and every question in the rest of this essay comes back to the same kind of loss.

## The monotone part of SQL

CALM sorts SQL by what a late row can do to an answer. If a late row can only add to the answer, the query runs anywhere without coordination. If it can take something away, the query needs to know that no such row is still on its way.

The operators that only add are the ones Codd's algebra started with, apart from difference. Selection with a predicate on one row, projection, joins, union and intersection all give a larger or equal answer when their inputs grow. Recursive common table expressions preserve the property as long as the recursion contains no negation and no aggregate, which is the fragment logicians call positive Datalog. Reachability over a graph of references, every record that cites another record directly or through a chain, falls inside it. A copy that has seen only part of the log computes part of the answer, and the rest of the answer arrives with the rest of the log.

Several familiar constructs fall outside. `EXCEPT`, `NOT EXISTS` and `NOT IN` ask about rows that are missing. A left outer join followed by a test for `NULL` asks the same thing in a different spelling. `HAVING COUNT(*) < 3` can be falsified by a fourth row. `ORDER BY ... LIMIT 10` returns the top ten of what has arrived, and a better row arriving later changes the list. The latest-per-key view above belongs here too.

Hellerstein's *Complete CALM* gives me a better way to sort these than a list of forbidden keywords. He describes three patterns that force coordination, and each of the constructs above falls under one of them. Ordering concurrent events is the pattern behind latest-per-key and `ORDER BY ... LIMIT`, since both need to know which of two concurrent records counts as later or better. Choosing among competing values is the pattern behind a primary key that two parties may both want to claim, and behind any rule that picks one winner. Blocking on input that has not arrived yet is the pattern behind `NOT EXISTS`, `EXCEPT`, upper bounds in `HAVING` and the null test after an outer join, since each of them answers only once it knows no further row will come. The paper calls the step that resolves any of these a commitment, a decision that rules out a possibility nothing remaining covers.

Some aggregates stay on the monotone side, and they are worth knowing because they cover many practical needs. A threshold such as `HAVING COUNT(*) >= 3` can only go from false to true as rows arrive. `MAX` over values that only grow, or the union of sets, also moves in one direction, since each is a join on a lattice, the same structure that makes conflict-free replicated data types converge. Bloom and its successors built a whole language on that observation, with lattice types for values that only move upward. A quorum written as "at least two approvals" belongs here. A quorum written as "exactly two approvals and no rejection" does not, because the second half waits on an absence.

## Weights on rows

A relation can carry a number on each row, and the kind of number decides what the relation can say. Sets, bags, deltas and provenance all come out of one definition with different numbers plugged in.

Todd Green, Grigoris Karvounarakis and Val Tannen set this up in 2007 as K-relations. A K-relation assigns each tuple an element of a commutative semiring K, a set with an addition and a multiplication that behave the way those operations behave on natural numbers. A join multiplies the annotations of the tuples it combines, and a union or a projection adds the annotations of tuples that end up equal. With the Booleans as K, the relation records whether each tuple is present, which gives ordinary sets. With the natural numbers, it records how many copies exist, which gives the bags SQL actually computes. With polynomials over tuple identifiers, it records how each output tuple was derived, which is the provenance I used in *Collaboration Is Composition*. The positive queries commute with any homomorphism between semirings, so a query run once over provenance polynomials can be translated afterwards into counts, trust levels or yes and no. *Complete CALM* names a related open direction, Determination Provenance, in which an output is explained by the inputs and the commitments a run made. A provenance polynomial that also named those commitments would carry that explanation along with every row a query returns. I plan a separate explainer on graphs as matrices, with worked examples, as a follow-up to this essay.

The integers give the case closest to writing in pen. Mihai Budiu, Tej Chajed, Frank McSherry, Leonid Ryzhyk and Val Tannen built DBSP around them, published in PVLDB in 2023. They define Z-sets as "functions with finite support from A to Z", relations whose rows carry integer weights. In their words, "negative weights in a change represent elements that are being 'removed'." A change to a table is itself a Z-set, with weight one for an inserted row and weight minus one for a removed one, and a stream of such changes describes the table over time.

Read with part 2 in mind, a row with weight minus one has the shape of a correction in pen. The retraction is a new entry, appended after the row it cancels, and both stay in the stream. The current table comes from summing the stream, and summing integers is commutative and associative, so the arrival order of corrections leaves the sum unchanged. DBSP then shows how to maintain a view from such deltas. Linear operators, which covers selection, projection and union, apply to the delta directly. Joins need a small correction term that combines each delta with the accumulated other side. Distinct, aggregation and recursion get their own incremental forms. The paper notes that "Almost all relational and Datalog queries are based on linear operators."

This gives me a precise place to locate the absence step. A Z-set with negative weights converges as a sum, wherever it is computed. Asking whether a row is present means asking whether its weight is positive, and that is the step where a late minus one can take the row away. Distinct is the operator DBSP has to treat specially, and it is the same operator that turns a ledger of weights back into a set of rows. The ledger stays in pen, and the set derived from it comes with the same caveat as the balance in part 2.

## Relations that turn into arrays

An array is a function from coordinates to values. Once a relation carries numbers on its rows, a relation keyed by coordinates describes the same function, and the two models meet.

Take a K-relation whose key columns are integers within known bounds. Each row says that a cell at some coordinates holds some value, and absent rows hold the semiring's zero. That relation and a sparse array describe the same function. A join on a shared index followed by a sum over it gives the matrix product part 1 wrote out in SQL. A sum over one key column gives a fold along one axis of the array. Jeremy Kepner and Hayden Jananthan built a whole account of spreadsheets, databases, matrices and graphs on this correspondence in *Mathematics of Big Data* (MIT Press, 2018), with associative arrays whose keys can be any ordered set and whose values come from a semiring. The GraphBLAS standard grew from the same line of work.

The array world developed the same idea from its own side. Peter Baumann's array algebra in rasdaman, the system I worked with in Bremen, treats an array as a function over a box of integer coordinates and builds its query language from a small set of operators that construct, condense and sort arrays. ISO adopted array support into SQL as Part 15 of the standard, ISO/IEC 9075-15:2019, called SQL/MDA, for multi-dimensional arrays. On the theory side, Dylan Hutchison, Bill Howe and Dan Suciu proposed Lara, an algebra of key-value collections underlying both arrays and relations, and built LaraDB on it for BeyondMR in 2017. Mahmoud Abo Khamis, Hung Ngo and Atri Rudra showed in *FAQ: Questions Asked Frequently* (PODS 2016) that joins with aggregates over semiring-annotated relations, matrix chains, probabilistic inference and constraint counting all share one evaluation problem. Manas Joglekar, Rohan Puttagunta and Christopher Ré reached a similar unification the same year with AJAR, aggregations and joins over annotated relations.

What the array world adds is layout. A relation in a row store stores one row per cell and pays for every coordinate it stores, which part 1 measured. An array store records position as an offset and groups neighbouring cells into tiles, so a dense region costs one key per tile. In part 1 I described flattening tiles into one-dimensional tuples for the unified access architecture in 2014, each tile a record keyed by its position. In the terms of this essay, a tile is a row of a K-relation whose value is itself a small dense array, and a sum over tiles combines those small arrays with a dense kernel. Sparsity stays relational, and density goes to the numerical code.

## Keys that keep neighbours close

Flattening a tile into a tuple leaves open which key the tuple gets, and in a store that only appends, the key decides which records end up near each other. I benchmarked several ways of making that choice. The identifiers came from a generator I wrote before UUIDv7 and ULID existed, which grew out of the encoding of space in time from my Time essays. One family of runs flattened hypergraphs. Each hypergraph went into its Levi graph, with an identifier on every node and every hyperedge, and came out as flat text appended line by line. The other family laid grids out along space-filling curves, each curve over a polar and over a Cartesian logical grid.

The literature gives some expectations to compare those runs against. Bongki Moon, H. V. Jagadish, Christos Faloutsos and Joel Saltz showed in 2001 that the Hilbert curve clusters cells better than Z-order, so a box query touches fewer runs of consecutive keys, while Z-order is cheaper to compute because it only interleaves the bits of the coordinates. A Cartesian grid over latitude and longitude has cells that shrink toward the poles, and a polar grid crowds its cells near the centre, so neither gives equal areas everywhere. A random identifier at the front of a key scatters neighbours across the key space, and a key led by the curve position or by time keeps them together.

The pen rule adds one constraint of its own. A key chosen when a record is written stays with that record, since changing it would mean rewriting the record. A change of curve or grid therefore arrives as a new table derived from the old one, the same lens per version that part 1 used for schema change. Both shapes I benchmarked end in the same storage form, an append-only stream of one-dimensional tuples, which is the form every store in this series replicates.

## Arrays in pen

Array stores already write in pen at the level of files. Each write produces a new immutable piece, and a later step decides which pieces count.

TileDB stores an array as a folder of fragments. Its documentation describes a fragment as a "timestamped write" and says that, as in a log-structured merge tree, "all generated files are immutable." A read at a chosen time shows the cells written up to that time, with newer cells taking precedence over older ones. Consolidation compacts many fragments into fewer, and vacuuming removes the fragments that consolidation made redundant. Icechunk does the same for Zarr. It calls itself a "transactional storage engine for tensor / ND-array data", and every committed update produces a new snapshot with its own identifier, while reads use a committed snapshot and stay isolated from concurrent writers. Apache Iceberg and Delta Lake apply the pattern to tables, writing immutable data files and recording each version of the table as a snapshot that lists them.

These systems also show where the commitment goes. Writing a fragment, a chunk or a data file is a monotone act, since a new file adds to the set of files and removes no file. Deciding which files make up the current version of the table is the commitment. Iceberg makes it explicit. Its reliability notes describe optimistic concurrency, in which a writer commits "by atomically swapping the new table metadata file for the existing metadata file", and a writer that loses the race retries against the new state. That compare-and-swap on one pointer performs the same job as a seal. It chooses one version among competing candidates and rules out the others.

Reclaiming space belongs on the absence side too. Expiring old snapshots or vacuuming old fragments is safe only once no reader still needs them and no writer is still building on them, which is a statement that a certain kind of request will not arrive. Tombstones raised the same question in part 2. Keeping the old pieces costs storage. Removing them needs someone with the standing to say that everyone has moved on, whether a retention policy everyone agreed to or a coordinator that tracks readers. Time travel, which these systems advertise as a feature, comes from the decision to postpone that removal.

So the array systems I would have reached for in Bremen now follow the ledger of part 2 at the file level. The pieces accumulate in pen. A version is a sealed selection of pieces. Cleanup is a commitment about absence, made late and on purpose.

## Where SQL needs a signer

Most of SQL's declared constraints are promises about absences. A schema written in pen can still have them, as long as it knows which writes they touch and who signs for those writes.

A `UNIQUE` constraint says that no other row has this value. Two parties inserting the same value at the same time cannot both succeed, and choosing which one wins is the second of Hellerstein's patterns. A value the system generates within a party's own range, such as a random identifier or one prefixed by the party's key, avoids the conflict, which is why the record table above uses identifiers that only one author can produce. A foreign key says that the parent row exists. Inserting a child under an existing parent is safe, and in a pen schema parents are not deleted, so the child stays valid. Removing a parent in a table that allows deletes waits on the absence of children that might still arrive. A `CHECK` on a single row looks only at that row and merges safely. A check across rows, or an SQL assertion over a whole table, can be broken by two writes that are each valid alone. A counter with a lower bound, such as stock that must stay at or above zero, accepts increments freely and needs coordination for decrements, unless the budget is split in advance into escrow shares that each party owns.

Peter Bailis and his coauthors worked through this table of constraints and operations in *Coordination Avoidance in Database Systems* (VLDB 2015), with the test they called invariant confluence. A set of writes can run without coordination exactly when merging any two valid states reached from a common ancestor gives a valid state. *Complete CALM* shows that this test and its own criterion agree. Michael Whittaker and Hellerstein extended it to invariants that hold in segments, which covers escrow, and built a checker that asks a solver whether a declared invariant is closed under merge.

From these pieces a schema-time classifier follows. It reads the declarations of each table and each statement the application can issue, and it sorts every pair into one of two lanes. The pen lane takes inserts with fresh keys, child inserts under parents that cannot be deleted, single-row checks, counter moves away from a bound, and every view built from the monotone operators. The commitment lane takes inserts of chosen unique values, deletes under restrictive foreign keys, cross-row checks and assertions, counter moves toward a bound, and every view that needs ordering, choice or a missing row. Anything the classifier does not recognise goes to the commitment lane, which makes it sound at the price of being cautious. For each statement in the commitment lane the schema then names who signs, whether that is a single owner, a quorum of parties, a witness, or the holder of an escrow share.

`penGuard` already refuses the statements that would break the pen lane outright. The classifier extends the same idea from refusing statements to labelling them, so that a developer reading the schema can see which writes travel freely and which ones wait for a signature.

## Ledgers of tables and tiles

The argument of the three parts comes together here. A table in pen and an array of immutable tiles grow by the same rule, their rows and tiles combine by addition in a semiring, and the operations that need coordination are the ones that order, choose or wait for something absent.

Part 1 described query plans that travel to where the tiles are, with each node running its share and passing partial results along. Monotone plans fit that design without further work, because a partial result from part of the data is already part of the final answer. A plan containing a commitment has to stop at a point where the commitment is made, and the classifier above tells the planner where those points are before the plan leaves. Part 1 also wondered whether array algebra over tiles could ride along on Postgres as an extension, the way pgvector does for vectors. I now expect a better home in the pair that part started from, SQLite and DataFusion. SQLite loads extensions at run time and offers virtual tables, so a tile table can present its tiles as rows to SQL on the device that recorded them. DataFusion lets the program embedding it register its own table providers and functions, so the same tiles and array operators can serve a plan that arrives as Substrait and runs across nodes. The array algebra then lives in two small layers beside the data, one for each engine, and the pen rule holds in both, since tiles are only ever added and a version is a selection of them.

Part 2 described the commitments themselves and who may sign them. This part has shown that SQL, the language most of our records are already written in, falls into the same two lanes once a table is written in pen.

I find it useful that the systems built for very large arrays arrived at immutable fragments and snapshot pointers without needing anyone's theory of collaboration. Their reasons were cheap storage, concurrent writers and readers who want to go back in time, which are close to the reasons Helland gave for accountants. The graph side of this, adjacency matrices over semirings, reachability as repeated multiplication and the GraphBLAS operations, goes to that explainer, with examples small enough to run in SQLite.

## Further reading

For a start on monotonicity and coordination, Hellerstein and Alvaro's *Keeping CALM: When Distributed Consistency Is Easy* (Communications of the ACM, 2020) is short and readable. Martin Kleppmann's *Designing Data-Intensive Applications* covers logs, replication and derived data from an engineer's side. Pat Helland's *Immutability Changes Everything* (CIDR 2015) gives the accountant's case in a few pages. For arrays, the TileDB documentation on fragments, consolidation and time travel explains an immutable array store in plain terms.

Going deeper, Hellerstein's *Complete CALM* (arXiv 2602.09435, CIDR 2027) states the criterion this essay leans on. Green, Karvounarakis and Tannen's *Provenance Semirings* (PODS 2007) defines K-relations. The DBSP paper by Budiu and coauthors (PVLDB 16(7), 2023) builds incremental view maintenance on Z-sets. Bailis and coauthors' *Coordination Avoidance in Database Systems* (PVLDB 8(3), 2015) gives the table of constraints and operations behind the classifier. Abo Khamis, Ngo and Rudra's *FAQ: Questions Asked Frequently* (PODS 2016) and Hutchison, Howe and Suciu's *LaraDB* (BeyondMR 2017) unify relational and array computation from two directions. Kepner and Jananthan's *Mathematics of Big Data* (MIT Press, 2018) connects associative arrays to spreadsheets, databases and graphs.

## References

Abo Khamis, M., Ngo, H. Q. and Rudra, A. FAQ: Questions Asked Frequently. PODS 2016. <https://arxiv.org/abs/1504.04044>

Alvaro, P., Conway, N., Hellerstein, J. M. and Marczak, W. R. Consistency Analysis in Bloom: a CALM and Collected Approach. CIDR 2011.

Bailis, P., Fekete, A., Franklin, M. J., Ghodsi, A., Hellerstein, J. M. and Stoica, I. Coordination Avoidance in Database Systems. PVLDB 8(3), 2015. <https://arxiv.org/abs/1402.2237>

Baumann, P. A Database Array Algebra for Spatio-Temporal Data and Beyond. NGITS 1999. (verify)

Budiu, M., Chajed, T., McSherry, F., Ryzhyk, L. and Tannen, V. DBSP: Automatic Incremental View Maintenance for Rich Query Languages. PVLDB 16(7), 2023, 1601–1614. <https://www.vldb.org/pvldb/vol16/p1601-budiu.pdf>

Green, T. J., Karvounarakis, G. and Tannen, V. Provenance Semirings. PODS 2007.

Helland, P. Immutability Changes Everything. CIDR 2015.

Hellerstein, J. M. Complete CALM. arXiv 2602.09435, v6, 1 December 2026, to appear at CIDR 2027.

Hellerstein, J. M. and Alvaro, P. Keeping CALM: When Distributed Consistency Is Easy. Communications of the ACM 63(9), 2020.

Hutchison, D., Howe, B. and Suciu, D. LaraDB: A Minimalist Kernel for Linear and Relational Algebra Computation. BeyondMR 2017. <https://arxiv.org/abs/1703.07342>

Hutchison, D., Howe, B. and Suciu, D. Lara: A Key-Value Algebra underlying Arrays and Relations. arXiv 1604.03607, 2016.

Apache Iceberg. Reliability. <https://iceberg.apache.org/docs/1.7.2/reliability>

Icechunk README. <https://github.com/earth-mover/icechunk> (verify)

ISO/IEC 9075-15:2019, Information technology, Database languages, SQL, Part 15: Multi-dimensional arrays (SQL/MDA). <https://www.iso.org/standard/67382.html>

Joglekar, M., Puttagunta, R. and Ré, C. AJAR: Aggregations and Joins over Annotated Relations. PODS 2016. <https://arxiv.org/abs/1508.07532>

Kepner, J. and Jananthan, H. Mathematics of Big Data: Spreadsheets, Databases, Matrices, and Graphs. MIT Press, 2018.

Moon, B., Jagadish, H. V., Faloutsos, C. and Saltz, J. H. Analysis of the Clustering Properties of the Hilbert Space-Filling Curve. IEEE Transactions on Knowledge and Data Engineering 13(1), 2001.

TileDB. Fragments. <https://documentation.cloud.tiledb.com/academy/structure/arrays/foundation/key-concepts/storage/fragments/index.html>

Whittaker, M. and Hellerstein, J. M. Interactive Checks for Coordination Avoidance. PVLDB 12(1), 2018.
