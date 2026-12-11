# Ultimatrix - Ben 10 Ultimate Alien Bedrock Add-on

Ultimatrix is a Minecraft Bedrock Edition add-on that adds a wearable, craftable Ultimatrix device transforming the player into six classic aliens, each with a normal form and an evolvable Ultimate form. The add-on is built around a wearable chest-slot item, a scripted transformation system with passive effects, an energy and cooldown recharge system, an area signature ability for every alien, and a crafting recipe using emeralds, iron ingots and redstone. Transformations are driven by a behavior pack script using the official Minecraft Bedrock scripting API, with a companion resource pack providing the item texture.

## Install

1. Get the two pack folders, `Ultimatrix_BP` (behavior pack) and `Ultimatrix_RP` (resource pack), packaged as `.mcaddon`/`.mcpack` files or as folders.
2. Open the `.mcaddon` file with Minecraft Bedrock Edition (or copy the folders into `development_behavior_packs` and `development_resource_packs`).
3. Create or edit a world, and activate the Ultimatrix behavior pack and resource pack under Add-Ons.
4. Enable the "Beta APIs" experimental toggle, required for the scripting API used by the transformation logic.
5. Start the world.

## Use

1. Craft the Ultimatrix at a crafting table in this pattern (E = emerald, I = iron ingot, R = redstone):
   - Row 1: E I R
   - Row 2: I R I
   - Row 3: E I R
2. Wear the Ultimatrix in the chest armor slot.
3. Right-click / hold Use with the Ultimatrix to transform into a random alien (normal form).
4. Use the item again while transformed to evolve into the Ultimate form; use again to return to the normal form.
5. Sneak + Use while transformed to revert to human; you gain a small instant energy bonus (+5%).
6. Sneak + Jump while transformed to trigger your alien's signature ability: an area attack that damages-zone slows and pushes on nearby mobs; Swampfire also ignites the ground under targets.

### Energy system
- Transforming to a normal form costs 15% energy; evolving to an Ultimate form costs 40%; a signature ability costs 10%.
- While transformed, 2% energy drains every 5 seconds. At 0% the Ultimatrix forces a "timed out" revert.
- While human, energy recharges at 1% per second.

### Aliens
- Swampfire: fire resistance, strength, regeneration. Ultimate: stronger strength and regeneration.
- Humungousaur: resistance, strength, slight slowness (heavy tank). Ultimate: much higher resistance and strength.
- Big Chill: slow falling glide, invisibility, water breathing. Ultimate: adds speed.
- Echo Echo: speed, jump boost. Ultimate: stronger speed and jump.
- Spidermonkey: haste, speed, jump boost. Ultimate: stronger haste.
- Alien X: high resistance, strength, jump boost, slow falling. Ultimate: maximum resistance and strength.

## Notes and limitations
- The resource pack needs an item texture file named `ultimatrix.png` placed in `textures/items/`; without it the item shows a missing texture but remains fully functional.
- Effects are refreshed periodically while transformed; transformations use vanilla status effects, so particle appearances are limited to effects and particles.
- Alien selection is random on each transformation (Ben's dial). Selecting a specific alien by name is not implemented in this version.
- Requires Minecraft Bedrock 1.26.40+ with the Beta APIs experiment enabled.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/393b11aa-063b-43c8-8852-25eea2ec3d4d?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=393b11aa-063b-43c8-8852-25eea2ec3d4d
