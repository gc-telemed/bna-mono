---
title: "The hidden geometry of absence"
date: "2026-12-21T10:18:11.609Z"
---

*When people work together without a central server, most of what they record can be shared and checked with nobody in charge. The exception is any fact that depends on something not being there. Two new papers show where that exception lies, and why it is where some kind of authority is needed.*

## A nurse at two in the morning

Picture a clinic where a family and its doctors keep a diabetic patient's records together. At two in the morning the night nurse looks at what has reached her screen. The glucose meter signed a reading of 7.2 at ten past ten the previous evening. The lab's results from Tuesday are in. The latest prescription she can see says ten units.

Some of this will stay true whatever arrives next. The meter took that reading, and nothing that comes later can undo it. If the lab sends a correction, that is a new record, and the original result was still reported. Logicians call facts like these monotone: learning more never forces you to take them back.

The dose is different. "The current dose is ten units" depends on the prescription the nurse can see, and also on there being no newer one. The day doctor might have signed a new prescription at nine in the evening on a laptop that hasn't synced yet. The nurse can be careful and competent and still give the wrong dose, because nothing in her own records can show that a record is missing.

Risav Karna's two papers, *Collaboration Is Composition* and *What Absence Costs*, turn this problem into a precise statement. The first models collaborations like this one as machines wired together, with its results checked in the Lean 4 proof assistant. The second, whose core results are also proved in Lean, asks what those results mean for social facts such as decisions, licenses and prescriptions. The papers don't claim new mathematics. They apply known results from category theory and distributed systems to a model of how such a system is actually built, and check that the results hold.

## Parties as machines

The first paper starts by taking the server away. Each party (a patient, a lab, a clinic, a family) is a *unit* that acts through one box, a Mealy machine. A signed record goes in. The box updates its state and sends out signed records of its own. The boxes are append-only, so nothing gets edited or deleted. A correction or retraction is a new record that points back at an old one.

Boxes are connected through mailboxes. A mailbox is a Moore machine, whose output depends only on what is already in it, so every wire carries a one-step delay. That delay is what makes feedback loops safe. Wire a group of boxes together this way and the group behaves like one larger box, which can itself be wired into a bigger collaboration.

The paper also proves a congruence result (Theorem 24). If you replace one box with another that behaves the same from the outside (a *bisimilar* box), the whole collaboration behaves the same too, under every delivery schedule. In practice, two implementations of the same party can be swapped without anyone else noticing.

Real networks change shape. People pair up, revoke access and bring in new parties. To handle wiring that changes while it runs, the paper uses polynomial functors in the category $\mathbf{Poly}$. Each unit's interface is a polynomial:

$$
p = \sum_{I \in p(1)} y^{p[I]}
$$

Here $p(1)$ is the set of *positions*, which are the unit's standing pairings and the envelopes it is holding for others. For each position $I$, $p[I]$ is the set of *directions*: the batches of incoming envelopes the unit accepts there.

A routing map between polynomials works in two directions. Going forward, it shows the outside world the group's external pairings and outgoing mail. Going backward, it reads the current pairings off the positions and uses them to decide which envelopes go to whom. Routing maps compose as groups nest inside larger groups (Theorem 13). The paper also holds the pairings in a registry, a coalgebra in Shapiro and Spivak's category of dynamic organizations, $\mathbf{Org}$, where it supplies the identity and composition that $\mathbf{Org}$ asks for (Proposition 15). The two versions differ in one way the paper points out: the registry routes along pairings from one round earlier, so right after a revocation it can still deliver along a pairing that no longer stands.

The wiring carries meaning as well. In the paper's health-care case study, a family in Kathmandu helps pay for a mother's diabetes care while her son works abroad. There is no wire from her lab to her clinic, so a result can reach the clinic only by passing through her box first. Her consent is enforced by how the network is wired.

## Where order stops mattering

Once the boxes are wired, messages can arrive late, out of order or more than once. The CALM theorem (Consistency As Logical Monotonicity), a result from distributed-systems research, says when that doesn't matter: a program can give consistent answers without its machines stopping to agree exactly when it is monotone.

