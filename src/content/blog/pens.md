---
title: "Pens Without Erasers"
date: "2026-12-13T12:44:07.476Z"
cover: "../../assets/blog/88c2b59b-c19b-4f74-9bda-800fb30c4206.png"
---

We learn to write with pencils and erasers, and we grow up to find that pens without erasers are fine. As a civilization, I think we are growing up towards immutable records.

[Part 1](/blog/databases) of this series followed my data work from array tiles in Bremen to category-theoretic databases, and it ended on a line I had borrowed from Pat Helland about accountants who keep their books without erasers. This part follows that line from reads into writes. Part 1 asked which facts need coordination. Here I ask which writes need it, what a ledger written in pen does to deletes, counters and corrections, and who has to sign when something has to be ruled out for good.

The argument comes down to one claim. Records written in pen converge on every machine, and only a step that depends on an absence needs someone to sign for it. Joseph Hellerstein's *Complete CALM* paper, written for CIDR 2027, gave me the cleanest statement of that claim I have found, and most of what follows leans on it.

A note on reading this. The essay is dense in its middle, from "Stay in your lane" to "Seals, witnesses and apologies", where it works through results from distributed systems and database theory. I assume you know what a database transaction is and roughly what replication means. I do not assume you have read the papers. Each section opens with its point in plain words before the machinery, and the further reading at the end is split into a starting tier and a deeper tier for every topic. If you only want the thread, the first paragraph of each section and the table near the end carry it.

## Pencils and erasers

A pencil lets you overwrite. In a program the pencil is assignment, `x = 5` and later `x = 7`, and the earlier value is gone unless someone kept a copy. A pen lets you add. A correction in pen is a new line that refers to the old one, and both stay on the page.

Pat Helland, who has spent his career building transaction systems at Tandem, Microsoft, Amazon and Salesforce, put the accountant's version in his 2015 paper *Immutability Changes Everything*: "Accountants don't use erasers or they go to jail. All entries in a ledger remain in the ledger. Corrections can be made but only by making new entries in the ledger." In the same section he describes what a database is once you take that seriously. "The truth is the log. The database is a cache of a subset of the log."

Hellerstein and Peter Alvaro reach the same place from the other side in *Keeping CALM* (2020). They write that "Bare assignment ... is a nonmonotonic programming construct", because an answer computed from a prefix of assignments may have to be taken back when the next assignment arrives. An immutable variable, by contrast, goes from undefined to its final value once and stays there.

My socioware essay, [Collaborative Systems in the Age of Codes and Weights](/blog/socioware), already gave each party a log of signed entries that grows only by appending. The SDK I am writing for MACER and MAVEN gives that log a type, `PenLog`. Its only writes are `append` and `merge`, and each returns a new log that contains every record of the old one, so the type offers no way to overwrite or remove. Merging is set union by record id, which makes it commutative, associative and idempotent, and two parties who merge each other's logs in any order end up with the same records. A record that arrives again under an id the log already has changes nothing, and a different record under that id is refused. A companion check, `penGuard`, applies the same rule to a SQL store by refusing `UPDATE`, `DELETE` and `REPLACE` statements. When I say pen in the rest of this essay I mean a log with these properties, and the question is what can be computed from such logs without anyone waiting for anyone, and what cannot.

## Entries accumulate, balances move

The ledger only grows, while the balance computed from it can go down. That difference, between a record that accumulates and a view that can shrink, is where coordination comes back in.

Hellerstein made the point in a 2010 paper, *The Declarative Imperative*, which first put forward what became the CALM conjecture. He wrote that "general ledger entries (debits and credits) accumulate monotonically, but account balance computation is nonmonotonic". A debit arriving late never removes a credit from the ledger. It can turn a positive balance negative, though, and anyone who acted on the positive balance acted on something that later stopped being true. Accountants, it seems, worked out monotonicity some centuries before computer science gave it a name.

Monotone has a precise meaning here. A computation is monotone when more input can only add to its output, never take something away. Collecting ledger entries is monotone. Saying "the balance is at least zero" is not, because a later entry can falsify it.

