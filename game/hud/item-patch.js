import { ITEMS } from '../items/fourteen-items.js';
import { ITEM_ICONS } from '../items/item-icons.js';

/** The patch in the corner that shows the item you hold. It turns mint when you drew it from the back of the pack. */
export function drawItemPatch(hud, you) {
  const { item, picture, itemName } = hud.el;
  const ids = Object.keys(ITEMS);
  const rolling = you.drawing > 0;
  const id = rolling ? ids[Math.floor(you.drawing * 12) % ids.length] : you.item;
  item.classList.toggle('empty', !id);
  item.classList.toggle('rolling', rolling);
  picture.innerHTML = id ? ITEM_ICONS[id] : '';
  item.classList.toggle('comeback', !rolling && Boolean(id) && you.drawnFrom >= 8);
  itemName.textContent = rolling ? 'Drawing...' : id ? `${ITEMS[id].name}${you.uses > 1 ? ` x${you.uses}` : ''}` : 'No item';
}
