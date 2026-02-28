# GeneticFit - GA Training Plan Generator

A genetic algorithm that generates evidence-based, personalized training plans optimized across 8 fitness dimensions simultaneously.

## How It Works

The algorithm evolves a population of training plans over hundreds of generations, selecting for plans that best satisfy scientific training principles:

```
User Profile → GA (120-180 individuals × 200-350 generations) → Optimized Training Plan
```

### Fitness Dimensions (8 objectives)

| Dimension | What It Measures |
|-----------|-----------------|
| **Volume Adherence** | Weekly sets per muscle group within evidence-based ranges |
| **Exercise Balance** | Mix of compound + isolation, varied lever positions |
| **Effort Distribution** | RPE targets appropriate for experience level |
| **Recovery Compliance** | SRA model (48-72h between same muscle), per-session caps |
| **Goal Alignment** | Rep ranges and exercise selection matching the stated goal |
| **Session Balance** | Reasonable session length and exercise count |
| **Exercise Variety** | Unique exercise selection, no excessive repetition |
| **Muscle Coverage** | All trainable muscle groups receive adequate volume |

### Training Science Encoded

- **Volume targets**: Beginner 6-10, Intermediate 10-15, Advanced 15-20+ sets/muscle/week
- **SRA Model**: 48-72 hours between same muscle group training
- **Per-session cap**: 6-10 direct sets per muscle (diminishing returns beyond)
- **Exercise mix**: Compound + isolation with varied lever positions (lengthened/shortened)
- **RPE targets**: Beginner 6-8, Intermediate 7-9, Advanced 8-10
- **Periodization**: Mesocycles (4-6 weeks) + deload weeks
- **Progression**: Linear (beginner) → Double (intermediate) → Dynamic/wave (advanced)

## Usage

### As a CLI tool

```bash
node scripts/ga-runner.mjs '{
  "level": "intermediate",
  "goal": "hypertrophy",
  "frequency": 4,
  "equipment": ["barbell", "dumbbell", "cable", "machine", "bodyweight"],
  "injuries": [],
  "specialization": null,
  "duration": 8
}'
```

### As a Claude Code Skill

Place the entire directory at `~/.claude/skills/genetic-training-plan/` and trigger it with natural language:

- "Generate a training plan"
- "Build me a workout program"
- "I need a gym plan for 4 days a week"

### Input Parameters

| Parameter | Options | Default |
|-----------|---------|---------|
| `level` | `beginner`, `intermediate`, `advanced` | `beginner` |
| `goal` | `hypertrophy`, `strength`, `fat_loss` | `hypertrophy` |
| `frequency` | `3`, `4`, `5` (days/week) | `4` |
| `equipment` | Array of: `barbell`, `dumbbell`, `cable`, `machine`, `bodyweight`, `bands`, `kettlebell`, `ez_bar`, `smith_machine` | Full gym |
| `injuries` | Array of: `shoulder_impingement`, `rotator_cuff`, `lower_back`, `knee`, `elbow`, `wrist`, `hip` | `[]` |
| `specialization` | `chest`, `back`, `shoulders`, `biceps`, `triceps`, `glutes`, `quads`, `hamstrings`, or `null` | `null` |
| `duration` | `4`, `8`, `12` (weeks) | `8` |

### Output

JSON containing:
- **`plan`** - Complete training plan with sessions, exercises, sets, reps, RPE, rest
- **`fitnessScore`** - Overall optimization score (0-100)
- **`fitnessBreakdown`** - Score per dimension
- **`weeklyVolume`** - Sets per muscle group per week
- **`volumeRanges`** - Target ranges per muscle group
- **`exerciseLookup`** - Full exercise details keyed by ID

## Architecture

[![GeneticFit Architecture](docs/architecture.excalidraw)](docs/architecture.excalidraw)

## GA Architecture

### Adaptive Parameters

The algorithm adjusts itself based on problem difficulty:

| Profile Difficulty | Population | Generations | Elitism |
|-------------------|------------|-------------|---------|
| Easy (beginner 4x) | 120 | 200 | 4 |
| Medium (intermediate 5x) | 150 | 280 | 4 |
| Hard (advanced 3x) | 180 | 350 | 6 |

### Key Mechanisms

- **Tournament selection** (size 5) for parent selection
- **Uniform crossover** (80% rate) swapping session exercises between parents
- **Adaptive mutation** (15% base → up to 40% when fitness plateaus)
- **Repair operator** post-mutation: fills missing muscle groups, caps bloated sessions
- **Fresh individual injection** when stagnated >40 generations
- **Early termination** at fitness >95

### Chromosome Encoding

Each individual is a complete training plan:
```
Plan → Sessions[] → Exercises[] → { exerciseId, sets, reps, rpe, restSeconds, muscle }
```

## Exercise Database

70+ exercises across 12 muscle groups, each with:
- Primary and secondary muscle targets
- Equipment requirements
- Lever position (lengthened/shortened/mid)
- Difficulty rating
- Injury contraindications
- Ideal rep ranges

## Benchmark Results

| Profile | Fitness Score |
|---------|--------------|
| Beginner 3x full gym | 95.0 |
| Intermediate 4x full gym | 95.5 |
| Advanced 3x home gym (hardest) | 92-94 |
| Advanced 5x chest specialization | 95.1 |

## Split Selection

| Frequency | Split Type |
|-----------|-----------|
| 3x/week | Full Body (A/B/C) |
| 4x/week | Upper/Lower |
| 5x/week | Specialized (weak point focus) |

## File Structure

```
├── README.md
├── SKILL.md                    # Claude Code skill definition
├── docs/
│   └── architecture.excalidraw    # Architecture diagram (renders on GitHub)
├── scripts/
│   └── ga-runner.mjs           # Self-contained GA engine (Node.js)
└── workflows/
    └── generate-plan.md        # Output formatting guide
```

## Requirements

- Node.js 18+
- No external dependencies (fully self-contained)
