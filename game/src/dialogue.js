// The Last Lighthouse — every line of dialogue, pure data and pure choice.
// No DOM, no canvas here: given a world state, these functions say what
// Mara or Tock would say next. Tock remembers whether Mara asked him for
// help before she found the key, and his later lines change because of it.

export const INTRO_LINE = {
  speaker: 'Mara',
  text: "Midnight squall coming fast. Tock, the main lantern's cold — we have to light the watch before that brigantine hits the reef.",
};

// Tock's conversation, chosen by what Mara has already done. The two
// branches after the drawer is opened are the memory: did Mara listen to
// his hint first, or find the key on her own?
export function tockLines(world) {
  if (world.lampLit) {
    return [{ speaker: 'Tock', text: 'Purr... Look at her cut the fog. Safe harbor till dawn, keeper.' }];
  }
  if (world.lampFilled) {
    return [{ speaker: 'Tock', text: "Amber oil to the brim. Strike the wick, Mara — the ship's bow is already rounding the reef." }];
  }
  if (world.doorUnlocked) {
    return [{ speaker: 'Tock', text: 'The door stands open. Feed that thirsty lamp with oil before the wind puts out our luck.' }];
  }
  if (world.drawerOpened) {
    if (world.tockHintedDrawer) {
      return [{ speaker: 'Tock', text: "Aha — told you my good ear doesn't lie. Take that brass key up the spiral stairs before the tide turns." }];
    }
    return [{ speaker: 'Tock', text: "Found the key on your own, did you? Hmph. Don't drop it on the iron steps." }];
  }
  if (world.talkedToTockCount >= 1) {
    return [{ speaker: 'Tock', text: 'Still locked out upstairs? That brass rattle came from the desk drawer, not the flagstones.' }];
  }
  return [
    { speaker: 'Tock', text: 'The lamp is dark, Mara, and the ship comes at midnight.' },
    { speaker: 'Tock', text: 'Mind the oak desk drawer — something brass rattled inside when the gale hit.' },
  ];
}

// The victory line, shared by the lamp interaction and the end screenshot.
export function winDialogue() {
  return { speaker: 'Mara', text: 'One more night, old friend. The beam is steady — the ship will clear the shoals.' };
}

