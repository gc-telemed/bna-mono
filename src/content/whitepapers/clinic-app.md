---
title: 'The clinic’s half of the record'
project: /projects/clinic-app
summary: 'How a clinic reads what a patient chose to share, signs what it sends back, and keeps the record its regulator asks for, without a shared database.'
date: 2027-01-02
---

## The idea

A consultation has two halves. The patient knows what the last month was like. The clinic knows what to do about it, and has to keep a record of what it did. Usually each half is lost to the other: the patient forgets, and the prescription gets lost.

CoSys Care is the clinic's half. It is a program on the clinic's own computers that connects to the phones of patients who choose to share. Readings come in, and signed plans go out. The patient's record stays the patient's, the clinic's record stays the clinic's, and no third party holds both.

> **Where it stands.** CoSys Care is not released yet. The desk works in our test builds: roles, lab results, signed plans, prescriptions and printing. Pairing with patients' phones is built and opens after a supervised trial in a clinic. Until then, everything here that needs a patient's phone describes what we have built and not what clinics use.

## How it works

**Pairing.** The patient scans the clinic's code, and the desk scans the patient's. The phone shows the clinic's name and registration, and both screens show the same short code before anything is shared.

**Before the visit.** The front sheet is one page: the patient's own question, then a month of readings against their plan. The list called Needs attention counts readings past published lines and shows who wrote or stopped sharing.

**During the visit.** The nurse enters vitals. The doctor files lab results and writes the plan, reads a summary of what they are about to sign, and types a PIN.

**After the visit.** The plan reaches the phone and prints for the pharmacy. The paper prescription stays the prescription. Messages and checklists go back and forth, and each carries the name of the person who wrote it.

**The same desk, without the cloud.** Desks in one clinic are designed to find each other on the clinic's own network and keep each other up to date. We still have to try this on a real clinic's computers.

**Patients without a smartphone.** The desk can keep a record for them too.

## Protocols and data

### Who may do what

Each person at the desk has a PIN and a role. Only a clinician can sign a clinical record, and the signature carries their name and council number. Each time someone opens a patient's record, a line goes into the clinic's audit log.

| Act                           | Front desk | Nurse | Clinician |
| ----------------------------- | ---------- | ----- | --------- |
| Pair a patient, run the queue | Yes        | Yes   | Yes       |
| Record vitals                 | No         | Yes   | Yes       |
| Sign a plan or a lab result   | No         | No    | Yes       |

### What is signed

A signature covers the exact content, the patient it is for, the time, and the key that signed. A plan is never edited. Changing it means signing a new version that names the one before, and the patient can still read the old one. If a signed plan is altered anywhere on the way, the phone refuses it.

### Knowing it is the right clinic

A clinic is listed in a directory entry with its name, registration and key, and the entry is signed by us and expires. The phone checks the signature and the date with no internet, against keys built into the app. People are checked differently, by reading a code to each other.

### Two records, linked

What the patient shares arrives under the patient's key, and what the clinic signs is written under the clinic's. If a lab value is already in the patient's record from a photo, the clinic's signed result is **linked** to it. The chart then shows one value, and both origins can still be read.

Ending a share ends the flow. The clinic keeps the record that rules on medical records require, and the patient is told this before pairing.

### Needs attention

The list is a count over a window. Each line has a threshold and a published source, and the clinic can change both. There is no weighting and no score, so a nurse can check any row by counting.

### Moving records in and out

The desk can exchange records with OpenMRS, Bahmni and GNU Health. We have tested this against test servers with invented patients. We have not done it at a working facility.

## Guarantees and the formal model

### One writer for each log

Each log has one writer, so two desks never compete to write one row. For a set of desks $D$, the clinic's state is the union of their logs,

$$
S = \bigcup_{d \in D} L_d ,
$$

and a desk that was unplugged for a day catches up by receiving the rows it lacks. The order in which desks reconnect makes no difference to the result.

### Authority is checked where it is used

Let $\mathrm{may}(k, a)$ mean that key $k$ may perform act $a$. A phone accepts a plan $p$ only if

$$
\mathrm{valid}(\sigma_p) \ \wedge\ \mathrm{signer}(p) = k \ \wedge\ k \in \mathrm{Paired} \ \wedge\ \mathrm{may}(k, \mathsf{plan}).
$$

Each part can be checked on the phone with no internet. The desk checks who is asking before it signs, and the phone checks again on arrival, since it has no reason to trust that a desk did.

### Current plan

Versions of a plan form a chain by the version each one replaces. The current plan is the newest signed version that no later version replaces. Two doctors who change the same plan while apart create two current versions. Both have a signature on them, and choosing between them is a clinical decision, so a person has to make it.

### Counting, never ranking

A row of Needs attention is a tuple of counts $(n_1, \dots, n_m)$, one for each published line. We publish no function from that tuple to a single number. Such a function would be a risk score. It would need clinical validation, and it would hide which line was crossed.

## Limits and open questions

- **Only what was shared.** A patient who does not log or does not share looks the same as one who is well. The list shows days without sharing for this reason.
- **Close watch is not monitoring.** Alerts arrive when a phone can send them and someone at the desk looks.
- **A PIN is as careful as its owner.** A shared PIN defeats the signature's meaning. The audit log helps afterwards.
- **The clinic runs its own computers.** Their backups, their locks and their updates are the clinic's responsibility.
- **A signature shows who signed.** It does not show that the decision was right.

### Further reading

- [A network whose helpers cannot read the mail](/projects/whitepapers/platform), for pairing, sealing and what helpers learn.
- [A health record that lives on one phone](/projects/whitepapers/diabetes-app), for the patient's half.
