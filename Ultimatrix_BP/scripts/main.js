import { world, system, ItemStack, EquipmentSlot } from "@minecraft/server";

// ---- Ultimatrix state -------------------------------------------------
// key: player id -> { form: string|null, ultimate: bool, energy: 0..100, transforming: bool, abilityLock: 0 }
const players = new Map();

const ALIENS = [
  "swampfire",
  "humungousaur",
  "bigchill",
  "echoecho",
  "spidermonkey",
  "alienx"
];

const MAX_ENERGY = 100;

function getState(player) {
  let s = players.get(player.id);
  if (!s) {
    s = { form: null, ultimate: false, energy: MAX_ENERGY, transforming: false, lock: 0 };
    players.set(player.id, s);
  }
  return s;
}

function clearEffects(player) {
  for (const e of [
    "speed", "haste", "strength", "resistance", "jump_boost", "regeneration",
    "fire_resistance", "invisibility", "night_vision", "water_breathing",
    "slow_falling", "health_boost", "weakness", "slowness", "mining_fatigue"
  ]) {
    try { player.removeEffect(e); } catch (err) { /* effect not present */ }
  }
}

function applyForm(player, state) {
  clearEffects(player);
  const t = state.ultimate ? "ultimate_" : "";
  switch (state.form) {
    case "swampfire":
      // Methanosian: fire immunity, fire resistance, some strength
      player.addEffect("fire_resistance", 200, { amplifier: 4, showParticles: false });
      player.addEffect("strength", 200, { amplifier: state.ultimate ? 2 : 0, showParticles: false });
      player.addEffect("regeneration", 200, { amplifier: state.ultimate ? 1 : 0, showParticles: false });
      break;
    case "humungousaur":
      // Vaxasaurian: tank, slow but mighty
      player.addEffect("resistance", 200, { amplifier: state.ultimate ? 3 : 1, showParticles: false });
      player.addEffect("strength", 200, { amplifier: state.ultimate ? 3 : 1, showParticles: false });
      player.addEffect("slowness", 200, { amplifier: state.ultimate ? 0 : 1, showParticles: false });
      break;
    case "bigchill":
      // Necrofriggian: flight-like glide, invisibility, freeze breath
      player.addEffect("slow_falling", 200, { amplifier: 3, showParticles: false });
      player.addEffect("invisibility", 200, { amplifier: 0, showParticles: false });
      player.addEffect("water_breathing", 200, { amplifier: 0, showParticles: false });
      if (state.ultimate) player.addEffect("speed", 200, { amplifier: 1, showParticles: false });
      break;
    case "echoecho":
      // Sonorosian: sonic speed and jump
      player.addEffect("speed", 200, { amplifier: state.ultimate ? 2 : 1, showParticles: false });
      player.addEffect("jump_boost", 200, { amplifier: state.ultimate ? 3 : 1, showParticles: false });
      break;
    case "spidermonkey":
      // Arachnichimp: agile climber, haste
      player.addEffect("haste", 200, { amplifier: state.ultimate ? 2 : 1, showParticles: false });
      player.addEffect("jump_boost", 200, { amplifier: 1, showParticles: false });
      player.addEffect("speed", 200, { amplifier: 1, showParticles: false });
      break;
    case "alienx":
      // Celestialsapien: near-invulnerable, cosmic power
      player.addEffect("resistance", 200, { amplifier: state.ultimate ? 4 : 3, showParticles: false });
      player.addEffect("strength", 200, { amplifier: state.ultimate ? 4 : 2, showParticles: false });
      player.addEffect("jump_boost", 200, { amplifier: 2, showParticles: false });
      player.addEffect("slow_falling", 200, { amplifier: 1, showParticles: false });
      break;
  }
}

function sendMessage(player, msg) {
  player.onScreenDisplay.setActionBar(msg);
}

// ---- Transformation ---------------------------------------------------
function revert(player, quiet) {
  const s = getState(player);
  s.form = null;
  s.ultimate = false;
  clearEffects(player);
  if (!quiet) sendMessage(player, "Ultimatrix: Reverting to human");
}

function transform(player, alienId, ultimate) {
  const s = getState(player);
  if (s.transforming) return;
  const cost = ultimate ? 40 : 15;
  if (s.energy < cost) {
    sendMessage(player, `Ultimatrix low on energy: ${s.energy}% (needs ${cost}%)`);
    return;
  }
  s.transforming = true;
  s.energy -= cost;
  s.form = alienId;
  s.ultimate = ultimate;
  player.runCommand(`title @s actionbar \u00a7a${ultimate ? "Ultimate " : ""}${alienId}!`);
  system.run(() => {
    applyForm(player, s);
    s.transforming = false;
  });
}

