# 🌀 PROJECT: RETRO PORTAL PUZZLE

## 1. PROJECT OVERVIEW

Create a polished **2D top-down puzzle game inspired by the core idea of portal-based puzzle games**, presented as a fictional lost retro PC game from the late 1990s / early 2000s.

The game must be:

- 2D top-down
- Keyboard-only
- Puzzle-focused
- Handcrafted rather than procedurally random
- Retro, cohesive, and atmospheric
- Easy to understand but increasingly difficult
- Small in scope and highly polished

Do **not** attempt to recreate Portal 2 itself. Do not use copyrighted Portal characters, dialogue, music, textures, level layouts, or other assets. Create an original game, world, visual identity, terminology, puzzles, and story.

### Working title

**PARALLAX**

The title may be changed later if a better original name is found.

---

# 2. DESIGN PHILOSOPHY

The game should feel like:

> "A mysterious experimental puzzle game that someone discovered on an old PC."

Prioritize:

1. Puzzle quality
2. Responsiveness
3. Readability
4. Retro atmosphere
5. Level progression
6. Polish
7. Technical simplicity

Do NOT prioritize:

- Huge maps
- Open worlds
- Multiplayer
- Character customization
- Inventory systems
- Crafting
- Procedural generation
- Skill trees
- RPG mechanics
- Unnecessary cutscenes
- Bloated settings
- Online functionality

The project should remain a **small, focused puzzle game**.

---

# 3. CORE GAMEPLAY

The player controls a small test subject inside isolated puzzle chambers.

The main mechanic is the ability to place two linked portals:

- BLUE portal
- ORANGE portal

Entering one portal exits through the other.

The player must manipulate:

- Their own movement
- Cubes
- Buttons
- Doors
- Lasers
- Mirrors
- Moving platforms
- Timing
- Portal placement

to reach the chamber exit.

---

# 4. KEYBOARD-ONLY CONTROLS

The game must be completely playable without a mouse.

### Default controls

| Key | Action |
|---|---|
| W / ↑ | Move up |
| A / ← | Move left |
| S / ↓ | Move down |
| D / → | Move right |
| Q | Place/activate BLUE portal |
| E | Place/activate ORANGE portal |
| SPACE | Pick up / drop cube |
| R | Restart current chamber |
| ESC | Pause |
| ENTER | Confirm/menu selection |

Allow WASD and arrow keys simultaneously.

There must be no mandatory mouse interaction.

---

# 5. PORTAL SYSTEM

## Portal rules

Each chamber may contain surfaces where portals are allowed.

The player can have:

- One BLUE portal
- One ORANGE portal

Placing a new portal replaces the previous portal of that color.

If both portals exist:

- Enter BLUE → exit ORANGE
- Enter ORANGE → exit BLUE

## Portal restrictions

Portals cannot be placed on:

- Decorative objects
- Glass
- Moving hazards
- Certain special surfaces
- Outside the chamber
- Invalid geometry

Invalid placement should produce a subtle retro error effect.

## Portal visuals

Use distinct visual language:

BLUE:
- Cool cyan/blue
- Soft glow
- Pixel particles

ORANGE:
- Warm orange
- Soft glow
- Pixel particles

Avoid modern glossy AAA visuals.

---

# 6. MOVEMENT

Movement should feel:

- Responsive
- Precise
- Slightly arcade-like
- Easy to control

Avoid slippery controls unless a specific puzzle mechanic intentionally introduces them.

The player should never feel like they are fighting the controls.

---

# 7. CUBE SYSTEM

Introduce movable cubes.

The player can:

- Walk into/push cubes where appropriate
- Pick up cubes using SPACE
- Carry one cube
- Drop cubes using SPACE

Cubes can interact with:

- Buttons
- Doors
- Lasers
- Mirrors
- Portals
- Moving platforms

Cube behavior must be deterministic and predictable.

---

# 8. BUTTONS

Buttons activate when:

- The player stands on them
- A cube is placed on them
- A special object activates them

Buttons may control:

- Doors
- Lasers
- Platforms
- Barriers
- Other puzzle elements

Use clear visual feedback.

Example:

OFF:
`[ ◉ ]`

ON:
`[ ● ]`

---

# 9. DOORS

Doors should clearly communicate their state.

States:

- Locked
- Open
- Opening
- Closing

A chamber exit should be visually distinct from ordinary doors.

