---
title: 'One signed original, many copies'
project: /projects/soma
summary: 'How a post can appear on several networks and still have one original, who can check it, and how two devices agree on it with no server in charge.'
date: 2027-01-02
---

## The idea

When you post on a social network, the network's copy is the original. If it is changed, hidden or deleted, there is nothing to compare it with.

SoMA turns this around. The original is a record on your own device, signed with a key only you hold. What appears on a network is a copy that says which original it came from. You can lose an account on a network and still have the posts, with their proof.

A signature is a modest thing. It shows that the holder of a key wrote these exact words. It does not show that the words are true, or who the person is.

> **Where it stands.** SoMA is not open to the public yet. It works in our test builds on computers and Android, and an iPhone version is in progress. Posts go to Nostr. The bridges to Mastodon and Bluesky are built and still being tested against the real networks.

## How it works

**You write, and your device signs.** The signature covers every character. An edit makes a new signed version that names the one before it.

**Copies go out.** Nostr takes the post straight from your device. Mastodon and Bluesky will get it through a bridge, a server that speaks both languages. For apps with no way in, your phone's share sheet opens with your words.

**Some replies come back.** Through the bridges, comments on your articles can come home with the network they came from. Replies to short notes do not come back yet.

**Time is witnessed.** A public timestamp shows that a version existed by a certain time. The app stamps the latest version when it syncs, through OpenTimestamps, which anchors it in Bitcoin. It needs no wallet and no coins.

**Circles are private.** A circle has its own key. When someone is removed, the circle gets a new one.

**The order of your feed is yours.** People vouch for each other, and your app puts people nearer to you first. Nobody has a score, and your order is not published.

**Anonymous and vouched for.** You can be both. A zero-knowledge proof can show that someone trusted vouched for you without showing who. This is not in the app yet. We have a working prototype.

## Protocols and data

### A post is a record with references

A post has an author's key, a time, a kind, a list of references, and its content. Each reference has a role, such as "answers", "edits" or "quotes", and a target. The identifier is a hash of all of this, and the signature covers the identifier. One record can therefore say several things at once: a reply names the post it answers and the person it addresses.

Two consequences are worth noticing.

- **Changing anything changes the identifier.** An altered copy is a different post with no valid signature.
- **References cannot form a loop.** A record can name only identifiers that already exist, because a hash cannot be known before its input.

### Versions

All versions of a post name its first version. If you edit on two devices while offline, you get two versions with the same parent. The latest is the one with the greatest pair $(t, H)$: time first, then identifier to break a tie. Every device that holds the same versions picks the same one, without asking anyone.

### Bridges

A bridge has two functions, one each way. It **encodes** a post for the other network and **decodes** what comes back. It must satisfy one law: decoding what it encoded gives back the original, with the same identifier. Without that law, a post that travels out and returns would appear twice.

A bridge has to read what it translates, and it signs the replies it brings with a key it holds for that foreign author. Such a signature speaks for the bridge, and the app treats it that way.

### Catching up

Two devices compare fingerprints of ranges of their records and split a range only where the fingerprints differ. The traffic grows with how much they differ, and hardly at all with how much they hold.

### Circle keys

A circle's life is divided into **epochs**, each with its own symmetric key. Each post is sealed under its epoch's key, with the circle, the epoch and the author bound into the authenticated data. Removing a member starts a new epoch whose key that member never receives.

### Programs inside posts

A post can carry a small WebAssembly program, such as a calculator or a short quiz. It runs on computers and Android when a reader opens it, and it cannot reach the reader's files, posts or network. Plugins use the same machinery. A module runs only if its bytes match the hash its manifest pins, and it can call only the host functions the manifest grants. Each run has limits on time and memory.

## Guarantees and the formal model

This part summarises [Signed Posts as Hyperedges](/soma-whitepaper.pdf), which has the definitions and proofs.

### The hypergraph