In *Collaboration Is Composition*, the paper behind my socioware essay, each party runs a Mealy machine over its log, a state machine that reads records one at a time and emits outputs. The log only grows. The machine's state over it is where a balance, a tally or a decision lives, and that state is where the non-monotone reads appear. Separating the two shows where to look for the expensive parts of a system.

## Stay in your lane

CALM settles which computations can run on many machines without waiting. Coordination works like a stop light at an intersection, and a monotone program is an overpass that removes the intersection.

Section 1.2 of *Keeping CALM* is called "Stay in Your Lane: The Perfect Freeway". Rush hour is slow because drivers coordinate through lights, signals and eye contact, and every delay propagates back to the cars behind. Hellerstein and Alvaro point out that much of this coordination is incidental to a design choice, since "an overpass or tunnel removes the intersection entirely." Their theorem says when an overpass exists. "A program has a consistent, coordination-free distributed implementation if and only if it is monotonic."

Their example is a pair of graph problems that look nearly identical. A deadlock detector looks for cycles in a graph of transactions waiting on each other, with edges spread across machines. A cycle found from some of the edges stays a cycle when more edges arrive, so each machine can declare a deadlock as soon as it sees one. A garbage collector looks for objects that no path reaches, and a path can always turn up later. In their words, "a machine must ensure that it has heard everything there is to hear before it declares an object unreachable." Finding a path is monotone. Proving there is none depends on an absence, and absences need coordination.