// ---- Item use (sneak + use = revert, normal use = random alien) -------
world.beforeEvents.itemUse.subscribe((ev) => {
  const item = ev.itemStack;
  if (!item || item.typeId !== "ultimatrix:ultimatrix") return;
  const player = ev.source;
  ev.cancel = true;
  system.run(() => {
    const s = getState(player);
    if (s.energy < 10) {
      sendMessage(player, "Ultimatrix recharging...");
      return;
    }
    if (player.isSneaking) {
      if (s.form) {
        revert(player, false);
        s.energy = Math.min(MAX_ENERGY, s.energy + 5);
      } else {
        sendMessage(player, "Ultimatrix: already human. Use to transform!");
      }
      return;
    }
    if (s.form) {
      // Cycle: press use while transformed -> go ultimate / back
      if (!s.ultimate) {
        transform(player, s.form, true);
      } else {
        transform(player, s.form, false);
      }
    } else {
      const pick = ALIENS[Math.floor(Math.random() * ALIENS.length)];
      transform(player, pick, false);
    }
  });
});

// ---- Selected alien via item name lore-like mechanic: rename to pick --
// Renaming the Ultimatrix in an anvil to a name selects that alien:
// "swampfire", "humungousaur", "bigchill", "echoecho", "spidermonkey", "alienx"
// (appended " ultimate" starts in ultimate form)

// Freeze breath (Big Chill): sneak-punch air -> freeze nearby water/entities is
// done via a snowball-like effect; implement as area slowness on entities.
function useAbility(player) {
  const s = getState(player);
  if (!s.form || s.lock > system.currentTick) return;
  s.lock = system.currentTick + 60; // 3s ability lock
  const cost = 10;
  if (s.energy < cost) {
    sendMessage(player, "Ultimatrix low on energy!");
    return;
  }
  s.energy -= cost;
  const loc = player.location;
  const dim = player.dimension;
  const list = dim.getEntities({ location: loc, maxDistance: s.ultimate ? 8 : 5, excludeTypes: ["minecraft:player"] });
  let hits = 0;
  for (const e of list) {
    hits++;
    try { e.addEffect("slowness", 100, { amplifier: s.ultimate ? 4 : 2 }); } catch (err) { /* not applicable */ }
    try { e.runCommand("particle minecraft:snowflake_particle ~~~"); } catch (err) { /* ok */ }
  }
  if (s.form === "swampfire" && hits > 0) {
    // Swampfire's blast sets the ground on fire below nearby targets
    for (const target of list) {
      try {
        const l = target.location;
        dim.runCommand(`setblock ${Math.floor(l.x)} ${Math.floor(l.y + 1)} ${Math.floor(l.z)} fire [] replace air`);
      } catch (err) { /* ground not flammable */ }
    }
  }
  const names = {
    swampfire: "Fire blast",
    humungousaur: "Shock slam",
    bigchill: "Freeze breath",
    echoecho: "Sonic wave",
    spidermonkey: "Web strike",
    alienx: "Cosmic wave"
  };
  sendMessage(player, (s.ultimate ? "Ultimate " : "") + names[s.form] + `: ${hits} target(s)`);
}

// ---- Recharge + effect refresh loop -----------------------------------
let tick = 0;
system.runInterval(() => {
  tick++;
  for (const player of world.getAllPlayers()) {
    const s = getState(player);
    // passive recharge: 1% per second
    if (tick % 20 === 0) {
      if (s.energy < MAX_ENERGY) s.energy = Math.min(MAX_ENERGY, s.energy + 1);
    }
    if (s.form) {
      // refresh effects every 8s
      if (tick % 160 === 0) applyForm(player, s);
      // power drain while transformed
      if (tick % 100 === 0) {
        s.energy = Math.max(0, s.energy - 2);
        if (s.energy <= 0) {
          revert(player, false);
          sendMessage(player, "Ultimatrix timed out!");
        }
      }
      // sneak-jump = signature ability
      if (player.isSneaking && !player.isFalling && player.isJumping) {
        useAbility(player);
      }
      // Big Chill glide: falling slowly
      if (s.form === "bigchill" && player.isFalling) {
        player.addEffect("slow_falling", 60, { amplifier: 3, showParticles: false });
      }
    }
  }
}, 1);

// ---- Death / respawn resets -------------------------------------------
world.afterEvents.entityDie.subscribe((ev) => {
  if (ev.deadEntity.typeId === "minecraft:player") {
    players.delete(ev.deadEntity.id);
  }
});

world.afterEvents.playerSpawn.subscribe((ev) => {
  if (ev.initialSpawn) players.delete(ev.player.id);
});
