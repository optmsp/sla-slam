# Ticket Tornado -- Helpdesk Card Game Design

## Overview

A browser-based card game where players survive a day at an MSP helpdesk. Tickets arrive with SLA countdowns, and players use action cards to resolve them before breaches tank client satisfaction. 2-5 minute sessions, 4 playable roles, escalating from realistic to absurd comedy.

**Purpose:** Marketing / brand awareness for [Brand] -- an IT MSP helpdesk management platform.
**Platform:** Standalone web page (Phaser.js), embeddable in-app later via iframe.
**Lead capture:** None in v0.1 -- pure brand awareness with subtle logo/CTA placement.

---

## Core Game Loop

**Structure:** 5 rounds representing a workday (Morning, Late Morning, Lunch Rush, Afternoon, End of Day).

Each round:

1. **Ticket Phase** -- 2-4 ticket cards appear with SLA countdowns (more tickets as rounds progress)
2. **Action Phase** -- Play action cards from your hand (4-5 cards) onto tickets to resolve them
3. **SLA Phase** -- Unresolved tickets tick down. SLA breach = satisfaction drop. Toast: "Should have escalated this one..."
4. **Draw Phase** -- Discard played cards, draw back to hand size

**Win condition:** Survive all 5 rounds with satisfaction above zero.

**Escalation is a GOOD mechanic:** "Escalate" is an action card that buys SLA time or brings in a specialist. SLA breach is the penalty for NOT escalating. This aligns with [Brand]'s product messaging.

---

## Roles & Starting Decks

Each role has a unique starting deck of 10 cards (4-5 shared basics + 3-4 signature cards).

### Service Manager -- "You see the big picture."
- **Reprioritize** -- swap SLA timers between two tickets
- **Escalate to Tier 2** -- instantly resolve a P2 or lower
- **Set Expectations** -- add +1 round to all active SLA clocks
- Playstyle: Strategic board management. Weakness: can't handle P1s directly.

### Dispatcher / Service Coordinator -- "You keep the machine running."
- **Reassign** -- move a ticket to background queue, auto-resolves next round
- **Escalate** -- convert any ticket to a lower priority
- **Stack & Batch** -- resolve two same-category tickets with one action
- Playstyle: Efficiency/combos. Weakness: lower individual resolve power.

### Tech -- "You fix things. Personally."
- **Remote In** -- instantly resolve any P2/P3
- **Google It** -- wild card, 70% resolve / 30% makes it worse
- **Percussive Maintenance** -- resolve any hardware ticket instantly
- Playstyle: High single-target firepower. Weakness: gets overwhelmed by volume.

### Owner -- "You write the checks."
- **Throw Money At It** -- resolve any ticket but costs budget points
- **Hire Contractor** -- extra card in hand for 2 rounds
- **Apologize Profusely** -- reset client patience, doesn't resolve ticket
- Playstyle: Powerful but expensive. Weakness: budget is a second lose condition.

### Shared Basic Cards (all roles)
- **Acknowledge** -- +1 SLA round to one ticket
- **Basic Troubleshoot** -- resolves any P3
- **Update Client** -- prevents satisfaction loss from one SLA breach this round

---

## Ticket Design

Each ticket: **Title**, **Category**, **Priority (P1-P3)**, **SLA countdown**, **Flavor text**.

### Categories
- Network, Hardware, Software, User Error, Wildcard

### Examples by Difficulty

**Rounds 1-2 (Realistic):**
- "Password Reset" (User Error, P3) -- "They swear they didn't change it."
- "Printer Won't Print" (Hardware, P3) -- "It's always the printer."
- "Outlook Is Slow" (Software, P2) -- "It's been slow since 2014, but today it's urgent."
- "VPN Won't Connect" (Network, P2) -- "They're at a Starbucks on hotel wifi."
- "Monitor Is Black" (Hardware, P3) -- "Have you tried turning it on?"

**Rounds 3-4 (Getting Spicy):**
- "Whole Office Down" (Network, P1) -- "Someone unplugged the switch to charge their phone."
- "Backups Haven't Run" (Software, P1) -- "Since... let me check... November."
- "Shared Drive Missing" (Software, P2) -- "It has 10 years of files. No, there's no other copy."
- "CEO Can't Print" (Hardware, P1) -- "It's a P3 but it's the CEO, so..."
- "Ransomware Pop-up" (Wildcard, P1) -- "They clicked the link. They always click the link."

