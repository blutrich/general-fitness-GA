---
name: genetic-training-plan
description: Generate personalized training plans using a genetic algorithm. Use when user says "training plan", "workout plan", "gym program", "generate program", "fitness plan", "/training-plan", "build me a program", "workout", "gym plan".
version: 1.0.0
---

# GeneticFit - GA Training Plan Generator

Generates evidence-based, personalized training plans using a genetic algorithm that optimizes across 7 fitness dimensions simultaneously.

<essential_principles>

## How It Works

The GA script at `~/.claude/skills/genetic-training-plan/scripts/ga-runner.mjs` is a self-contained Node.js script that:

1. Takes a JSON user profile as input
2. Runs 200 generations of evolution with 120-individual populations
3. Optimizes across: volume adherence (25%), exercise balance (15%), recovery/SRA (15%), goal alignment (15%), effort distribution (10%), session balance (10%), exercise variety (10%)
4. Outputs a complete training plan as JSON

## Training Science Encoded in the GA

- **Volume**: Beginner 6-10, Intermediate 10-15, Advanced 15-20+ sets/muscle/week
- **SRA Model**: 48-72 hours between same muscle group
- **Per-session cap**: 6-10 sets per muscle (diminishing returns beyond)
- **Exercise mix**: Compound + isolation, varied lever positions (lengthened/shortened)
- **RPE targets**: Beginner 6-8, Intermediate 7-9, Advanced 8-10
- **Periodization**: Mesocycles (4-6 weeks) + deload weeks
- **Progression**: Linear (beginner) → Double (intermediate) → Dynamic/wave (advanced)
- **70+ exercises** with equipment requirements, injury contraindications, and ideal rep ranges

</essential_principles>

<intake>

Gather this info from the user (ask what's missing, infer reasonable defaults for anything not specified):

1. **Experience Level**: beginner (0-1yr) / intermediate (1-3yr) / advanced (3+yr)
2. **Primary Goal**: hypertrophy / strength / fat_loss
3. **Days Per Week**: 3 / 4 / 5
4. **Available Equipment**: barbell, dumbbell, cable, machine, bodyweight, bands, kettlebell, ez_bar, smith_machine
5. **Injuries**: shoulder_impingement, rotator_cuff, lower_back, knee, elbow, wrist, hip (or none)
6. **Specialization** (optional): chest, back, shoulders, biceps, triceps, glutes, quads, hamstrings
7. **Program Duration**: 4 / 8 / 12 weeks
8. **Special Requests**: time constraints, exercise preferences, etc.

Default assumptions if not provided:
- Level: beginner
- Goal: hypertrophy
- Frequency: 4
- Equipment: full gym (barbell, dumbbell, cable, machine, bodyweight)
- Injuries: none
- Duration: 8 weeks

</intake>

<routing>

| User Input | Action |
|------------|--------|
| Provides profile info or says "generate" | → workflows/generate-plan.md |
| Wants quick plan with minimal info | → workflows/generate-plan.md (use defaults) |
| Wants to modify an existing plan | Rerun GA with adjusted profile |
| Asks about the science | Explain from essential_principles |

</routing>

<execution>

## How to Run the GA

### Step 1: Build the profile JSON
```json
{
  "level": "intermediate",
  "goal": "hypertrophy",
  "frequency": 4,
  "equipment": ["barbell", "dumbbell", "cable", "machine", "bodyweight"],
  "injuries": [],
  "specialization": null,
  "duration": 8
}
```

### Step 2: Execute the script
```bash
node ~/.claude/skills/genetic-training-plan/scripts/ga-runner.mjs '<profile JSON>'
```

The script outputs JSON to stdout and progress to stderr.

### Step 3: Parse and present the results

The output JSON contains:
- `plan` - The complete training plan with sessions, exercises, sets, reps, RPE, rest
- `fitnessScore` - Overall optimization score (0-100)
- `fitnessBreakdown` - Score per dimension (volumeAdherence, exerciseBalance, etc.)
- `weeklyVolume` - Sets per muscle group per week
- `volumeRanges` - Target ranges per muscle group
- `exerciseLookup` - Full exercise details keyed by ID

### Step 4: Format the output beautifully

Present the plan as:

#### Plan Overview
Table with: split type, frequency, level, goal, progression model, mesocycle length, fitness score

#### Weekly Schedule
For each session, a table:
| # | Exercise | Sets | Reps | RPE | Rest | Target |
|---|----------|------|------|-----|------|--------|

Include exercise type tags (compound/isolation) and lever position (lengthened/shortened).

#### Weekly Volume Summary
Show sets per muscle group with target ranges. Flag any under/over.

#### Periodization
Show mesocycle timeline with volume/intensity progression and deload weeks.

#### Recovery Protocol
Sleep, nutrition (goal-specific), rest periods, deload protocol, monitoring.

#### Progression Instructions
Based on level: linear / double / dynamic progression explained step by step.

</execution>

<success_criteria>

- GA script runs successfully and returns valid JSON
- Fitness score > 70 (ideally > 80)
- All exercises match available equipment
- No exercises conflict with stated injuries
- Volume is within target ranges for the level
- Plan is presented in a clear, actionable format
- Periodization and progression are included
- Recovery guidelines are included

</success_criteria>