Optimystic, a peer-to-peer database from the [GotChoices](https://github.com/gotchoices) projects, puts this line into its storage engine. It reads a table's declarations and sorts each write into a convergent lane, for writes that can replay in any order, or a serializable lane, for writes that need an agreed order. I described its lanes in part 1. From here on I talk about replicated logs in general.

*Complete CALM* extends the theorem in two directions that matter for this essay. The original proof by Tom Ameloot and colleagues covered Datalog programs running on networks of relational transducers. Hellerstein's new paper states the result for any I/O specification, a table that lists, for every input, every output a system may produce, with an order on inputs (more input extends less) and an order on outputs (a later output says at least as much as an earlier one). Theorem 1 says that "the runs of a functional I/O specification are consistent if and only if the spec is monotone", for any function between ordered domains. Theorem 2 covers specifications that allow several outputs for one input, such as leader election or transaction scheduling. There the test is what he calls Lifted Monotonicity, which asks that outputs still have an extension as input grows and that any finite set of outputs allowed at one input have a common extension. It can be checked on pairs of rows of the table, without running anything.

The paper also says what coordination is for, which the earlier work left open. "A decision is fateful when it commits us: it rules out a possibility that no remaining alternative subsumes." Hellerstein calls such a decision a commitment, and coordination mechanisms such as locks and consensus exist to enforce commitments. Choosing a winner between two candidates is fateful, since nothing remaining covers the loser having won. So is closing the polls, which in his words rules "out every row with a late ballot." I find this the most useful sentence in the paper for my own work. My prelude, [What We Keep Or Seal](/blog/prelude), called the step that closes a set of records a seal. Closing a set rules out every record that might have joined it later, and no remaining alternative covers such a record having been admitted, so a seal meets Hellerstein's definition of a commitment.

## Graphs as matrices over semirings

The deadlock and garbage examples are both questions about graphs, and graphs can be written as matrices. Once they are, the same small set of operations answers many graph questions, and the choice of arithmetic picks which question.

An adjacency matrix has a row and a column for every node and an entry wherever an edge joins two nodes. Multiplying a vector of "where I am" by that matrix gives "where I can be after one more step". The GraphBLAS standard, set out by Jeremy Kepner and colleagues, builds graph algorithms from exactly this step. What changes between algorithms is the semiring, the pair of operations used for "add" and "multiply". With or and and over booleans, repeated steps compute reachability. With min and plus over distances, they compute shortest paths. With max and min, they find the widest bottleneck, and with ordinary plus and times they count paths. Part 1 used the same idea for relations, following Todd Green, Grigoris Karvounarakis and Val Tannen's 2007 paper on provenance semirings, where a join followed by a projection multiplies matrices and the semiring decides whether the tuples carry counts, probabilities or a record of where they came from.

Transitive closure, the repeated step until nothing new appears, is recursion in SQL and in Datalog. *Keeping CALM* lists the monotone operators of relational algebra as "selection, projection, intersection, join and transitive closure", with set difference as the one that is not. So reachability is monotone by the paper's own list, and a machine can report a path the moment it finds one. Anything that asks for a path to be absent, such as "this object is garbage" or "no route avoids the failed link", needs every edge first.

The semiring view also explains why provenance survives a query. A semiring homomorphism commutes with joins and unions, so you can compute with provenance terms and translate them into counts, trust scores or yes and no afterwards, and get the same answer as translating first. In *Collaboration Is Composition* I used that property for accepting derived facts, with each observer mapping provenance into a semiring of its own choosing. *Complete CALM* names a related open direction, Determination Provenance, in which an output is explained by the inputs and the commitments a run made. I plan a separate explainer on graphs as matrices, with worked examples, as a follow-up to this essay.

## Writes against declared constraints

CALM speaks about programs. Databases also declare constraints, such as unique keys and foreign keys, and the question for a write is whether two copies that each obey the constraints still obey them once merged.

Peter Bailis and his coauthors at Berkeley called this property invariant confluence in their 2015 VLDB paper *Coordination Avoidance in Database Systems*. A set of transactions is invariant confluent when any two valid states reachable from a common ancestor merge into a valid state. If so, replicas can accept those transactions independently and merge later. If not, some of them need coordination. Their Table 2 works through common pairs of constraint and operation. A per-row check, such as a column that must not be null, merges safely. A unique value that a user chooses does not, since two replicas can each accept the same name. A unique value the system chooses from a range that belongs to one replica does merge safely. Inserting a child row under a foreign key merges, while deleting a parent row without cascading does not. An increment under a lower bound merges, and a decrement under it does not.

Hellerstein's paper shows that this is the same test as CALM. Proposition 11 states that "T is invariant confluent if and only if SI satisfies Lifted Monotonicity", where SI is the specification built from Bailis's model, with transaction histories as inputs and valid database states as outputs. The unique-ID failure appears as a set of outputs at one input with no common extension. Two replicas each create an employee with ID 7, each valid on its own, and no valid state contains both. Hellerstein lists the ways out. "A system must reserve IDs, reject one creation, or weaken the invariant."

Reads, writes against invariants, and queries over replicated data types now fall under a single test. I care about that because my essay [Specs as Laws](/blog/specs-as-laws) asked for specifications written as quantified invariants that a test generator can attack. A declared constraint is such an invariant, and Lifted Monotonicity says which of them the system can uphold without anyone waiting.

## Replay that keeps its promises

Many replicated logs merge by replay. Every replica collects the same set of entries, sorts them in a deterministic order, such as by a hybrid logical clock, and applies them. Replay always converges, since every replica runs the same entries in the same order. The harder question is whether replay can skip a write that a replica already reported as committed.

Three cases show how it can. A child row is inserted on one replica while its parent is deleted on another. If the delete sorts first, replay finds no parent and skips the child, though the replica that accepted the child told its user the write succeeded. A table declares `check (start < end)`, and two replicas update `start` and `end` separately, each valid alone. If the merge resolves each column on its own by last writer, the merged row can combine one replica's `start` with the other's `end` and break the check, or replay rejects one of the writes. A unique column receives values from the system, fresh on each replica. That case is safe, and it is safe for the reason Bailis gives for system-chosen keys.

*Complete CALM* gives these cases a name. Telling a user "committed" is an output. If replay can later drop the write, the output was emitted without the commitment it needed, and two replicas can now tell two users incompatible things. Hellerstein's Lemma 2 states the general rule, that the runs of a specification are consistent "if and only if no output event of any run applies a commitment." A replicated log that reports commits before replay settles them has to either show that the writes it accepts this way are lifted monotone, or route the rest through something that makes the commitment first.

Hellerstein also explains the usual fix, which puzzled me for a while. A consensus log in front of a replicated store is non-monotone, since two concurrent commands can be appended in either order. He writes, "In essence, the standard solution to non-monotonicity is more non-monotonicity!" His answer is that the store is monotone on what the log offers, because a log fixes the order and a longer log only extends the store's answers. The log makes every commitment, the store needs none, and "the consensus log is a tight guard". Locks inside such a store are pure overhead.

## Corrections as new entries

In pen, a delete is a new entry that marks an old one as removed, a tombstone. Tombstones are monotone. What is not monotone is reclaiming the space they hold, or acting as if a deleted row never existed.

*Keeping CALM* walks through the Amazon shopping cart from the Dynamo paper. The cart stores adds and deletes as two growing sets, which commute with each other. The trouble is checkout, since "while additions and deletions commute, neither operation commutes with checkout". A checkout that arrives before some updates loses them. A later design sends checkout with a list of the update ids the client has seen, and replicas wait until they have all of them. Checkout stops depending on an absence once it names exactly what it covers.

Cascading deletes behave the same way. If deleting a parent always deletes its children, then a child insert and a parent delete give the same result in either order, with no child left. Bailis lists cascading delete as safe for that reason. With `RESTRICT`, the order decides which write fails, and the two replicas can disagree about which one did.

Garbage collection of tombstones is the coordination that remains. Every replica has to agree that no one will refer to the tombstoned entry again, which is the absence from the deadlock and garbage pair. Hellerstein and Alvaro's advice is to move it off the critical path, so that a background task does it on a rolling basis while users continue working. In the socioware substrate a retraction is a signed entry like any other, and the question of when its predecessor can be forgotten is a separate, slower decision.

## Counters, stock and escrow

A counter that only goes up is monotone. A stock level that must stay at or above zero is not, because a decrement on one replica and a decrement on another can each look fine and together overdraw it. Coordination can be limited to the moments near the bound.

Bailis's table already splits the counter case. Under a lower bound, increments merge safely and decrements do not, and under an upper bound the reverse holds. Patrick O'Neil's escrow method from 1986 gives a way through. Put part of the value in escrow for each replica, and a replica can decrement freely within its share. Michael Whittaker and Hellerstein generalized this in *Interactive Checks for Coordination Avoidance* (2019, extended 2020) as segmented invariant confluence. They "divide the set of invariant-satisfying states into segments, with a restricted set of transactions allowed in each segment", so replicas work without coordination inside a segment and coordinate only to cross from one segment to the next.

*Complete CALM* adds a frame I find clearer than escrow alone. Some commitments belong to one participant, and a choice with a single owner needs no coordination with anyone. Hellerstein's example is a voter. Choosing a ballot rules out the other ballot, so it is a commitment, "but it is a single-voter commitment involving no communication, so the voter can make it and emit its ballot during a partition." Escrow works because it turns one shared bound into many owned shares. A clinic's medicine stock or a schedule's open appointment slots can be split the same way, with each desk owning a share until it runs low and has to ask for more.

## Seals, witnesses and apologies

Once the monotone parts run on their own and the owned choices are assigned, a short list of steps remains, each of which depends on something being absent or decided. Someone has to pay for them, with a co-signature, a witness, a sequencer or an apology.

Hellerstein names three patterns of non-monotone output that recur across the literature. There are "outputs that order concurrent events", such as serial schedules and total-order broadcast. There are "outputs that choose a proper subset of competing values", such as consensus, leader election and unique IDs. And there are "outputs that block an input before it arrives", such as closing the polls or announcing a final tally. Each corresponds to a kind of seal from my prelude. An ordering seal says which came first. A choosing seal says which claim won. A closing seal says that nothing more will be accepted.

Two-phase commit is a useful test of the idea. In Hellerstein's account, "Two-phase commit adds no further commitment." Each participant's vote reports a commitment it already made, and the coordinator only checks whether the votes agree, which is monotone. The fateful step appears when the coordinator gives up waiting. "If the coordinator instead aborts on timeout before the last vote arrives, that abort applies another commitment, like closing the polls."

Not every commitment has to be enforced up front. *Keeping CALM* describes a shop that lets you buy an item without checking stock across systems, and when the item turns out to be gone, sends an apology and a coupon. As they note, "a coupon is not a clear mathematical inverse of any action in the original program". Helland and Dave Campbell wrote about this pattern as memories, guesses and apologies. An apology works the way a correction in pen does. It is a new entry that refers to the earlier one and admits that it went wrong, and the earlier entry stays in the log.

Hellerstein and Alvaro also observe that "coordination does not remove non-determinism, it controls non-determinism across the system." A consensus protocol makes every replica agree on one outcome in a given run. It does not make the outcome the only one possible, and someone chose the protocol, the quorum and the timeout. In part 1 a political reader asked where trust lies in all of this. I would argue it lies with whoever holds the seal, and that coordination mechanisms move that question around without settling it. A witness, a court or a chair with standing is still a person or an institution that others have to accept.

## Checking at schema time

A database can find many of these cases before any write happens, by reading its own declarations. The safe default is strict, so anything a checker cannot recognise goes to the coordinated path.

Bailis's paper already describes such a checker. It looks at each pair of declared invariant and operation, marks known safe pairs as safe, and treats anything unrecognised as unsafe "for soundness (but not completeness)". Whittaker and Hellerstein's tool, Lucy, goes further. It checks invariant closure with an SMT solver and, where the check fails only because of states the application can never reach, asks the user to rule those states out. Their prototype handled foreign keys, escrow transactions, an auction and the TPC-C benchmark in under half a second.

*Complete CALM* adds a caution about evidence. Testing on bounded inputs can find two executions that violate Lifted Monotonicity, and that is enough to show a problem. "Testing cannot show that Lifted Monotonicity holds, since that is a claim about every input." A proof can, using the invariants and refinement mappings that verification work already relies on. Hellerstein ends his discussion by suggesting specification languages like Lean as "a narrow waist in the agentic coding pipeline", a place where generated code meets a checkable contract. That is close to what I asked for in Specs as Laws, and to how I checked the bisimulation and convergence results in *Collaboration Is Composition* in Lean 4.

Part 1 described lenses whose laws an engine can check when a schema is deployed. A lane checker belongs beside them. A schema says what each table promises, the checker says which writes can be accepted without waiting, and anything left over is a commitment that needs an owner or a seal.

## Growing up toward pen

Helland's argument for immutability rests partly on cost. Storage became cheap enough that we no longer have to overwrite in order to save space, so records can stay as they were written and readers can compute what they need from them. Versions are immutable too, as he points out, so even a schema change can be a new record with a lens over the old one.

The step from pencil to pen asks something of the people involved as well. A mistake in pen cannot be hidden, only corrected in the open, and the correction stays beside the mistake. I find that a reasonable price for records that every party can store and check without asking anyone's permission. The steps that still need a signature are few, and each of them is visible. In part 1 I ended on an observer who explores the universe through its own fibre of signed records. The records that observer has are written in pen, and the commitments it accepts from others are the places where it has agreed to trust someone.

## The writes side by side

| Write | What decides it | Who pays for coordination |
| --- | --- | --- |
| Append a signed record with a fresh key | Monotone | No coordination |
| Find a path, a cycle or a match | Monotone (transitive closure) | No coordination |
| Insert a child under a parent that is only deleted by cascade | Invariant confluent | No coordination |
| Increment under a lower bound | Invariant confluent | No coordination |
| Cast one's own ballot, spend one's own share | Single-owner commitment | The owner alone |
| Decrement stock under a lower bound | Segmented, escrow | A replica's share, then coordination near the bound |
| Report a write as committed before replay settles it | Commitment if replay can drop it | A sequencer or a tight guard in front |
| Claim a user-chosen unique name | Choosing among competing values | A sequencer or a co-signature |
| Delete a parent under `RESTRICT` | Ordering concurrent events | A sequencer or a co-signature |
| Reclaim tombstones, collect garbage | Depends on an absence | Background agreement off the critical path |
| Declare that no objection remains open, close the polls | Blocking input before it arrives | A witness or a chair with standing |

## Further reading

The first entry under each topic is a starting point, and the second is for readers who want the details. A few links point to mirrors of papers, and the papers themselves are listed in the references.

- CALM. Start with Adrian Colyer's [summary of Keeping CALM](https://blog.acolyer.org/2019/03/06/keeping-calm-when-distributed-consistency-is-easy/) on The Morning Paper, or Peter Alvaro's talk [I See What You Mean](https://thestrangeloop.com/2015/i-see-what-you-mean.html) (Strange Loop 2015). Then read [Keeping CALM](https://arxiv.org/abs/1901.01930) itself, which is short and readable.
- Complete CALM. No introduction exists yet, so read Keeping CALM first. Then [Complete CALM](https://arxiv.org/abs/2602.09435), whose election example in section 2 carries most of the ideas.
- Immutability. Helland's [Immutability Changes Everything](https://queue.acm.org/detail.cfm?id=2884038) in ACM Queue works for both tiers.
- Logs. Martin Kleppmann's [Using logs to build a solid data infrastructure](https://martin.kleppmann.com/2015/05/27/logs-for-data-infrastructure.html), then Jay Kreps's [The Log](https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying).
- Invariant confluence. Colyer's [summary of Coordination Avoidance](https://blog.acolyer.org/2015/03/19/coordination-avoidance-in-database-systems/), then the [extended paper](https://arxiv.org/abs/1402.2237) with its full table.
- Escrow and segments. Colyer's [summary of Interactive Checks](https://blog.acolyer.org/2019/08/28/interactive-checks-for-coordination-avoidance/), then Whittaker and Hellerstein's [journal version](https://mwhittaker.github.io/publications/iconfluence_vldbj2020.pdf) and O'Neil's [Escrow Transactional Method](https://www.cs.umb.edu/~poneil/EscrowTM.pdf).
- CRDTs. Jake Lazaroff's [interactive introduction](https://jakelazaroff.com/words/an-interactive-intro-to-crdts/), then Kleppmann's [CRDTs: The Hard Parts](https://martin.kleppmann.com/2020/07/06/crdt-hard-parts-hydra.html).
- CAP. Kleppmann's [Please stop calling databases CP or AP](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html), then his [Critique of the CAP Theorem](https://arxiv.org/abs/1509.05393).
- Datalog and Bloom. Colyer's [summary of Bloom](https://blog.acolyer.org/2015/03/16/consistency-analysis-in-bloom-a-calm-and-collected-approach/), then the [Bloom paper](https://dsf.berkeley.edu/papers/cidr11-bloom.pdf).
- Graphs as matrices. The [python-graphblas primer](https://python-graphblas.readthedocs.io/en/stable/getting_started/primer.html), then Kepner and colleagues' [Mathematical Foundations of the GraphBLAS](https://arxiv.org/abs/1606.05790).
- Provenance semirings. The [UW CSE 544 lecture slides](https://courses.cs.washington.edu/courses/cse544/13sp/lectures/lecture19-provenance.pdf), then Green, Karvounarakis and Tannen's [paper](https://www.cs.ucdavis.edu/~green/papers/pods07.pdf).

## References

- Alvaro, P., Conway, N., Hellerstein, J. M., Marczak, W. R. Consistency Analysis in Bloom: a CALM and Collected Approach. CIDR 2011.
- Bailis, P., Fekete, A., Franklin, M. J., Ghodsi, A., Hellerstein, J. M., Stoica, I. Coordination Avoidance in Database Systems. PVLDB 8(3), 2015. Extended version, arXiv 1402.2237.
- Green, T. J., Karvounarakis, G., Tannen, V. Provenance Semirings. PODS 2007.
- Helland, P. Immutability Changes Everything. CIDR 2015.
- Hellerstein, J. M. The Declarative Imperative: Experiences and Conjectures in Distributed Logic. SIGMOD Record 39(1), 2010.
- Hellerstein, J. M. Complete CALM: A Unified Criterion for Coordination. arXiv 2602.09435v6, 2026. CIDR 2027.
- Hellerstein, J. M., Alvaro, P. Keeping CALM: When Distributed Consistency Is Easy. Communications of the ACM 63(9), 2020. arXiv 1901.01930.
- Kepner, J., et al. Mathematical Foundations of the GraphBLAS. IEEE HPEC 2016. arXiv 1606.05790.
- O'Neil, P. E. The Escrow Transactional Method. ACM TODS 11(4), 1986.
- Whittaker, M., Hellerstein, J. M. Interactive Checks for Coordination Avoidance. PVLDB 12(1), 2018; extended version in The VLDB Journal, 2020.
