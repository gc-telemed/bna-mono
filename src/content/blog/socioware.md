---
title: "Collaborative Systems in the Age of Codes and Weights"
date: "2026-11-17T20:55:03.182Z"
cover: "../../assets/blog/1dd5e176-b72e-4a00-a4f5-75c5e976c2c0.png"
---

Let's hand down a triangle.

Somebody, long before anyone thought to write down their name, saw why the angles of a triangle add up to two right angles. They showed a student. The student wrote it down, and the students of that student's students learned the theorem without seeing what the first person saw. Some two and a half thousand years later every schoolchild "knows" it, and very few could tell you why it holds without looking it up.

Now hand the same theorem to a model trained on every textbook anyone ever scanned. It will state the theorem, prove it in three styles, draw the figure and grade your homework. The line of students grows by one more link, and none of us along it, the model included, had to see anything.

Husserl worried in 1936 about this gap between a meaning and the people who once had it. We live in an age of codes and weights, and both widen the gap on demand. Schemas decide what can be recorded, and model weights produce whatever can be recorded. Collaborative systems, where people, organizations and their software keep records together, have to work across that gap every day.

This essay follows the gap through Husserl, Derrida, Baudrillard, Heidegger, Merleau-Ponty, Lyotard, Lacan and Žižek, and through the sociologists of records and classification who took up the same questions, alongside a diabetes app made up for the purpose. It also returns to older pieces of mine: the research matrix I wrote in 2014, [Anarchitecture](https://risav.dev/anarchitecture) from 2020, and the essays from the same year on the [semantic](https://risav.dev/time-i) and [existential](https://risav.dev/time-ii) crises of time.

The thread through all of it is *distributed self-organization via monotone collaborations*. In a monotone collaboration every step only adds to what the parties know, as a new record, a new relation or a new co-signature. Even a correction arrives as one more record that points at the one it corrects. In [Collaboration Is Composition](https://zenodo.org/records/24026645) I proved that parties who keep their own signed records can work together this way without an orchestrator. This essay keeps asking what such collaborations do to meaning.

It describes more than it prescribes. I sketch one design, three layers of signed records and a rule of only adding, as a thought experiment for seeing what these arguments imply in practice. The last recipe I published was for [making developers](https://risav.dev/amusing-our-devs-to-death-i), and that went well enough.

## Handing Down a Triangle

Husserl wrote *The Origin of Geometry* in 1936, while working on what became *The Crisis of European Sciences*. Its question sounds small. How did a geometrical truth, first seen by one person, come to hold for everyone, and stay the same truth across all the generations that inherited it?

His answer has two halves. Language lets a meaning pass from one person to another, and writing lets it outlive both of them. We pay for this with drift. Each generation receives results, theorems and methods without the insight that produced them and builds new results on top, so the meaning moves away from its origin and settles in layers. Husserl calls this *sedimentation*.

Knowledge grows by sedimentation, since mathematics would stall if every proof had to be rediscovered before anyone could use it. What keeps it honest, or re-traceable by backtracking, is *reactivation*. Anyone who cares to can dig back down through the layers, redo the construction and see again why it holds. A tradition stays alive for as long as its layers can still be reactivated.

The trouble starts when people stop bothering. In the *Crisis*, Husserl traces it back to the mathematization of nature that began with Galileo:

> Galileo, the discoverer ... of physics, or physical nature, is at once a discovering and a concealing genius. (*Crisis*, §9h, trans. Carr, p. 52)

The formulas worked, so people used them, and the lived world they had been abstracted from slipped out of view. Husserl calls the result *technization*. Symbols turn into empty tokens, manipulated by rule without any grasp of what they mean, and a science can keep producing correct results long after it has forgotten what they are about.

His remedies came from his method. The *epoché* suspends belief in the existence of the world, so that a transcendental ego can watch how the meaning of what it experiences is constituted. The *lifeworld*, the shared world of everyday perception and practice in which people understand one another, is the ground every science starts from and then forgets.

Sociology took both words further. Alfred Schutz carried the lifeworld into the study of everyday social life in *The Phenomenology of the Social World* (1932). Peter Berger and Thomas Luckmann, in *The Social Construction of Reality* (1966), borrowed sedimentation through Schutz to explain how shared experience settles into tradition and then into institutions. On their account an institution holds sedimented meaning that a group keeps reactivating, or forgets how to.

I first met this crisis in my own writing through time. In [Time - I: A semantic crisis](https://risav.dev/time-i) I argued that physics and metaphysics share no rigorous definition of time, a century after Einstein took the absolute, linear timeline apart. [Time - II: An existential crisis](https://risav.dev/time-ii) went through McTaggart's A, B and C series to ask whether time belongs to the universe or to the way we model it. Mathematics and physics meanwhile go on measuring, calculating and representing time without claiming to define it. Time may be the cleanest case of technization we have, a quantity everyone computes with whose meaning sedimented out of reach long ago.

Sedimentation, reactivation and technization carry through the rest of this essay. They describe any system that keeps records over time, and software is one of those systems.

## Writing Leaves Home

Derrida's first book, in 1962, was a French translation of *The Origin of Geometry*, with an introduction several times longer than the essay it introduced. He took Husserl at his word. If writing makes a meaning objective, then writing has been part of meaning from the start.

A written proof needs neither its author nor any particular reader in the room, and so writing lets ideal meaning travel across generations. Derrida draws the cost from the same fact. Writing also detaches meaning from any living origin. People can copy a text, cite it and obey it without ever reactivating it, and its author may be long dead or may never have existed.

Husserl hoped reactivation could always reach back to an origin. Derrida followed the same thread to its end. The medium that preserves meaning also lets it sediment without end, so writing carries within it the possibility of being read without being understood.

Every archive, database and model trained on text inherits both halves of that bargain. A record outlives the person who made it, which is why we keep records at all. The same record can also be lifted out of its context and recombined into things its author did not say. Engineering cannot remove this, so whatever we build for keeping records has to live with it.

## Maps Before Territories

Baudrillard told the same story about images and things, with even less patience for origins. In *Symbolic Exchange and Death* (1976) he described three orders of simulacra, each with its own age. In the age of the *counterfeit*, from the Renaissance to the industrial revolution, a copy imitates an original and everyone knows which is which. In the industrial age of *production*, machines turn out series of identical objects and the original stops mattering, since one car off the line is as real as the next. In the age of the code comes *simulation*, where models come first and generate the real, the way a genetic or a binary code generates whatever it specifies.

*Simulacra and Simulation* (1981) opens with Borges's fable of a map so detailed that it covers the whole empire, and then turns the fable around:

> The territory no longer precedes the map, nor does it survive it. It is nevertheless the map that precedes the territory. (*Simulacra and Simulation*, trans. Glaser, p. 1)

He traced the image through four phases. First it reflects a basic reality. Then it masks and distorts that reality, after that it masks the *absence* of a reality, and in the end it bears no relation to any reality at all. He called the world of that last phase, "the generation by models of a real without origin or reality" (p. 1), the *hyperreal*.

Baudrillard's third order ran on codes, and ours runs on codes *and weights*. By codes I mean what he meant and more. Schemas, classifications, standards and protocols decide in advance what can be recorded, and in what shape. Weights, the parameters of models trained on almost everything ever recorded, carry his third order one step further and produce models, media and simulations on demand.

Our research collective has a name for the traits of present-day computing that line up suspiciously well with these thinkers. We have called them the CURE since before we put together the 2014 multidisciplinary research matrix, perhaps more as a nod to the punk band than to healing. *Context-based Retrieval* by content finds things by what they say, whoever said them, which was Husserl's hope that meaning can be recovered from content alone. *Ubiquitous* computing puts signs on every surface and in every pocket, coming from nowhere in particular, as in Baudrillard's world without origins. The *Reasoning Engine*, a model that can write a convincing account, record or image of an event that never happened, ships Baudrillard's final phase as a product.

Retrieval-augmented generation runs the first and third traits together as one pipeline. It fetches passages from one corpus or several by how close their content is to a question and places them in the context of one or more models, which write from there. Husserl's hope returns here as engineering. The meaning is expected to rise out of the content, and whoever wrote a passage travels along with it as a citation, if at all. In [Amnesiac APEs Wearing RAGs](https://risav.dev/amnesiac-apes-wearing-rags) I called that context a clipboard, held for one call and gone by the next, and argued for a shared memory that agents read from and write to across sessions.

Codes and weights are useful for the same reason writing is useful. They let meaning, and now capability, travel without their origins. They cost the same as well, only faster and at scale.

## Hammers, Painters and the Desert of the Real

A few more thinkers complete the background. Each starts somewhere else and arrives at a body in a place, which every code and every weight eventually has to answer to.

### Care and Enframing

Heidegger took his teacher's question into the workshop. For him meaning starts with *Dasein*, a being already thrown into a world it did not choose and busy with the things in it. A hammer shows itself in hammering, and goes unnoticed until it breaks. Anyone who has debugged a build tool at 2am knows how loudly a broken tool announces itself.

Underneath the hammering lies *care*. We are always already concerned with something, projected toward possibilities, carrying an inheritance we didn't sign for and heading toward death. Interpretation, for Heidegger, is understanding working out what it has already projected. That made him a hermeneutic thinker, and it made Husserl, on reading *Being and Time*, accuse his former assistant of falling back into anthropology.

Later Heidegger turned to technology itself.

> The essence of technology is by no means anything technological. ("The Question Concerning Technology", trans. Lovitt, p. 4)

The essence he had in mind was *Gestell*, enframing, a way of revealing the world in which everything shows up as standing reserve, stock on call for further ordering. A river turns into a power supply and a forest into timber. In a health system a person shows up as a record, a risk score, or a few thousand training examples. No one has to intend it, because enframing does the work.

### Eye and Mind

Merleau-Ponty answered from the side of perception. In *Eye and Mind* (1961), his last essay, he wrote:

> Science manipulates things and gives up living in them. ("Eye and Mind", trans. Dallery, p. 159)

His painter paints from inside the visible, with a body that sees and is seen, part of the world it puts on canvas. Perception is embodied before it is anything else, and every measurement, however abstract, has to come back to a lifeworld where someone feels hungry or dizzy. A glucose value means something only because a body was there to bleed for it.

### No More Grand Narratives

Lyotard's *The Postmodern Condition* (1979) began as a report on knowledge for the government of Quebec, a wonderfully bureaucratic origin for one of the most quoted lines in theory:

> Simplifying to the extreme, I define postmodern as incredulity toward metanarratives. (trans. Bennington and Massumi, p. xxiv)

With the grand stories of emancipation and speculative unity gone, Lyotard saw local language games, each with its own rules, and knowledge increasingly legitimated by *performativity*. Whatever optimizes the system's ratio of input to output wins. Anyone who has watched a team measured by its velocity has met performativity in person.

### Iron Cages and Colonized Lifeworlds

Sociology had tracked the same drift since Max Weber, who called it *rationalization*, the spread of calculation and rule through every sphere of life. He pictured where it leads as a *stahlhartes Gehäuse*, a casing as hard as steel, which Talcott Parsons's 1930 translation made famous as the "iron cage". Jürgen Habermas, in *The Theory of Communicative Action* (1981), gave Husserl's lifeworld a sociological address. Money and administrative power, the steering media of the system, reach into everyday practices that people used to coordinate by talking things through, and Habermas called that reach the *colonization of the lifeworld*. Technization, enframing, performativity and colonization describe the same movement from four sides.

### The Real Comes Back

Lacan split experience into three registers. The *Imaginary* holds images and identifications, the *Symbolic* holds language, law and the big Other, and the *Real* is whatever resists symbolization and keeps returning to the same place. Žižek, following Lacan, describes our time as one of a *decline of symbolic efficiency*. The big Other, the shared order that used to guarantee what words and titles mean, no longer quite works. Fictions multiply, none of them is fully believed, and for Žižek the Real comes back as shock, in a collapse, an attack or a diagnosis.

His book on the September 11 attacks took its title, *Welcome to the Desert of the Real* (2002), from Morpheus's line in *The Matrix* (1999), which the film had borrowed from Baudrillard. Everything here keeps looping back to maps.

*Sovereignty* and *greenness* carry this return into present-day computing and the politics around AI. Data sovereignty and sovereign AI both mark where the real refuses to disappear, in questions of whose body, whose land and whose keys. Greenness has lost its symbolic efficiency on the labels of green computing, green AI and green growth. Everything is green now, and so nothing quite is.

## A Diabetes App, Imagined

The diabetes app I have in mind, made up for this essay, gathers all of these arguments around a single glucose reading, and it would have to answer to each of them.

The codes and weights of the modern world arrive first, and in bulk. There are diagnosis codes, lab codes and units, and reference ranges. There are treatment targets, set by guidelines and adjusted by clinicians, along with risk scores, claim codes and the forms of national health schemes. And there are model outputs, such as a number lifted off a photo of a meter or a summary drafted for a doctor.

Above all of them stand the global targets. In May 2022 the World Health Assembly [endorsed the first global coverage targets for diabetes](https://www.who.int/news-room/feature-stories/detail/first-ever-global-coverage-targets-for-diabetes-adopted-at-the-75-th-world-health-assembly), to be met by 2030. They ask that 80% of people with diabetes be diagnosed, that 80% of those diagnosed have good control of glycemia and 80% good control of blood pressure, that 60% of people with diabetes aged 40 or over receive statins, and that everyone with type 1 diabetes be able to get affordable insulin and blood glucose self-monitoring.

Sociologists have followed this stack for a while. Geoffrey Bowker and Susan Leigh Star, in *Sorting Things Out* (1999), traced the International Classification of Diseases through the work it takes to make an illness or a death fit a code. Theodore Porter's *Trust in Numbers* (1995) explains why figures like the 2030 targets carry weight across distance. He calls quantification a technology of distance, trusted where personal trust can't reach.

The same glucose reading also answers to contracts, mostly unwritten. A goal agreed with a doctor has a date on it, like a small contract. The family has its own arrangement of who checks in, who pays, who cooks and who goes along to the clinic, often with a son or daughter abroad holding part of it. The clinic and the lab have their ways of working, their referral slips and their opening hours, and the plan has to fit the calendar on fasting days, festivals and weddings.

Harold Garfinkel found these contracts inside clinic folders. In "'Good' Organizational Reasons for 'Bad' Clinic Records" (1967) he showed that records which look incomplete to an outside researcher make sense as evidence of a contract between clinic and patient, written for people who already know the case.

The glucose reading answers to measures as well, in both senses of the word, the measures we take and the ways we take them. A meter reading in mg/dL and a lab result in mmol/L for the same morning each bring their own way of measuring, and so do a number remembered from last week and how someone says they feel today.

Such an app would hold the codes and weights of the modern world against individual, family and national contracts, workflows, goals, targets and measures. I mean *against* in the carpenter's sense, a board held against a wall to see where the two touch.

They touch at the body. A low at three in the morning is as real as the desert of the real gets, and every layer above has to answer to it. The code classifies it, the target registers the miss, a person gets the phone call, and a model answers questions about it from its logs of the incidents.

Say a machine reads a number off a photo of that meter, and the reading only counts once the person confirms it. That small step puts Husserl's reactivation into a workflow. Someone who was there redoes the act of seeing and signs for it, and the signed record carries its origin wherever it travels. Derrida's worry gets its answer from the writing that raised it.

Aggregated with millions of others, that record still feeds the national figure and, through it, the 2030 targets. The person, the family, the clinic and the nation all end up working from records that began with one confirmed number.

## Log, Olog, Ontolog

The systems underneath such an app could be built in three layers that take these thinkers at their word. Together the layers would make the backbone of the *socioware* I first sketched in the matrix I wrote in 2014, a roadmap for our research in the coplanetary collectives of thinkers, system architects and computer science students.

At the bottom, each party keeps its own append-only *log* of signed entries, such as readings, notes, consents, visits and claims. A correction arrives as one more entry pointing at what it corrects, so the log sediments in the open, one signed layer on top of the last.

Each party also keeps an *olog*, an ontology log in the sense of Spivak and Kent, with boxes for the kinds of things it deals with, arrows for how they relate, and a record of which paths through the diagram agree. A clinic's olog says what a referral is and what counts as a result, in a form that people and software can both check.

Across the parties runs the *ontolog*, a shared dictionary and ontology. Nodes (a person, a family, a clinic), federations (a nation's health system) and the global order (bodies such as the WHO that set targets and guidelines for every nation) use it as their symbolic order to translate between their ologs. When a lab says "result" and a clinic says "report", the ontolog records that the two mean the same thing.

![Each party (person and family, clinic, nation, global body) keeps its own log and olog, and one shared ontolog spans all of them.](../../assets/blog/bfd2fb2d-4ac8-4c29-88e6-91c9e5461db0.png)

Each party writes only to its own log and reads its own olog from it. The ologs meet in the shared ontolog, which grows by additions like everything else.

The same three layers run through the 2014 matrix. Row 3 imagined flat dictionaries whose unknown values point into another dictionary, an ontolog grown one reference at a time. Row 4 was semiotics, the study of signs that Roland Barthes, and Baudrillard after him, examined for the social power that signs carry. Rows 10 to 12 went from collaborations close at hand, to marketplaces that democratize innovation further out under the heading of **SocioWare**, to equivalence in theory and in practice, which asks when two parties mean the same thing. After twelve years those rows could caption the drawing above.

Each layer also answers to one of the thinkers. A log builds Husserl's sedimentation with reactivation attached, since anyone holding a signed entry can trace it back to whoever signed it. It also writes in Derrida's sense, with the signature as the trace that stays attached after the record leaves home. The ontolog writes down Lacan's big Other as a shared dictionary, which brings Žižek's diagnosis straight into the design.

Sociology has names for the same layers. A signed entry matches what Bruno Latour called an *immutable mobile* (1986), an inscription that can travel, be copied and be combined with others and still arrive unchanged. The ontolog works as a *boundary object* in Susan Leigh Star and James Griesemer's sense (1989), plastic enough for each party to use in its own way and robust enough to keep one identity across all of them. Keeping an olog is the classification work Bowker and Star describe, and a confirmed reading on its way to a national figure carries Porter's trust in numbers with a signature attached.

[Unified Knowledge Access & Distributed Intelligence](https://risav.dev/unified-knowledge-access-distributed-intelligence) started from the same layers, with one persistence layer of immutable facts that each application projects into its own domain model through one shared ontology. Here the parties keep that layer as their signed logs. The ologs are the projections, and the ontolog is the shared ontology, grown by addition.

Retrieval pipelines fit on top of these layers too. A pipeline placed there does what RAG already does, fetching by content and assembling a context for one or more models, except that every fetched entry arrives under its signature and with its olog's account of what it meant to the party who wrote it. The ontolog then carries part of the translation that embeddings approximate, as declared equivalences between the parties' terms, which puts the matrix's row on equivalence to work. Retrieval by content grows into retrieval by content and origin, and reactivation stays one hop away, at whoever signed. Whatever the models write from that context goes back into a log as one more entry, signed by whoever vouches for it. The clipboard from Amnesiac APEs grows into the shared memory it asked for, with a signature on every entry.

A shared order can hold together after its decline, I think, if the ontolog grows the way the logs do, one co-signed addition at a time, and takes its authority from the parties who added to it.

## Only Adding

Every argument so far has circled one question, how meaning survives being handed on. Monotone collaborations answer it with the most modest rule available, which is to only add.

A collaboration is monotone when what a party learns later cannot take back anything it already concluded. *Collaboration Is Composition* made this precise. Each party is a box that reads a log of signed records and produces outputs. Monotonicity itself is one condition, that more records never take outputs away. The paper's monotone box adds two conventions that keep the model tidy. Feeding a box its own outputs tells it nothing new, and a box that has seen only its starting log says nothing at all.

$$
L \subseteq L' \implies \mathrm{Out}(L) \subseteq \mathrm{Out}(L') \qquad \mathrm{Out}(L \cup \mathrm{Out}(L)) = \mathrm{Out}(L) \qquad \mathrm{Out}(L_0) = \varnothing
$$

The CALM theorem from distributed systems explains why the first condition matters. A problem has a consistent implementation without coordination exactly when it is monotone. Joseph Hellerstein conjectured it, Tom Ameloot, Frank Neven and Jan Van den Bussche proved it for networks of relational transducers, a formal model of distributed queries, and Hellerstein and Peter Alvaro's "Keeping CALM" (2020) gives the general account. *Collaboration Is Composition* proves its own form of the result, in Lean, for boxes over signed records. Parties that only add can each work at their own pace, receive records in any order and still end up agreeing, because every new record moves everyone in the same direction. Keeping them in step takes no coordinator. An orchestrator, where it still helps, joins as one more collaborator, with its own log and its own signature.

Some steps can't be written as additions because they depend on something being *absent*, such as an objection that hasn't come, a newer version that doesn't exist, or a slot that is still free. The same paper proves that such a step can come out differently under two fair delivery orders, so it needs coordination. The model asks for that coordination as a co-signature, either a receipt signed by both parties or a timestamp signed by a witness they share, which fixes the order. At each such step the parties settle the matter together, on the record. What remains non-monotone stays small, visible and co-signed.

Distributed self-organization via monotone collaborations comes down to this. Order forms out of additions that are safe wherever they land, plus a few co-signed or witnessed decisions where absence matters. The model describes how such an order could form and leaves what each node values to that node.

Every system that keeps records sediments, and how far reactivation can reach depends on who holds the layers. On a gated platform the codes and the weights stay with the platform, which can rewrite both whenever the quarterly numbers ask it to. In a monotone collaboration the parties who wrote each layer sign it and keep it, so anyone holding the records can dig back down through them and redo the seeing.

Baudrillard's final phase arrives here too. A model can still write a record of an event that never happened. In a monotone collaboration that record joins the log like any other entry, carrying the signature of whoever chose to vouch for it, and the signature says exactly who to ask.

## From Anarchitecture to Socioware

In [Anarchitecture](https://risav.dev/anarchitecture) (2020) I went looking for a way to run post-agile, managerless teams. Fred George's "programmer anarchy" supplied the attitude, a functional core inside an imperative shell of plugins supplied the architecture, and Conway's law tied the two together, since an organization ends up designing systems shaped like its own communication. A reader suggested "goodwillchitecture" instead, and I answered with contractualism and with anarchism understood as non-coercive consensus.

Since then each piece of that essay has grown into a piece of the socioware described here. The functional core has grown into a core of discrete mathematics and signed records, with every box a monotone function of its log.

The plugins have turned into parties, wired to one another through mailboxes. Emergent leadership now means authority that follows from what a key is allowed to sign, and the orchestrator has joined as one more collaborator. The manager outside the technical chain has its large-scale counterpart in the gated platform, which stands outside every chain it serves and still sets the terms.

Non-coercive consensus carries over intact. A signature records the consent of a party who could have withheld it, and a monotone collaboration grows its consensus out of such records. Conway's law scales up with it. Societies that collaborate through signed, additive records would end up with systems shaped like that collaboration, with many logs, many ologs and one ontolog, grown by addition.

Anarchitecture ended with the solution emerging from the problem definition itself. Meaning can emerge the same way, from records that only add, signed and shared by those who were there. Once again, the name for such socially aware tooling comes from the problem itself.

We could call it socioware.

## References

- Edmund Husserl, *Logical Investigations* (1900 and 1901).
- Edmund Husserl, *The Crisis of European Sciences and Transcendental Phenomenology* (written 1934 to 1937), trans. David Carr (1970), with "The Origin of Geometry" (1936).
- Martin Heidegger, *Being and Time* (1927), trans. John Macquarrie and Edward Robinson (1962).
- Martin Heidegger, "The Question Concerning Technology" (1954), in *The Question Concerning Technology and Other Essays*, trans. William Lovitt (1977).
- Jacques Derrida, *Edmund Husserl's Origin of Geometry: An Introduction* (1962), trans. John P. Leavey Jr. (1978).
- Maurice Merleau-Ponty, "Eye and Mind" (1961), trans. Carleton Dallery, in *The Primacy of Perception*, ed. James M. Edie (1964).
- Jorge Luis Borges, "On Exactitude in Science" (1946).
- Roland Barthes, *Mythologies* (1957).
- Jean Baudrillard, *Symbolic Exchange and Death* (1976).
- Jean Baudrillard, *Simulacra and Simulation* (1981), trans. Sheila Faria Glaser (1994).
- Jean-François Lyotard, *The Postmodern Condition: A Report on Knowledge* (1979), trans. Geoff Bennington and Brian Massumi (1984).
- Jacques Lacan, "The Mirror Stage as Formative of the I Function", in *Écrits* (1966).
- Jacques Lacan, *The Four Fundamental Concepts of Psychoanalysis*, Seminar XI (1973), trans. Alan Sheridan (1977).
- Slavoj Žižek, *The Ticklish Subject* (1999), ch. 6, and *Welcome to the Desert of the Real* (2002).
- Max Weber, *The Protestant Ethic and the Spirit of Capitalism* (1905), trans. Talcott Parsons (1930).
- Alfred Schutz, *The Phenomenology of the Social World* (1932).
- Peter Berger and Thomas Luckmann, *The Social Construction of Reality* (1966).
- Harold Garfinkel, "'Good' Organizational Reasons for 'Bad' Clinic Records", in *Studies in Ethnomethodology* (1967).
- Jürgen Habermas, *The Theory of Communicative Action*, vol. 2 (1981).
- Bruno Latour, "Visualisation and Cognition: Thinking with Eyes and Hands" (1986).
- Susan Leigh Star and James Griesemer, "Institutional Ecology, 'Translations' and Boundary Objects" (1989).
- Theodore Porter, *Trust in Numbers: The Pursuit of Objectivity in Science and Public Life* (1995).
- Geoffrey Bowker and Susan Leigh Star, *Sorting Things Out: Classification and Its Consequences* (1999).
- David Spivak and Robert Kent, "Ologs: a categorical framework for knowledge representation" (2012).
- Melvin Conway, "How Do Committees Invent?" (1968).
- Fred George, "Programmer Anarchy", talk at GOTO Aarhus (2011).
- Tom Ameloot, Frank Neven and Jan Van den Bussche, "Relational transducers for declarative networking" (2011).
- Joseph Hellerstein and Peter Alvaro, "Keeping CALM: when distributed consistency is easy" (2020).
- Patrick Lewis et al., "Retrieval-augmented generation for knowledge-intensive NLP tasks" (2020).
- World Health Organization, [First-ever global coverage targets for diabetes adopted at the 75th World Health Assembly](https://www.who.int/news-room/feature-stories/detail/first-ever-global-coverage-targets-for-diabetes-adopted-at-the-75-th-world-health-assembly) (2022).
- Risav Karna, [Anarchitecture](https://risav.dev/anarchitecture) (2020).
- Risav Karna, [Amusing our Devs to Death - I](https://risav.dev/amusing-our-devs-to-death-i) (2020).
- Risav Karna, [Time - I: A semantic crisis](https://risav.dev/time-i) (2020).
- Risav Karna, [Time - II: An existential crisis](https://risav.dev/time-ii) (2020).
- Risav Karna, [Unified Knowledge Access & Distributed Intelligence](https://risav.dev/unified-knowledge-access-distributed-intelligence) (2026).
- Risav Karna, [Amnesiac APEs Wearing RAGs](https://risav.dev/amnesiac-apes-wearing-rags) (2026).
- Risav Karna, [Collaboration Is Composition: Mealy Machines over Signed Records in Poly and Org](https://zenodo.org/records/24026645) (2026).
