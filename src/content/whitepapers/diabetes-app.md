---
title: 'A health record that lives on one phone'
project: /projects/diabetes-app
summary: 'How the Diabetes App keeps a record, shares part of it and never advises, from plain words down to the rules the software enforces.'
date: 2027-01-02
---

## The idea

A person with diabetes sees a doctor every few months and makes decisions every day. The days in between are where the useful information is, and most of it is lost: on loose paper, in a meter's memory, or nowhere.

Most apps solve this by moving the record to a company. We kept it on the phone. Three things follow from that choice:

- The app has to work with no internet, because there is no server to ask.
- The person who holds the phone decides who sees what.
- There is no database of patients for anyone to steal from us.

The app is also careful about its own role. It records, shows and passes on. The doctor decides.

> **Where it stands.** The app is not open to the public yet. Logging, the plan, reminders, summaries, backups and the assistant work in our test builds on Android. Sharing with family and clinics is built and switched off until we have tested pairing with people. This paper describes both, and says which is which.

## How it works

**Logging.** You photograph the meter and type the number. The photo is kept with the entry, so it can be checked later. Filling in the number from the photo is built, and it stays off until we have measured that it is reliable enough.

**Reading your record.** The app counts: how many readings were in range, how many were under 70 mg/dL, what the average was before breakfast. Each range says where it came from. That is your doctor if your plan has one, and otherwise a published value from the World Health Organization, or from the American Diabetes Association where WHO has none.

**Sharing with family, when it opens.** Each person gets their own level: the numbers, the range only, or alerts only.

**Working with your clinic, when it opens.** If your clinic uses CoSys Care, you scan its code and choose what to share. Your doctor's plan comes back signed, and the app shows it as written.

**The assistant.** On phones with enough memory, a small language model on the phone answers questions about your own entries, such as "when did I last log a reading?". It does not answer medical questions. It is experimental, needs a one-time download of more than 3 GB, and takes several seconds to answer.

**Losing the phone.** You can make an encrypted backup that only your passphrase opens. There is no other copy.

## Protocols and data

### The record

Everything you log becomes a row in a database on the phone. Rows are added and never changed. A correction is a new row that names the one it replaces, and a deletion is a row that hides another. This keeps the history honest when a record is shared with a doctor: an edited reading shows that it was edited.

Each row says how it was made: typed, entered beside a photo, imported, or written by the app. A reader can therefore tell a 112 with a photo behind it from one without.

### From photo to number

Anything a model reads runs on the phone, and its output is a suggestion with no standing in the record. The only way from a suggestion to a row is a person confirming it:

$$
\text{photo} \xrightarrow{\ \text{model}\ } \text{suggestion} \xrightarrow{\ \text{person}\ } \text{row}.
$$

Lab reports follow this route today. The app lists the values it found with the date on the report, nothing is ticked in advance, and you tick what is right. It works best on PDF reports, and a photo of a paper report needs closer checking.

Meter photos have a stricter gate. The number is filled in only once measurements show the reader is accurate enough. Our early tests were well below that, so the form opens empty with the photo attached and you type the number.

### Levels of sharing

A level is a function applied to each row on your phone, before anything is sealed.

| Level       | A reading of 112 mg/dL, target 80 to 130, would be sent as |
| ----------- | ---------------------------------------------------------- |
| Numbers     | 112 mg/dL, with its time                                   |
| Range only  | "In range", with its time                                  |
| Alerts only | Nothing, unless it crosses an alert line                   |

This part is built and not open yet. With Range only, the number is absent from what your family member's phone receives. Hiding it on their screen would have been simpler, and weaker, since the number would still be on their phone.

### Sharing and carrying

Phones pair by showing the same short code on both screens. Updates travel directly between phones when they can, through a prelay when they cannot, and wait in a sealed mailbox when the other phone is off. The [platform white paper](/projects/whitepapers/platform) covers the keys and the protocol.

When an alert is waiting, a small service wakes the emergency contact's phone. The wake-up carries no reading, no name and no sender. The phone then collects the sealed alert itself.

### Backups

A backup is one file. Its key is derived from your passphrase with Argon2id, which is slow and uses a lot of memory on purpose, so guessing passphrases is expensive. The contents are sealed in authenticated chunks, so a damaged or altered file is refused. A weak passphrase is still weak, and the app cannot recover a forgotten one.

## Guarantees and the formal model

### What the app never does

Three rules hold for every screen, and for anything the assistant says:

1. It does not calculate, suggest or check a dose.
2. It does not estimate carbohydrates or calories.
3. It does not call a reading good or bad. It says where the reading falls against a range, and who set the range.

These are limits on what the software is for. Health software that recommends treatment is a medical device in most places, and it needs evidence and oversight that a logging app does not have.

### Sharing never widens by itself

Order the levels by how much they reveal: alerts only $\le$ range only $\le$ numbers. Each level is a function $v_\ell$ on rows, and a lower level can be computed from a higher one. There are functions $f$ and $g$ such that

$$
v_{\text{range}} = f \circ v_{\text{numbers}}, \qquad v_{\text{alerts}} = g \circ v_{\text{numbers}}.
$$

So moving someone to a lower level sends them less, and never anything new. Moving them back down does not take back what they already have, which is why ending a share can also ask for removal.

Two readings in the same band are the same to a person on Range only. If $r$ and $r'$ were taken at the same time and fall in the same band, then $v_{\text{range}}(r) = v_{\text{range}}(r')$, and nothing that person's phone holds can separate them.

### Counting, with its source

Each figure on the screen is a function of the rows and of a range that carries its source. Given readings $R$ and a range $[a, b]$ set by $s$, the share in range is

$$
\mathrm{inRange}(R; a, b, s) = \Bigl( \tfrac{|\{\, r \in R : a \le r \le b \,\}|}{|R|},\ [a,b],\ s \Bigr).
$$

The source is part of the result. A screen cannot show the percentage and lose track of whose range it was.

### Nothing depends on a server

Logging, reading photos, the summary, the plan and the reminders use only the phone. The network can delay an update to your family or your clinic. It cannot stop you from recording.

## Limits and open questions

- **Alerts are not real time.** They travel when the phone has a signal, and the other phone has to receive them. In an emergency, call for help.
- **The phone is the single copy.** Losing it without a backup loses the record.
- **Readers of photos make mistakes.** Glare, a cracked display or an unusual meter can defeat them. That is why they only suggest, and why the meter reader is still off.
- **Counts are not a diagnosis.** Readings are taken when people choose to take them, and a percentage of them is not a percentage of the day.
- **People who can see can copy.** A family member on Numbers can photograph their screen.
- **No evidence of benefit yet.** The app is not open to the public. We have not published evidence that it improves anyone's health, and we do not claim that it does.

### Further reading

- [A network whose helpers cannot read the mail](/projects/whitepapers/platform), for the protocol.
- [The clinic's half of the record](/projects/whitepapers/clinic-app), for the desk the plan comes from.
