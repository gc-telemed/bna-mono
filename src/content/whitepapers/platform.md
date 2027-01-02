---
title: 'A network whose helpers cannot read the mail'
project: /projects/platform
summary: 'How two devices with no shared server find each other, prove who they are, and agree on the same record, and what the machines in between can and cannot learn.'
date: 2027-01-02
---

## The idea

Two people want to share something: a reading, a plan, a post. The usual way is to give it to a company, which stores it and hands it to the other person. That works until the company is breached, closes, or changes its rules.

Ours sends it from one person's device to the other's. Each device keeps its own copy. Three kinds of helper make this work when the devices cannot meet, and each is built so that it does not need to read what it carries:

- A **prelay** passes sealed messages between two devices that are both online and cannot reach each other directly.
- A **mailbox** holds sealed messages for a device that is switched off.
- A **bridge** translates between our records and another network. It is the exception: it has to read what it translates, so it is only used for things you chose to send through it.

The devices that share are called **peers**.

> **Where it stands.** Everything described here is published as open-source libraries. Our health apps include it with sharing switched off until we have tested pairing with people. Our public prelay and mailbox are not running yet.

## How it works

**Every device has a key.** It is made on the device. Other devices know it by that key, so there is no account name to register and no password to steal.

**People pair once.** One person sends an invitation through any chat app, the other answers, and both phones show the same four pictures and six digits. They read them to each other. If someone had slipped between them, the codes would differ.

**A share is a decision, and it is written down.** Ram decides that his son may see whether each reading was in range. Ram's phone writes that decision in its own log, signs it, and from then on sends his son's phone exactly that and nothing more. What is left out is left out before sealing, on Ram's phone.

**Devices catch up.** When two devices connect, each says how far it has got in the other's log, and they send each other what is missing. If the connection drops, they carry on from the same place next time.

**Ending a share is also written down.** The last thing the other phone receives is the signed message that ends it. It can also ask for what was sent to be removed, and the answer is a signed receipt.

## Protocols and data

### Rows and logs

The unit is a **row**. It has an id, a kind, the time something happened and the time it was recorded, the device that wrote it, where it came from, and a payload of at most 64 KiB of JSON. Ids are ULIDs, which are 26 characters and sort by time. Times carry their UTC offset, so a reading taken at 08:30 in Nepal still says 08:30 when it is read in another time zone.

Rows are only ever added:

- A correction is a new row whose `supersedes` names the row it corrects.
- A retraction is a **tombstone**, a row whose `retracts` names the row it hides.

Each device writes its own log. A log needs no lock, because only one device writes to it.

Some rows carry a signature of their own, such as a claim about a key. The signature covers a context line, a newline, and a canonical JSON array of the header fields and the payload, with object keys sorted, so the signed bytes can be rebuilt from a parsed row. The context line names the purpose, and it stops a signature made for one purpose from being replayed for another.

### Keys

| Key               | Algorithm             | Used for                                             |
| ----------------- | --------------------- | ---------------------------------------------------- |
| Identity          | Ed25519               | Signing. It never encrypts                           |
| Transport         | Derived from identity | Naming the device on the network, with a certificate |
| Session, per sync | X25519, then HKDF     | One key in each direction, thrown away afterwards    |
| Mailbox           | X25519, certified     | Sealing for a device that is offline                 |

Payloads are sealed with XChaCha20-Poly1305. Anything large is cut into chunks of 64 KiB, and each chunk is authenticated with its place in the stream, so chunks cannot be reordered, dropped or cut off without being noticed.

### Pairing

Pairing takes three messages.

1. The inviter sends their key and a **commitment** to a random nonce: its hash, without the nonce.
2. The joiner replies with their own key and nonce, and the commitment they are answering.
3. The inviter reveals their nonce, and the joiner checks it against the commitment.

Both sides derive the code from both keys and both nonces. The commitment matters because the inviter has to fix their nonce before seeing the joiner's. Someone in the middle therefore cannot keep trying values until the two codes match. They get one guess, and the six digits give it a chance of one in a million.

The pictures are there because people compare pictures well. The digits carry the security.

### A session

Each side signs a fresh X25519 key. HKDF over the exchange and the transcript of the handshake gives the two session keys. There are five message types: cursors, batch, attachment, chunk and done. A dropped connection is an ordinary outcome, and the next session starts from the stored cursors.

