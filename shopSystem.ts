// tslint:disable
/* eslint-disable */
import {canAfford, getStarBalance, loadWallet, spendStars} from './economy';
export type ShopItemKind = 'heal_one' | 'heal_full' | 'equipment' | 'permanent' | 'consumable' | 'upgrade' | 'coming_soon';
export interface ShopItemDef { id: string; name: string; price: number; kind: ShopItemKind; description: string; ownedItemId?: string; requiresItemId?: string; equipSlot?: string; icon: 'heart' | 'hearts_full' | 'hat' | 'boots' | 'gloves' | 'map'; }
export interface ShopEntranceDef { x: number; y: number; w: number; h: number; doorCenterX: number; doorBottomY: number; interactRadiusX: number; interactRadiusY: number; }
export interface ShopAudioHooks { onGreeting?: () => void; onShopkeeperLaugh?: () => void; onPurchaseSuccess?: () => void; onInsufficientFunds?: () => void; onFarewell?: () => void; onStartMusic?: () => void; onStopMusic?: () => void; }
export interface ShopCatalog { id: string; items: readonly ShopItemDef[]; audio?: ShopAudioHooks; }
export interface ShopDefinition extends ShopCatalog { name: string; shopkeeperName: string; shopkeeperArtUrl: string; greetingLine: string; farewellLine: string; entrance: ShopEntranceDef; }
export interface ShopPurchaseContext { hearts: number; maxHearts: number; onRestoreHearts: (newHearts: number) => void; onEquipItem?: (slot: string, itemId: string) => void; }
export interface ShopPurchaseResult { ok: boolean; reason: 'invalid_item' | 'requires_item' | 'purchased' | 'coming_soon' | 'already_owned' | 'full_health' | 'insufficient_funds'; message: string; newBalance: number; newHearts: number; }
export function fireShopAudioHook(hook?: () => void): void { if (!hook) return; try { hook(); } catch {} }
export function isPlayerNearShopEntrance(playerX: number, playerY: number, playerW: number, playerH: number, entrance: ShopEntranceDef): boolean {
  const pCx = playerX + playerW * 0.5; const pFootY = playerY + playerH;
  return Math.abs(pCx - entrance.doorCenterX) <= entrance.interactRadiusX && Math.abs(pFootY - entrance.doorBottomY) <= entrance.interactRadiusY;
}
// Each upgrade tier has its own permanent ID and requires the preceding tier.
function inventoryId(item: ShopItemDef) {
  return item.ownedItemId ?? item.id;
}

export function isShopItemOwned(item: ShopItemDef): boolean {
  return loadWallet().ownedItems.includes(inventoryId(item));
}

export function executeShopPurchase(shop: ShopCatalog, offer: ShopItemDef, ctx: ShopPurchaseContext): ShopPurchaseResult {
  const balance = getStarBalance();
  const reject = (reason: ShopPurchaseResult['reason'], message: string): ShopPurchaseResult =>
    ({ok: false, reason, message, newBalance: balance, newHearts: ctx.hearts});
  const item = shop.items.find(entry => entry.id === offer.id);
  if (!item || !Number.isSafeInteger(item.price) || item.price <= 0)
    return reject('invalid_item', 'This item is unavailable.');
  if (item.kind === 'coming_soon')
    return reject('coming_soon', `${item.name} is coming soon! No stars were charged.`);
  const healing = item.kind === 'heal_one' || item.kind === 'heal_full';
  const id = healing ? undefined : inventoryId(item);
  const slot = item.kind === 'equipment' || item.kind === 'upgrade' ? item.equipSlot : undefined;
  if (id && isShopItemOwned(item))
    return reject('already_owned', `You already own ${item.name}!`);
  if (item.kind === 'upgrade' && (!item.requiresItemId || !loadWallet().ownedItems.includes(item.requiresItemId)))
    return reject('requires_item', 'You need the previous equipment first.');
  if (healing && ctx.hearts >= ctx.maxHearts)
    return reject('full_health', 'Your hearts are already completely full!');
  if (!canAfford(item.price)) {
    fireShopAudioHook(shop.audio?.onInsufficientFunds);
    return reject('insufficient_funds', `Need ${item.price - balance} more stars for ${item.name}.`);
  }
  if (!spendStars(item.price, id, slot, item.kind === 'consumable'))
    return reject('invalid_item', 'This item is unavailable.');

  const newHearts = item.kind === 'heal_full' ? ctx.maxHearts :
    item.kind === 'heal_one' ? Math.min(ctx.maxHearts, ctx.hearts + 1) : ctx.hearts;
  if (healing) ctx.onRestoreHearts(newHearts);
  if (slot && id) ctx.onEquipItem?.(slot, id);
  fireShopAudioHook(shop.audio?.onPurchaseSuccess);
  return {ok: true, reason: 'purchased', message: slot ? `Bought & equipped ${item.name}!` : `Purchased ${item.name}!`, newBalance: getStarBalance(), newHearts};
}
