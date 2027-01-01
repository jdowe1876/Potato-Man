// tslint:disable
/* eslint-disable */
import {canAfford, getStarBalance, loadWallet, spendStars} from './economy';
export type ShopItemKind = 'heal_one' | 'heal_full' | 'equipment' | 'coming_soon';
export interface ShopItemDef { id: string; name: string; price: number; kind: ShopItemKind; description: string; ownedItemId?: string; equipSlot?: string; icon: 'heart' | 'hearts_full' | 'hat' | 'boots' | 'gloves' | 'map'; }
export interface ShopEntranceDef { x: number; y: number; w: number; h: number; doorCenterX: number; doorBottomY: number; interactRadiusX: number; interactRadiusY: number; }
export interface ShopAudioHooks { onGreeting?: () => void; onShopkeeperLaugh?: () => void; onPurchaseSuccess?: () => void; onInsufficientFunds?: () => void; onFarewell?: () => void; onStartMusic?: () => void; onStopMusic?: () => void; }
export interface ShopDefinition { id: string; name: string; shopkeeperName: string; shopkeeperArtUrl: string; greetingLine: string; farewellLine: string; entrance: ShopEntranceDef; items: readonly ShopItemDef[]; audio?: ShopAudioHooks; }
export interface ShopPurchaseContext { hearts: number; maxHearts: number; onRestoreHearts: (newHearts: number) => void; onEquipItem?: (slot: string, itemId: string) => void; }
export interface ShopPurchaseResult { ok: boolean; reason: 'purchased' | 'coming_soon' | 'already_owned' | 'full_health' | 'insufficient_funds'; message: string; newBalance: number; newHearts: number; }
export function fireShopAudioHook(hook?: () => void): void { if (!hook) return; try { hook(); } catch {} }
export function isPlayerNearShopEntrance(playerX: number, playerY: number, playerW: number, playerH: number, entrance: ShopEntranceDef): boolean {
  const pCx = playerX + playerW * 0.5; const pFootY = playerY + playerH;
  return Math.abs(pCx - entrance.doorCenterX) <= entrance.interactRadiusX && Math.abs(pFootY - entrance.doorBottomY) <= entrance.interactRadiusY;
}
export function isShopItemOwned(item: ShopItemDef): boolean { if (!item.ownedItemId) return false; return loadWallet().ownedItems.includes(item.ownedItemId); }
export function executeShopPurchase(shop: ShopDefinition, item: ShopItemDef, ctx: ShopPurchaseContext): ShopPurchaseResult {
  const balance = getStarBalance();
  if (item.kind === 'coming_soon') return { ok: false, reason: 'coming_soon', message: `${item.name} is coming soon! No stars were charged.`, newBalance: balance, newHearts: ctx.hearts };
  if (item.kind === 'equipment' && isShopItemOwned(item)) return { ok: false, reason: 'already_owned', message: `You already own ${item.name}!`, newBalance: balance, newHearts: ctx.hearts };
  if ((item.kind === 'heal_one' || item.kind === 'heal_full') && ctx.hearts >= ctx.maxHearts) return { ok: false, reason: 'full_health', message: 'Your hearts are already completely full!', newBalance: balance, newHearts: ctx.hearts };
  if (!canAfford(item.price)) { fireShopAudioHook(shop.audio?.onInsufficientFunds); return { ok: false, reason: 'insufficient_funds', message: `Need ${item.price - balance} more stars for ${item.name}.`, newBalance: balance, newHearts: ctx.hearts }; }
  if (!spendStars(item.price, item.ownedItemId)) { fireShopAudioHook(shop.audio?.onInsufficientFunds); return { ok: false, reason: 'insufficient_funds', message: `Not enough stars for ${item.name}.`, newBalance: getStarBalance(), newHearts: ctx.hearts }; }
  let newHearts = ctx.hearts;
  if (item.kind === 'heal_one') { newHearts = Math.min(ctx.maxHearts, ctx.hearts + 1); ctx.onRestoreHearts(newHearts); }
  else if (item.kind === 'heal_full') { newHearts = ctx.maxHearts; ctx.onRestoreHearts(newHearts); }
  else if (item.kind === 'equipment' && item.equipSlot && item.ownedItemId) { ctx.onEquipItem?.(item.equipSlot, item.ownedItemId); }
  fireShopAudioHook(shop.audio?.onPurchaseSuccess);
  return { ok: true, reason: 'purchased', message: item.kind === 'equipment' ? `Bought & equipped ${item.name}!` : `Purchased ${item.name}!`, newBalance: getStarBalance(), newHearts };
}
