// tslint:disable
/* eslint-disable */
import type {ShopAudioHooks, ShopDefinition, ShopItemDef} from './shopSystem';
export const TANGLEWOOD_EXPLORER_HAT_ITEM_ID = 'hat_explorer';
export const TANGLEWOOD_SHOP_ITEMS: readonly ShopItemDef[] = [
  { id: 'heart_refill', name: 'Heart Refill', price: 15, kind: 'heal_one', description: 'Restores one missing heart.', icon: 'heart' },
  { id: 'full_health', name: 'Full Health', price: 50, kind: 'heal_full', description: 'Restores all five hearts.', icon: 'hearts_full' },
  { id: 'explorer_hat', name: 'Explorer Hat', price: 100, kind: 'equipment', description: 'Permanent equippable jungle explorer hat.', ownedItemId: TANGLEWOOD_EXPLORER_HAT_ITEM_ID, equipSlot: 'hat', icon: 'hat' },
  { id: 'jungle_boots', name: 'Jungle Boots', price: 150, kind: 'coming_soon', description: 'Future mud movement benefit.', icon: 'boots' },
  { id: 'vine_gloves', name: 'Vine Gloves', price: 200, kind: 'coming_soon', description: 'Future climbing enhancement.', icon: 'gloves' },
  { id: 'treasure_map', name: 'Treasure Map', price: 250, kind: 'coming_soon', description: 'Future hidden jungle adventure.', icon: 'map' },
] as const;
export const TANGLEWOOD_SHOP_AUDIO_HOOKS: ShopAudioHooks = { onGreeting: () => {}, onShopkeeperLaugh: () => {}, onPurchaseSuccess: () => {}, onInsufficientFunds: () => {}, onFarewell: () => {}, onStartMusic: () => {}, onStopMusic: () => {} };
export const TANGLEWOOD_TRADING_POST: ShopDefinition = { id: 'tanglewood_trading_post', name: 'Tanglewood Trading Post', shopkeeperName: 'Coco the Monkey', shopkeeperArtUrl: './assets/jungle_monkey.png', greetingLine: 'Ooh-ooh! Welcome to Tanglewood Trading Post!', farewellLine: 'Safe swinging, adventurer!', entrance: { x: 3720, y: 155, w: 180, h: 130, doorCenterX: 3810, doorBottomY: 285, interactRadiusX: 95, interactRadiusY: 85 }, items: TANGLEWOOD_SHOP_ITEMS, audio: TANGLEWOOD_SHOP_AUDIO_HOOKS };
let exteriorArt: HTMLImageElement | undefined;

export function drawShopArtwork(ctx: CanvasRenderingContext2D, doorX: number, floorY: number): boolean {
  if (typeof Image === 'undefined') return false;
  if (!exteriorArt) {
    exteriorArt = new Image();
    exteriorArt.src = './assets/tanglewood_shop_exterior.png';
  }
  if (!exteriorArt.complete || !exteriorArt.naturalWidth) return false;

  // The bottom step is centered at 55% of the artwork width, just above the transparent margin.
  const width = 260; // c4 branch width
  const height = width * exteriorArt.naturalHeight / exteriorArt.naturalWidth;
  ctx.drawImage(exteriorArt, doorX - width * 0.55, floorY - height * 0.98, width, height);
  return true;
}

export function drawTanglewoodTradingPostExterior(ctx: CanvasRenderingContext2D, x: number, y: number, timeSec: number, isPlayerNear = false, artworkDrawn = false): void {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const sx = x + 90;
  ctx.font = "bold 12px 'Fredoka', 'Comic Sans MS', cursive";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (!artworkDrawn) {
    const pulse = 0.88 + Math.sin(timeSec * 3.1) * 0.1;
    for (const lx of [x + 28, x + 152]) {
      const ly = y + 54;
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26 * pulse);
      glow.addColorStop(0, 'rgba(255, 224, 128, 0.72)'); glow.addColorStop(1, 'rgba(255, 224, 128, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 26 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffdf7e'; ctx.strokeStyle = '#2d2822'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(lx - 6, ly - 7, 12, 14, 4); ctx.fill(); ctx.stroke();
    }
    const sy = y + 18;
    ctx.fillStyle = '#f8e6c2'; ctx.strokeStyle = '#2d2822'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(sx - 78, sy - 14, 156, 26, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3b2818';
    ctx.fillText('Tanglewood Trading Post', sx, sy - 1);
  }
  if (isPlayerNear) {
    const bob = Math.sin(timeSec * 4.5) * 4;
    ctx.fillStyle = '#fff9e6'; ctx.strokeStyle = '#2d2822'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(sx - 66, y - 34 + bob, 132, 26, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2f5e2e'; ctx.fillText('Enter Shop (↑ / W)', sx, y - 21 + bob);
  }
  ctx.restore();
}