The player completes a level by reaching the exit after satisfying its conditions.

---

# 10. LASER SYSTEM

Later levels introduce lasers.

Lasers:

- Travel in straight lines
- Are visually obvious
- Reset the player when touched
- Can be blocked or redirected

Introduce mirrors after the player understands basic laser behavior.

---

# 11. MIRRORS

Mirrors redirect lasers.

Keep the system simple.

Possible orientations:

- /
- \

The player can manipulate mirror blocks.

Do not create unnecessarily complicated optics simulation.

The objective is understandable puzzle logic, not physics research.

---

# 12. MOVING PLATFORMS

Moving platforms can travel:

- Horizontally
- Vertically

Use fixed paths.

Do not create unpredictable physics.

Moving platforms can be controlled by:

- Buttons
- Timers
- Permanent loops

---

# 13. RESET / FAILURE

Failure should never be frustrating.

Examples:

- Touching a laser
- Falling into a hazard
- Entering a dangerous area

The player should reset quickly.

Recommended sequence:

1. Brief visual/audio feedback
2. Player reset
3. Chamber remains intact
4. Portals reset if appropriate

Target reset time:

**Under 1 second whenever possible.**

---

# 14. LEVEL STRUCTURE

Build a small handcrafted campaign.

Target:

**12 chambers**

Each chamber should introduce or combine mechanics.

---

# 15. STARTER CAMPAIGN

## CHAMBER 01 — WAKE UP

### Mechanics
- Movement
- Basic interaction
- Exit

### Purpose
Teach movement and the existence of test chambers.

### Layout
A simple room with:

- Starting area
- Small obstacle
- Exit door

No portals yet.

### Goal
Reach the exit.

---

## CHAMBER 02 — FIRST LINK

### Mechanics
- Blue portal
- Orange portal
- Basic teleportation

### Layout
Two separated areas with a blocked wall between them.

The player must create a portal connection to cross.

### Goal
Understand:

**"Enter one → exit the other."**

---

## CHAMBER 03 — CARRY THE WEIGHT

### Mechanics
- Cube
- Button
- Door
- Portals

### Layout
The exit is locked.

A cube is located in another section.

The player must transport the cube through portals and place it on the button.

### Goal
Open the exit.

---

## CHAMBER 04 — TWO SIDES

### Mechanics
- Cube
- Multiple buttons
- Portal placement

Introduce a puzzle where the player must think about portal positioning rather than simply transporting an object.

### Goal
Activate two mechanisms in the correct sequence.

---

## CHAMBER 05 — MOMENTUM

### Mechanics
- Portal traversal
- Launching/momentum

Introduce a simple momentum mechanic.

The player enters a portal with movement and exits with corresponding directional momentum.

Keep the physics forgiving.

### Goal
Reach a previously inaccessible upper section.

---

## CHAMBER 06 — DON'T TOUCH THE LIGHT

### Mechanics
- Laser
- Cube
- Button

The laser blocks the exit.

The cube must be positioned to interrupt the laser.

### Goal
Disable the laser and escape.

---

## CHAMBER 07 — REFLECTION

### Mechanics
- Laser
- Mirror
- Button

Introduce a mirror.

The player must redirect a laser onto a receiver.

### Goal
Activate the exit mechanism.

---

## CHAMBER 08 — MOVING PARTS

### Mechanics
- Moving platform
- Portal
- Timing

The player must use a moving platform and portals to cross a large chamber.

### Goal
Reach the exit.

---

## CHAMBER 09 — WEIGHT AND LIGHT

### Mechanics
- Cube
- Button
- Laser
- Portal

Combine previously learned mechanics.

The player must:

1. Move the cube
2. Redirect/interrupt the laser
3. Open a door
4. Transport themselves through a portal

---

## CHAMBER 10 — THE WRONG WAY

### Mechanics
- Multiple portal positions
- Misleading paths
- Timing

Create a puzzle where the obvious solution is intentionally incomplete.

The player must understand that portal placement can change the route entirely.

---

## CHAMBER 11 — SYSTEM FAILURE

### Mechanics
- Moving platforms
- Lasers
- Mirrors
- Cubes
- Portals

The chamber introduces a slightly chaotic environment.

Some systems activate/deactivate in sequence.

The player must remain calm and understand the environment.

---

## CHAMBER 12 — PARALLAX

### Mechanics
Everything learned so far.

This is the final chamber.