Karna proves a form of the theorem for networks of append-only boxes (Theorem 26). Roughly, a box is monotone when what it sends out depends only on which records it holds, and holding more records never means it should have sent less. Suppose every box is monotone and delivery is fair, meaning every waiting message eventually arrives, with any delays and duplicates. Then, with finitely many units and records, every log ends up at the same least fixed point, $\mu F$. The order of delivery makes no difference and no orchestrator is needed. With infinitely many units, each unit still settles on its own part of $\mu F$, though the network as a whole may never go quiet (Proposition 27).

This breaks down as soon as a step depends on something being absent. Proposition 28 looks at a box that sends an approval $o$ when it holds a trigger record $t$, such as a proposal, and doesn't hold a blocking record $x$, such as an objection or a revocation. If $t$ and $x$ are both waiting in the box's mailboxes, two fair schedules can disagree. One delivers $t$ first and the approval goes out. The other delivers $x$ first and the approval never does.

## Two kinds of social fact

*What Absence Costs* carries this result into social ontology, the part of philosophy that asks how things like money, licenses, marriages and decisions come to exist. Insofar as a social fact is fixed by records, it has what Karna calls a *grounding condition*: a condition on the records that says when the fact holds. Every grounding condition is one of two kinds, a result also proved in Lean.

- **Monotone facts** ask only that certain records exist. Three members endorsed the proposal. The meter signed a reading. Anyone who holds those records can settle the fact, in any order, and it never has to be taken back.
- **Absence facts** ask that some record not exist. No objection is open. This prescription is the latest. This license hasn't been revoked. Nobody can settle one of these from their own records, however careful they are, until some coordination has happened.

## Authority without scores

Before getting to how absence is settled, the first paper deals with a quieter question. How do you know who is allowed to say what, without turning people's reputations into a global score?

First, it borrows the idea of propositions as types. A claim kind $\kappa$, such as PayRequest, is a dependent type. Its inhabitants are records from an accountable author whose signatures meet an authority rule, $\text{Auth}_\kappa(\bar{x}, L)$. The rule can depend on pairing records in the log $L$. So a payment request signed only by the patient doesn't count as a valid request until the clinic she is paired with co-signs it. Some claim types are *reserved*, meaning they need at least one signature from a person's key. An agent's key can't provide that, so an AI assistant can draft proposals but can't approve one.

Second, each record has a *grade*. The grade is the set of (role, key) pairs behind the record: its author, plus every accountable co-signer. When the system derives a new fact from several records, it keeps the fact's provenance in $\text{PosBool}[L]$, the semiring of positive Boolean expressions over the records, built from AND and OR with no negation.

$\text{PosBool}[L]$ is the free bounded distributive lattice on $L$, which gives it a universal property. Each observer $m$ supplies a valuation $\nu_m : L \to \mathbb{B}$ saying which records it accepts. That valuation extends in exactly one way to a homomorphism $\hat{\nu}_m : \text{PosBool}[L] \to \mathbb{B}$. So two observers who accept the same records accept the same derived facts. Swapping in a numeric semiring would allow counting, and with it scores. The paper leaves that out on purpose.

## Trust that belongs to someone

If observers can accept different facts, what holds the network together? The paper uses two ideas from category theory.

Trust is modeled as a split fibration. Take the category $\mathbf{Obs}$, whose objects are units and whose arrows follow standing pairings. Over each observer $u$ sits a fiber $T(u)$: the sets of records whose audience includes $u$, ordered by inclusion. Following a pairing $f : v \to u$ gives a reindexing map $f^* : T(u) \to T(v)$ that keeps only the records meant for $v$. Through the Grothendieck construction $\int T \to \mathbf{Obs}$, each observer's trust lives in its own fiber.

The paper is careful about what this shows. The fibration on its own doesn't rule out a global score. In a star-shaped network whose hub shares with everyone, the hub's view reindexes into every other fiber. What keeps rankings private is a design rule that no record ever carries a ranking, and the paper says plainly that no theorem proves it.

