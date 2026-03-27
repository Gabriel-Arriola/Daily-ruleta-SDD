# Delta for Ruleta Domain

## ADDED Requirements

### Requirement: Ruleta MUST draw dynamic number of slices

The system SHALL generate a roulette with N equal‑sized slices, where N equals the number of participants currently available for selection.

#### Scenario: Roulette with 5 participants

- GIVEN 5 participants imported and no one selected yet
- WHEN the roulette renders
- THEN it shows 5 slices of equal angular size (72° each)
- AND each slice is labeled with a participant's name

#### Scenario: Roulette after some selections

- GIVEN 5 participants, 2 already selected
- WHEN the roulette re‑renders
- THEN it shows 3 slices for the remaining participants
- AND the slices are recalculated to equal angular size (120° each)

### Requirement: Ruleta MUST disable selection when round exhausted

The system SHALL disable the "Siguiente" button and enable the "Reset" button when all participants have been selected in the current round.

#### Scenario: Button state after round exhaustion

- GIVEN all participants have been selected
- WHEN the last participant is selected
- THEN the "Siguiente" button becomes disabled
- AND the "Reset" button becomes enabled

#### Scenario: Reset button re‑enables selection

- GIVEN round exhausted and "Siguiente" disabled
- WHEN the user clicks "Reset"
- THEN the participant list is restored to full
- AND the "Siguiente" button becomes enabled again
- AND the "Reset" button becomes disabled (or hidden)

## MODIFIED Requirements

### Requirement: RondaManager SHOULD handle edge cases with 1-2 participants (existing)

The system SHALL still skip the roulette animation for 1 or 2 participants, but the dynamic slice count MUST still reflect the actual number of participants.

#### Scenario: Single participant – no animation but correct slice count

- GIVEN only 1 participant
- WHEN the roulette renders
- THEN the slice count is 1 (full circle)
- AND the selection happens without animation

#### Scenario: Two participants – correct slice count

- GIVEN 2 participants
- WHEN the roulette renders
- THEN the slice count is 2 (180° each)
- AND the selection happens without animation

## REMOVED Requirements

### Requirement: RondaManager MUST reshuffle when all participants participated (existing)

(Reason: The new behavior is to end the round and require a manual reset instead of automatically reshuffling.)