It should feel like a culmination rather than simply being larger.

Use:

- Portals
- Cubes
- Buttons
- Lasers
- Mirrors
- Moving platforms
- Momentum

The final solution should require the player to combine several concepts.

After completion, show:

> PARALLAX COMPLETE

Then a short mysterious ending screen.

Do NOT create a huge cinematic ending.

---

# 16. DIFFICULTY CURVE

Difficulty should increase through **new ideas**, not arbitrary complexity.

Recommended progression:

### Early
Teach one mechanic at a time.

### Middle
Combine two or three mechanics.

### Late
Require the player to reason several steps ahead.

Never introduce a mechanic and immediately demand mastery of it.

---

# 17. LEVEL DESIGN RULES

Every puzzle should have:

- A clear objective
- A logical solution
- Readable visual clues
- A reset path
- No unavoidable soft-locks

Avoid:

- Pixel-perfect positioning
- Random outcomes
- Unclear switches
- Invisible mechanics
- Arbitrary solutions
- Trial-and-error as the primary gameplay loop

The player should feel:

> "Ohhh, I understand."

Not:

> "How was I supposed to know that?"

---

# 18. RETRO VISUAL STYLE

The game should resemble a polished lost PC game from approximately:

**1997–2003**

Visual characteristics:

- Low-resolution presentation
- Pixel-art textures
- Limited color palette
- Chunky geometry
- Slight dithering
- Simple lighting
- Pixel particles
- Retro interface
- Minimal but expressive animation

Avoid:

- Generic modern gradients
- Excessive bloom
- Photorealism
- Hyper-detailed textures
- Generic AI-generated fantasy environments
- Modern mobile-game UI

The environment should feel like a strange experimental laboratory.

---

# 19. ENVIRONMENT DESIGN

Primary environment:

**Retro experimental laboratory**

Include:

- Metal floors
- Concrete walls
- Industrial panels
- Warning stripes
- Cables
- Small screens
- Old computers
- Mechanical doors
- Pipes
- Test markings
- Maintenance areas

The environment should gradually deteriorate.

Early chambers:
Clean and controlled.

Late chambers:
Damaged, flickering, unstable, mysterious.

---

# 20. UI

The UI should feel like old computer software.

Main menu:

```text
========================

       PARALLAX

      [ START TEST ]

      [ CHAMBERS ]

      [ OPTIONS ]

      [ QUIT ]

========================
```

Use:

- Pixel font
- Minimal interface
- CRT-inspired effects
- Simple animations

Do not over-design the UI.

---

# 21. AUDIO

Use original or properly licensed audio only.

Audio direction:

- 8-bit / early PC-inspired
- Mechanical clicks
- Low-fi ambience
- Electrical hum
- Portal activation sounds
- Door mechanisms
- Button clicks
- Laser hum
- Failure beep
- Level-complete sound

Music should be subtle.

The puzzle should remain the focus.

---

# 22. ATMOSPHERE

The game should gradually become mysterious.

Do not explain everything.

Use environmental storytelling:

- Strange computer messages
- Corrupted test labels
- Abandoned maintenance areas
- Flickering lights
- Unexpected chamber changes
- Short cryptic messages

Keep the story minimal.

The player should primarily be solving puzzles.

---

# 23. LEVEL DATA ARCHITECTURE

Levels should be data-driven.

Do NOT hardcode every chamber directly into gameplay logic.

A level should define things such as:

- Grid size
- Walls
- Floor
- Portal surfaces
- Player spawn
- Exit
- Cubes
- Buttons
- Doors
- Lasers
- Mirrors
- Moving platforms
- Special objects

Use a simple format appropriate for the selected engine.

Example conceptual structure:

```json
{
  "id": "chamber_03",
  "player_spawn": [2, 2],
  "exit": [14, 8],
  "objects": [
    {
      "type": "cube",
      "position": [6, 5]
    },
    {
      "type": "button",
      "position": [12, 8]
    }
  ]
}
```

The exact implementation can differ depending on the engine.

---

# 24. DEBUG / LEVEL TEST MODE

Include a developer/debug mode.

Useful features:

- Restart level
- Skip chamber
- Show collision boundaries
- Show portal-valid surfaces
- Show object IDs
- Reset all objects
- Toggle invulnerability
- Teleport player
- Reload level

Keep debug tools disabled in the normal game.

---