Federation works as a sheaf condition (Proposition 36). Suppose units $u_1, \dots, u_n$ hold logs $L_1, \dots, L_n$, each inside its audience $A_i$, and any two of them agree on the records meant for both ($L_i \cap A_j = L_j \cap A_i$). Then the logs glue into exactly one combined set $L = \bigcup_i L_i$, and restricting $L$ to each audience gives back that unit's log. Records are identified by cryptographic hashes, so two logs can't disagree about what a shared record says. They can only disagree about whether one of them has received it yet.

## What a seal costs

Back to the nurse. If absence facts don't settle on their own, how does anything get decided?

Someone spends coordination once, on what the paper calls a *seal*. At a committee meeting the chair asks, "Any objections?" After a pause: "Hearing none, the motion carries." The chair can't know that nobody has an objection. In the philosopher John Searle's terms, the chair is making a status function declaration, declaring that the objections raised so far are the ones that count. Once that seal exists as a signed record, the absence fact ("no objection exists") rests on a positive one ("the motion was sealed"). Adding records can't remove the seal, so the fact is monotone again and can travel through the network without more coordination.

A seal can come from a chair, a court or a registry. It can also come from the people the question concerns, as a joint commitment in Margaret Gilbert's sense. At the clinic, that is a handover. Before she leaves, the day doctor and the night nurse co-sign the set of prescriptions the dose is computed from, and the patient can sign it too. None of them can undo it alone, because reopening it takes a new record signed by the same people. The handover settles the dose as of the handover. Whether a handover is the *latest* one is an absence fact again, so a prescription written afterward is a question for the next handover.

Whoever holds the standing to seal can also misuse it, for example by closing objections early, or by backdating a revocation in what local-first developers call a "duelling administrators" fight. So the second half of *What Absence Costs* writes the rules about who may seal as co-signed records too, following H. L. A. Hart's secondary rules. Changing the rules that define the group needs the co-signature of everyone they bind, and a veto counts only if it states a reason. A governing body is a composite box that signs through one facade, which needs a quorum of its members. Disputes go up a chain of appeal that ends outside the collaboration, at a court or a professional council.

## Conclusion: where to go from here

A central platform holds everyone's records and settles every fact, including the monotone ones that never needed an authority. A global ledger makes every participant agree on every fact. The papers point to a third design. Let monotone facts flow freely, and spend coordination only on the facts that ask for an absence, among the people those facts concern. That still leaves plenty unsettled, and the papers name much of it themselves.

### Open research questions

**From *Collaboration Is Composition*:**

- **Revocation without a central clock.** Revoking a pairing removes a wire, and by Proposition 28 that needs coordination. Key epochs, already used for private circles in the SOMA white paper, are one candidate for giving revocation a monotone form.
- **Making the two pictures of wiring agree.** Today the registry in $\mathbf{Org}$ can deliver along a pairing one round after it was revoked. A registry that routes only along pairings that still stand should close that gap.
- **More of the category theory in Lean.** The multicategory behind Theorem 13 and the dynamic multicategory behind Proposition 15 could be built as full structures in Lean, not only checked through their equations.
- **From one cover to a site.** Gluing is proved for a single cover of audiences. Extending it to a Grothendieck site whose covers come from pairings would give federation a proper sheaf-theoretic home.
- **Grades in the type system.** Quantitative type theory grades variables by a semiring. Grading by sets of signers in the same way could give a type system with accountability built in.
- **Learning the protocol around an agent.** A language model inside a box isn't deterministic, but automata learning could recover the Mealy machine that describes the protocol around it.

**From *What Absence Costs*:**

- **The content of the rules.** The paper says where political choices have to be made, not what they should be: who sits on a panel, what quorum may suspend an office, how long a suspension may take to reach everyone who reads it.
- **The suspension window.** A suspension reaches each reader at a different time, so no arrangement of signatures makes it take effect everywhere at once. How short that window can be made, and what fresh checkpoints cost, is an open design question.
- **Duelling administrators.** Epoch-based arbitration and strong-removal rules settle concurrent revocations in different ways. The paper reads both as seals chosen in advance. Testing which holds up better against a dishonest administrator is a natural next step.
- **Who should judge.** Evidence on whether expert panels or juries of users are seen as more legitimate is still thin, and it matters for how appeal panels get built.
- **Whether a co-signature is a joint commitment.** The paper offers a co-signed seal as a sufficient reading of Gilbert's joint commitment and leaves open whether every joint action needs one.