**Round 5 (Absurd):**
- "Server Room Flooding" (Hardware, P1) -- "The AC unit above the rack finally gave up."
- "Crypto Miner on DC" (Wildcard, P1) -- "The intern thought it was a screen saver."
- "CEO's Kid Broke Prod" (Wildcard, P1) -- "He was 'helping' during Take Your Kid to Work Day."
- "Comic Sans Emergency" (User Error, P2) -- "Karen wants all company emails in Comic Sans. HR is involved."
- "Fax Machine Request" (Hardware, P3) -- "It's 2026. They want a fax machine. They're serious."

**v0.1 scope:** ~25-30 unique tickets. Each game draws a random subset for variety.

**SLA breach flavor:** When a ticket breaches, its flavor text changes to an angrier/funnier version. E.g., "Printer Won't Print" becomes "The printer is now making a noise that concerns facilities."

---

## UI / Visual Design

**Style:** Retro pixel-art meets corporate IT. Pixel font, muted office colors (grays, blues), bright accents for urgency (red SLA, green resolves). CRT scanlines optional.

**Screen Flow:**
1. Title Screen -- logo, brand logo, "Play"
2. Role Select -- 4 cards, pick one
3. Game Board -- main play area
4. Round Transition -- splash with joke one-liner
5. Results Screen -- score, rating, share, brand CTA

**Game Board Layout:**
```
+------------------------------------------+
|  Round: 3/5    Satisfaction: [########--] |
|  SLA Breaches: 1    Role: Dispatcher      |
+------------------------------------------+
|                                          |
|  [ Ticket ]  [ Ticket ]  [ Ticket ]     |
|   P1 - 1rnd   P2 - 2rnd   P3 - 3rnd    |
|                                          |
+------------------------------------------+
|  YOUR HAND:                              |
|  [Reassign] [Escalate] [Acknowledge]     |
|  [Stack&Batch] [Basic Troubleshoot]      |
+------------------------------------------+
```

**Interactions:**
- Drag action card onto ticket (desktop) or tap-tap (mobile)
- Tickets glow red as SLA gets low, pulse at 1 round
- Resolved tickets fly off with a "ding"
- SLA breach: screen shake + angry client sound

**Mobile-first:** Big touch targets, horizontal hand scroll, vertical board stack on narrow screens.

**Assets for v0.1:** Colored rectangles with nice typography -- no custom pixel art needed yet.

---

## Phaser.js Architecture

```
src/
  main.js            -- Phaser config, scene registration
  scenes/
    Boot.js           -- Load assets
    Title.js          -- Title screen
    RoleSelect.js     -- Pick your role
    Game.js           -- Main game loop
    Results.js        -- Score + share
  entities/
    Ticket.js         -- Ticket card sprite + data
    ActionCard.js     -- Action card sprite + data
    SLATimer.js       -- Visual countdown
  data/
    tickets.json      -- Ticket definitions
    roles.json        -- Role definitions + starting decks
    actions.json      -- Action card definitions
  ui/
    HUD.js            -- Satisfaction bar, round counter, role badge
    ShareButton.js    -- Generate share text
  utils/
    DeckManager.js    -- Shuffle, draw, discard
    GameState.js      -- Central state management
```

---

## Results & Sharing

**Score formula:**
- Tickets resolved: +10 each
- SLA breaches avoided: +5 each
- Rounds survived: +20 each
- Satisfaction remaining: +1 per %
- Role-specific bonus: +15 for unique achievements

**Ratings:**

| Score | Title | Tagline |
|---|---|---|
| 0-50 | Resume Updated | "LinkedIn is that way..." |
| 51-100 | Survived Somehow | "The tickets won, but you're still employed." |
| 101-150 | SLA Survivor | "Clients are mildly satisfied. That's the dream." |
| 151-200 | Help Desk Hero | "You actually... handled it? All of it?" |
| 200+ | MSP Legend | "They're naming the server room after you." |

**Share:** Copy-to-clipboard text for Twitter/LinkedIn/Slack. No image generation in v0.1.

**Brand integration:**
- Logo on title + results screens
- "Powered by [Brand]" footer during gameplay
- Results CTA: "Want to manage a real helpdesk without the chaos? [Brand] makes it easy." + link
- No popups, no gates, no interruptions