# 25. ENGINE / TECHNOLOGY

Use a lightweight engine appropriate for a 2D game.

Preferred choices:

- Godot
- GameMaker
- Another lightweight 2D engine if there is a strong reason

If the development environment is already established, use it rather than introducing unnecessary technology.

Avoid adding frameworks or dependencies without a clear reason.

---

# 26. CODE QUALITY

The code should be:

- Modular
- Readable
- Maintainable
- Data-driven
- Easy to extend

Separate major systems such as:

- Player
- Portal manager
- Portal traversal
- Cubes
- Buttons
- Doors
- Lasers
- Mirrors
- Platforms
- Level manager
- UI
- Audio
- Save/high-score state

Do not create one giant script.

---

# 27. SAVE SYSTEM

Keep saving simple.

Save:

- Unlocked chambers
- Best completion time per chamber
- Settings

No account system.

No cloud backend.

No database server.

Local save data only.

---

# 28. PERFORMANCE

The game should run smoothly on ordinary modern laptops.

Do not over-engineer optimization.

Avoid unnecessary:

- Real-time simulations
- Heavy shaders
- Massive particle systems
- High-resolution assets
- Background processes

---

# 29. ANTI-AI-SLOP RULES

This is extremely important.

Do NOT produce:

- Generic AI-looking UI
- Random gradients everywhere
- Excessive rounded cards
- Huge text everywhere
- Generic futuristic HUDs
- Random neon colors
- Unnecessary animations
- Stock-looking environments
- Unrelated visual effects
- Feature bloat
- Placeholder assets left in the final build

Every visual element should have a purpose.

Every gameplay mechanic should support the puzzle experience.

Every level should be intentionally designed.

The game should feel **authored**, not generated.

---

# 30. POLISH REQUIREMENTS

Before considering the project complete:

- Movement must feel responsive.
- Portal placement must feel reliable.
- Portal traversal must never randomly fail.
- Collision must be predictable.
- Cubes must behave consistently.
- Buttons must visibly react.
- Doors must communicate their state.
- Lasers must be readable.
- Level resets must be fast.
- Menus must work entirely with the keyboard.
- No obvious placeholder content should remain.
- No broken levels.
- No soft-locks.
- No missing assets.
- No console errors during normal gameplay.

---

# 31. DEVELOPMENT ORDER

Build in this order:

### Phase 1 — Foundation
- Project setup
- Player movement
- Collision
- Camera
- Basic chamber

### Phase 2 — Portal prototype
- Blue portal
- Orange portal
- Portal surfaces
- Portal traversal

### Phase 3 — Puzzle objects
- Cubes
- Buttons
- Doors
- Exit

### Phase 4 — Advanced mechanics
- Momentum
- Lasers
- Mirrors
- Moving platforms

### Phase 5 — Campaign
- Implement all 12 chambers
- Tune difficulty
- Test every solution

### Phase 6 — Presentation
- Pixel-art style
- UI
- Audio
- Effects
- Menus

### Phase 7 — Polish
- Bug fixing
- Input testing
- Level balancing
- Performance
- Final cleanup

Do not build all systems simultaneously.

---

# 32. MVP RULE

If development starts becoming too complicated:

**Reduce features, not polish.**

The minimum complete game must contain:

- Keyboard movement
- Working portals
- Cubes
- Buttons
- Doors
- At least 6 polished chambers
- Start/menu screen
- Restart functionality
- Complete win condition

The remaining chambers and advanced mechanics can be added afterward.

---

# 33. FINAL PRODUCT TARGET

The finished project should feel like:

> A small, surprisingly polished retro puzzle game that could genuinely have existed on an old PC.

It should be:

**Simple to understand.  
Difficult to master.  
Satisfying to solve.  
Distinctive to look at.  
Fun to replay.**

Do not try to make the biggest possible game.

Make a **small game that feels finished.**

---

# 34. FIRST IMPLEMENTATION TASK

Start by creating the playable prototype.

The first milestone must contain:

1. Main menu
2. Chamber 01
3. Keyboard-only movement
4. Collision
5. Chamber exit
6. Restart button
7. Basic retro visual style
8. Basic sound feedback

Then implement Chamber 02 with the portal system.

Do not move to advanced mechanics until the basic portal interaction feels reliable.

After each milestone, test the game and fix issues before continuing.

**Build deliberately. Keep scope controlled. Polish everything that remains.**