Records are hyperedges $\mathcal{H} = (V, E, \iota)$, where $E$ is the set of records, $V$ is everything a record can name, and $\iota \subseteq E \times \mathrm{Roles} \times V$ holds the references. Paths of references by identifier compose, and they form a free category $\mathbf{Rec}$. It has no loops, so "depends on" is a partial order. "Where did this come from?" asks for the paths out of a record, and "what does withdrawing this affect?" asks for the paths into it.

### Copies remember their original

Let $P_k$ take a post to its copy on network $k$, and let $\mathrm{origin}_k$ take a copy to the original it names. If every copy names its original, then

$$
\mathrm{origin}_k \circ P_k = \mathrm{id}.
$$

So $P_k$ is injective, and two copies of one post are recognised as the same post. A copy may lose things, such as a file the network cannot hold. It may not lose its origin.

### The codec law

For a codec with partial maps $\mathrm{enc} : N \rightharpoonup F$ and $\mathrm{dec} : F \rightharpoonup N$,

$$
\mathrm{dec}(\mathrm{enc}(n)) = n \quad \text{for every native } n \text{ that can be encoded}.
$$

The converse is false, and we do not ask for it: a foreign post carries fields we have no place for. A foreign object that claims to be a copy must rebuild to the identifier it names before it is believed.

### Agreement

A device's state is a set of records, and merging is union, so devices that have received the same records agree whatever the order. A deletion is a record too. The set grows while the view may shrink.

### Trust as a relation

Vouches form a relation $R \subseteq K \times K$. For a reader $m$ with circles $C$, distance is the number of steps needed to reach a key:

$$
C_0 = \{m\} \cup C, \qquad C_{n+1} = C_n \cup R[C_n], \qquad d(b) = \min\{\, n \le n_{\max} : b \in C_n \,\}.
$$

The feed is ordered by distance, then by time. Each reader computes $d$ on their own device. Since no global number exists, there is none to buy.

### Vouched for, without saying by whom

A public vouch tells everyone who knows whom. SoMA is designed so that a person can show the fact and keep the names. Write $v(a, b)$ for a signed vouch of $a$ for $b$, and $F$ for a community's founding members. The prover shows that they hold a short chain of valid vouches

$$
f \to k_1 \to \cdots \to k_n, \qquad f \in F, \quad n \le 3,
$$

whose last key is theirs. The verifier learns that such a chain exists, and learns neither who is in it nor its length.

Anonymity of this kind invites one person to act as many. So each proof also carries a **nullifier**, a number worked out from the person's secret and the thing they are acting on. Acting twice on one thing gives the same number under any name, and acting on two things gives two numbers that cannot be connected.

**This is not in SoMA yet.** It is a prototype, and no app uses it. Nobody outside our team has reviewed it, and we will not rely on it until someone has.

### Removed members

Someone removed at the start of epoch $j+1$ holds keys of epochs up to $j$ and no later one, so they cannot open later posts. Posts sealed under an old key are accepted only if dated before that epoch ended.

## Limits and open questions

- **Copies stay out there.** Deleting asks other networks to delete. Some will not.
- **A removed member keeps what they had.** They can also back-date a post into an epoch they were part of. Without a trusted clock, no scheme prevents that.
- **Activity is visible.** Someone who still receives a circle's sealed records can see when posts are made and by which keys.
- **Vouches are public today.** The private form above is a prototype. Until it ships, anyone can see who vouched for a key.
- **A pseudonym can be broken by its owner.** Writing style, a photo or a careless detail can identify you.
- **A timestamp gives an upper bound.** It shows that a post existed by a time. It does not show that the post is new, or that its signer wrote it first.
- **Edits travel badly.** SoMA knows that two versions are one post. Nostr and the bridges do not, so an edited note goes out as a new one there. The law above is about a single version going out and coming back.
- **Bridges depend on the other side.** A network can change its rules or refuse a bridge.

### Further reading

- [Signed Posts as Hyperedges](/soma-whitepaper.pdf), 8 pages, CC BY 4.0.
- [Collaboration Is Composition](/papers/collaboration-is-composition), with proofs in Lean 4.
- [A network whose helpers cannot read the mail](/projects/whitepapers/platform), for how private records travel.
