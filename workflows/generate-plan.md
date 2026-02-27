# Generate Training Plan Workflow

## Step 1: Collect User Profile

Ask the user for (or infer from context):
- level, goal, frequency, equipment, injuries, specialization, duration

Build the profile JSON.

## Step 2: Run the Genetic Algorithm

```bash
node ~/.claude/skills/genetic-training-plan/scripts/ga-runner.mjs '<PROFILE_JSON>'
```

Capture stdout (the JSON result). The stderr shows progress (Gen 0, 50, 100, 150, 200).

## Step 3: Parse Results

The JSON output has this structure:
```
{
  plan: {
    sessions: [{ label, day, exercises: [{ exerciseId, sets, reps, rpe, restSeconds, muscle }] }],
    splitType, level, goal, frequency, specialization,
    progression: { type, desc },
    mesocycleWeeks,
    advancedMethods: [{ name, description, for }]
  },
  fitnessScore: number (0-100),
  fitnessBreakdown: { volumeAdherence, exerciseBalance, effortDistribution, recoveryCompliance, goalAlignment, sessionBalance, exerciseVariety },
  weeklyVolume: { chest: N, back: N, ... },
  volumeRanges: { chest: { min, max }, ... },
  exerciseLookup: { exerciseId: { name, primary, secondary, type, equipment, leverPosition, ... } }
}
```

## Step 4: Present the Plan

### Header
```
## Your Personalized Training Plan
**Fitness Score: XX/100** | Split: TYPE | Frequency: Nx/week | Goal: GOAL
**Progression: TYPE** | Mesocycle: N weeks + deload
```

### For each session:
```
### Session Name (Day X)
Estimated time: ~XX min | Total sets: XX

| # | Exercise | Type | Sets x Reps | RPE | Rest | Muscle |
|---|----------|------|-------------|-----|------|--------|
| 1 | Name     | C/I  | 3 x 8-10   | 8   | 2m   | Chest  |
```

Use `exerciseLookup[exerciseId].name` to get exercise names.
Tag compound exercises differently from isolation.
Note lever position (lengthened/shortened) when relevant.

### Volume Summary
```
| Muscle Group | Weekly Sets | Target Range | Status |
|-------------|-------------|--------------|--------|
| Chest       | 12          | 10-15        | OK     |
```

### Periodization
Show mesocycle blocks:
- Mesocycle 1 (Weeks 1-N): Volume 100%, RPE 7-9
- Deload (Week N+1): Volume 50%, RPE 5-6
- Mesocycle 2 (Weeks N+2 to M): Volume 110%, RPE 7.5-9.5
- etc.

### Advanced Methods (if any)
List each method with when to apply it.

### Recovery
- Sleep: 7-9 hours
- Nutrition: Goal-specific (surplus for hypertrophy, deficit for fat loss)
- Rest periods: 2-3min compounds, 1-2min isolation
- Deload: Every N weeks, 50% volume, RPE 5-6

### Progression Instructions
- **Linear**: Add 2.5kg upper / 5kg lower when you hit the top of rep range for all sets
- **Double**: Hit top of rep range for all sets → add weight and drop to bottom of range
- **Dynamic**: Follow the volume wave across mesocycles, increase by 1-2 sets/week

## Step 5: Offer Follow-ups

Ask if the user wants to:
- Regenerate with different parameters
- Swap specific exercises
- Adjust volume for specific muscles
- See the full fitness breakdown
- Export the plan