Transport is an interface with one job: dial a key and get an ordered stream of bytes. Ours runs on [iroh](https://github.com/n0-computer/iroh) over QUIC. The session above does its own sealing, so changing the transport changes speed and reach, and the contents stay as private as before.

### The prelay

The prelay is iroh's relay with an access check in front. iroh's handshake has already proved that a caller holds the key it claims, so the check only asks whether that key may use this prelay. The caller presents a token, an HMAC over its own endpoint id. A stolen token is useless on another device, and the prelay needs no list of installs.

The check keeps strangers off a prelay. It does not prove that a caller runs an unmodified app.

### The mailbox

A sender seals a message for the recipient's certified mailbox key and leaves it. The service checks a signature on each request and hands out a token for one mailbox, in one direction, for five minutes. Mail is deleted after the recipient says it has been applied, or after about 30 days if nobody collects it.

Who may leave mail is published by the recipient in a signed **directory record**. Each permitted sender appears as an entry that only that sender and the owner can recognise, because anybody may read the record. The directory is trusted to answer, and never to say which key is whose.

## Guarantees and the formal model

### Agreement without coordination

Let a replica's state be a finite set $S$ of rows, and let merging be union. Union is associative, commutative and idempotent, so states form a join-semilattice. Two replicas that have received the same rows hold the same state, whatever order or route the rows took:

$$
(S_1 \cup S_2) \cup S_3 = S_1 \cup (S_2 \cup S_3), \qquad S_1 \cup S_2 = S_2 \cup S_1, \qquad S \cup S = S.
$$

What a person sees is a function $\mathrm{view}(S)$, and it is deterministic, so equal sets give equal views. The set only grows. The view can shrink, because a tombstone hides a row.

This gives a useful division of labour. Questions whose answers only ever gain support as rows arrive can be answered from whatever a device holds. Questions about **absence**, such as "has this share been revoked?", cannot: a device that has not heard of a revocation is not a device that knows there is none. Our paper [What Absence Costs](/papers) is about what the second kind needs.

### What a peer is told

A view is a partial function on rows, $v : \mathrm{Row} \rightharpoonup \mathrm{Row}$, chosen for each peer. It gives the row itself, a narrower row made from it, or nothing. If $G$ is the set of grants to peer $p$ in force, then what is sealed for $p$ is

$$
\mathrm{out}_p(S) = \{\, v_g(r) \mid r \in S,\ g \in G,\ v_g(r)\ \text{is defined} \,\}.
$$

The view is applied before sealing. Whatever it leaves out is never encrypted, and so a flaw in the cipher or a stolen peer device cannot expose it. After a revocation, $\mathrm{out}_p$ has exactly one element, the revocation.

### Forward secrecy

A live session has it: session keys come from fresh ephemeral keys, so someone who steals an identity key later cannot open a session they recorded earlier. Mail does not. It is sealed for a long-lived mailbox key, because the recipient is not there to contribute a fresh one. Someone who recorded sealed mail and later took the recipient's device key could open it.

### Collaboration as composition

Our paper [Collaboration Is Composition](/papers/collaboration-is-composition) models each party as a machine that reads and appends to its own log of signed records. Wiring machines through mailboxes gives another machine, so what is proved about one holds for the whole. Its main results are checked in Lean 4, and the proofs are [published](https://doi.org/10.5281/zenodo.24026645). They are about the model. They do not verify the code our apps run.

## Limits and open questions

- **Helpers see traffic.** A prelay and a mailbox learn which keys talk, when, how much, and from which network address. We do not claim to hide this.
- **Revocation takes time.** A device that is offline learns about it when it next connects.
- **Erasure is a promise kept by software.** A receipt is a signed statement by the holder. Exports, screenshots and notes on paper are out of reach.
- **Keys can be lost.** There is no operator who can reset them. An encrypted backup is the way back.
- **No post-quantum protection.** The key exchange is X25519 and the signatures are Ed25519. Recorded traffic could be opened by a future quantum computer large enough to break them.
- **Early software.** The libraries are published as early releases, and their interfaces may change before 1.0.

### Read the code

The libraries are open source under Apache-2.0, on [GitHub](https://github.com/cosys-work/cosys), npm, JSR and crates.io. Good places to start are `@cosys/record` for rows and views, `@cosys/peer` for pairing, sessions and grants, `@cosys/crypto` for the primitives, and the `prelay` crate.