// What happens when Mara uses (or inspects) a hotspot. Returns the dialogue
// lines to queue plus a small bag of world changes the caller applies.
// `item` is the inventory item Mara is holding, or null.
export function interactLines(world, hotspotId, item) {
  const hasKey = world.inventory.includes('key');
  const hasOilCan = world.inventory.includes('oilCan');

  if (hotspotId === 'drawer') {
    if (!world.drawerOpened) {
      const text = world.tockHintedDrawer
        ? 'Tock was right — tucked beneath old tide charts, a heavy Brass Key!'
        : 'Stuck from the sea damp... Got it! A heavy Brass Key was wedged inside.';
      return { lines: [{ speaker: 'Mara', text }], changes: { drawerOpened: true, addItem: 'key' } };
    }
    return { lines: [{ speaker: 'Mara', text: 'Nothing left inside but salt-stained logbooks and dried ink.' }], changes: {} };
  }

  if (hotspotId === 'oilCan') {
    if (!world.oilCanCollected) {
      return {
        lines: [{ speaker: 'Mara', text: 'A copper Oil Can — half full of heavy lantern oil. Just enough to see us through midnight.' }],
        changes: { oilCanCollected: true, addItem: 'oilCan' },
      };
    }
    return { lines: [{ speaker: 'Mara', text: 'The crate is empty now, just splinters and salt.' }], changes: {} };
  }

  if (hotspotId === 'door') {
    if (world.doorUnlocked) {
      if (world.lampFilled) {
        return { lines: [{ speaker: 'Mara', text: 'The way upstairs is clear — strike the oil lamp on the desk to carry the flame up!' }], changes: {} };
      }
      return { lines: [{ speaker: 'Mara', text: 'The lamp-room passage is open. Now the storm lamp on the desk needs oil.' }], changes: {} };
    }
    if (item === 'key') {
      return {
        lines: [{ speaker: 'Mara', text: 'Click — clack. The padlock yields, and cold sea wind rushes down from the upper lantern gallery.' }],
        changes: { doorUnlocked: true, removeItem: 'key' },
      };
    }
    if (item === 'oilCan') {
      return { lines: [{ speaker: 'Mara', text: "Oiling the padlock won't turn the tumblers — it needs a proper key." }], changes: {} };
    }
    if (hasKey) {
      return { lines: [{ speaker: 'Mara', text: 'That brass padlock is rusted shut. Select the Brass Key from my pocket to unlock it.' }], changes: {} };
    }
    return { lines: [{ speaker: 'Mara', text: 'The heavy door to the upper lantern gallery. Sealed tight with a salt-crusted brass padlock.' }], changes: {} };
  }

  if (hotspotId === 'lamp') {
    if (world.lampLit) {
      return { lines: [{ speaker: 'Mara', text: 'The beacon burns steady. She will see us from Gull Reef.' }], changes: {} };
    }
    if (!world.lampFilled) {
      if (item === 'oilCan' || (hasOilCan && world.doorUnlocked)) {
        return {
          lines: [{ speaker: 'Mara', text: 'You uncap the Oil Can and pour amber oil into the glass reservoir. Click the lamp once more to light it!' }],
          changes: { lampFilled: true, removeItem: 'oilCan' },
        };
      }
      if (hasOilCan) {
        return { lines: [{ speaker: 'Mara', text: 'Dry as driftwood. Fill it with the Oil Can — and unlock the lamp-room door upstairs.' }], changes: {} };
      }
      return { lines: [{ speaker: 'Mara', text: 'Dry as driftwood. I need to fetch the copper oil can to fill its reservoir.' }], changes: {} };
    }
    if (!world.doorUnlocked) {
      return { lines: [{ speaker: 'Mara', text: "The reservoir is full, but I can't light the beacon until the lamp-room door upstairs is unlocked." }], changes: {} };
    }
    return {
      lines: [winDialogue()],
      changes: { lampLit: true, win: true },
    };
  }

  if (hotspotId === 'window') {
    if (world.lampLit) {
      return { lines: [{ speaker: 'Mara', text: 'Our golden arc cuts clean across the swell. Her running lanterns are answering back!' }], changes: {} };
    }
    return { lines: [{ speaker: 'Mara', text: "A late-autumn squall off Gull Reef. That brigantine has minutes before she's blind on the rocks." }], changes: {} };
  }

  if (hotspotId === 'tock') {
    return { lines: tockLines(world), changes: { talkedToTock: true } };
  }

  return { lines: [], changes: {} };
}

// The hover label for a hotspot, changing with the world and the held item.
export function hotspotLabel(world, hotspotId) {
  const item = world.selectedItem;
  if (hotspotId === 'drawer') return world.drawerOpened ? 'Inspect Desk Drawer' : 'Open Desk Drawer';
  if (hotspotId === 'door') {
    if (world.doorUnlocked) return 'Lamp-Room Passage (Open)';
    if (item === 'key') return 'Unlock Lamp-Room Door';
    if (item === 'oilCan') return 'Use Oil Can on Door';
    return 'Inspect Lamp-Room Door';
  }
  if (hotspotId === 'oilCan') return world.oilCanCollected ? 'Empty Crate' : 'Take Oil Can';
  if (hotspotId === 'lamp') {
    if (world.lampLit) return 'Beacon Ablaze';
    if (world.lampFilled) return 'Light Oil Lamp';
    if (item === 'oilCan') return 'Fill Oil Lamp with Oil Can';
    return 'Inspect Oil Lamp';
  }
  if (hotspotId === 'tock') return 'Talk to Tock';
  if (hotspotId === 'window') return 'Gaze Out at the Sea';
  return hotspotId;
}

// Which cursor verb a hotspot answers with right now.
export function hotspotCursor(world, hotspotId) {
  const item = world.selectedItem;
  if (hotspotId === 'door') return item === 'key' || item === 'oilCan' ? 'use' : 'eye';
  if (hotspotId === 'lamp') {
    if (item === 'oilCan') return 'use';
    if (world.lampFilled && !world.lampLit) return 'flame';
    return 'eye';
  }
  if (hotspotId === 'tock') return 'talk';
  if (hotspotId === 'drawer') return world.drawerOpened ? 'eye' : 'hand';
  if (hotspotId === 'oilCan') return 'hand';
  return 'eye';
}