### Recommended reading

All of these are cited in the two papers.

**The papers and their proofs**

- Risav Karna. *Collaboration Is Composition: Mealy Machines over Signed Records in Poly and Org.* Preprint, Zenodo, 2026.
- Risav Karna. *What Absence Costs.* Preprint, 2026.
- Risav Karna. *cosys: packages and Lean 4 proofs for Collaboration Is Composition.* Zenodo, release proofs-v1.0.0, 2026. <https://doi.org/10.5281/zenodo.24026063>
- Risav Karna. *Lean 4 proofs for What Absence Costs.* Zenodo, release proofs-v1.1.0, 2026.

**Where to start on consistency without coordination**

- Joseph M. Hellerstein and Peter Alvaro. "Keeping CALM: When distributed consistency is easy." *Communications of the ACM* 63(9), 2020. The most readable introduction to the CALM theorem. <https://doi.org/10.1145/3369736>
- Martin Kleppmann, Adam Wiggins, Peter van Hardenberg and Mark McGranaghan. "Local-first software: You own your data, in spite of the cloud." *Onward! 2019*. <https://doi.org/10.1145/3359591.3359737>
- Marc Shapiro, Nuno Preguiça, Carlos Baquero and Marek Zawirski. "Conflict-free replicated data types." *SSS 2011*. <https://doi.org/10.1007/978-3-642-24550-3_29>
- Joseph M. Hellerstein. "Complete CALM: A unified criterion for coordination." arXiv:2602.09435, 2026.
- Tom J. Ameloot, Frank Neven and Jan Van den Bussche. "Relational transducers for declarative networking." *Journal of the ACM* 60(2), 2013. The formal proof of the original CALM conjecture. <https://doi.org/10.1145/2450142.2450151>

**Category theory for systems**

- Nelson Niu and David I. Spivak. *Polynomial Functors: A Mathematical Theory of Interaction.* Cambridge University Press, 2025. <https://doi.org/10.1017/9781009576734>
- David Jaz Myers. *Categorical Systems Theory.* Book draft, 2023. <https://www.davidjaz.com/Papers/DynamicalBook.pdf>
- Brandon T. Shapiro and David I. Spivak. "Dynamic operads, dynamic categories: From deep learning to prediction markets." *ACT 2022*. <https://doi.org/10.4204/EPTCS.380.11>
- J. J. M. M. Rutten. "Universal coalgebra: A theory of systems." *Theoretical Computer Science* 249(1), 2000. <https://doi.org/10.1016/S0304-3975(00)00056-6>
- Philip Wadler. "Propositions as types." *Communications of the ACM* 58(12), 2015. <https://doi.org/10.1145/2699407>
- Todd J. Green, Grigoris Karvounarakis and Val Tannen. "Provenance semirings." *PODS 2007*. <https://doi.org/10.1145/1265530.1265535>

**Social ontology and institutions**

- John R. Searle. *Making the Social World: The Structure of Human Civilization.* Oxford University Press, 2010.
- Margaret Gilbert. *Joint Commitment: How We Make the Social World.* Oxford University Press, 2013.
- Maurizio Ferraris. *Documentality: Why It Is Necessary to Leave Traces.* Fordham University Press, 2013.
- Brian Epstein. *The Ant Trap: Rebuilding the Foundations of the Social Sciences.* Oxford University Press, 2015.
- H. L. A. Hart. *The Concept of Law.* Oxford University Press, 3rd edition, 2012.
- Elinor Ostrom. *Governing the Commons: The Evolution of Institutions for Collective Action.* Cambridge University Press, 1990.

**Governance of online and peer-to-peer groups**

- Nathan Schneider. *Governable Spaces: Democratic Design for Online Life.* University of California Press, 2024.
- K. Dougal. "ERA: Epoch-resolved arbitration for duelling admins in group management CRDTs." *PaPoC '26*. arXiv:2601.22963.
- Robert A. Kowalski. "The treatment of negation in logic programs for representing legislation." *ICAIL '89*. An early version of the idea of a seal, for laws written as programs.
