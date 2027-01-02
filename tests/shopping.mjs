import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server = await createServer({server: {middlewareMode: true, hmr: false, ws: false}, appType: 'custom'});
try {
  const data = new Map();
  globalThis.window = {localStorage: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  }};
  const load = name => server.ssrLoadModule('/' + name + '.ts');
  const wallet = await load('economy');
  const saves = await load('saveManager');
  const {saveSelectedHat} = await load('progression');
  const {executeShopPurchase} = await load('shopSystem');
  const {TANGLEWOOD_TRADING_POST: jungle} = await load('tanglewoodTradingPost');
  const {SPUDS_CATALOG: town} = await load('starTown');
  const ctx = {hearts: 2, maxHearts: 5, onRestoreHearts: n => ctx.hearts = n,
    onEquipItem: (_, id) => { if (id === 'hat_explorer') saveSelectedHat('explorer'); }};
  const buy = (shop, i) => executeShopPurchase(shop, shop.items[i], ctx).reason;
  const roundTrip = save => saves.parseSaveCode(saves.exportSaveCode(save));
  assert.equal(buy(town, 0), 'insufficient_funds');
  wallet.saveWallet({...wallet.loadWallet(), balance: 265, lifetimeEarned: 265});
  assert.equal(buy(jungle, 3), 'coming_soon');
  assert.equal(buy(jungle, 0), 'purchased');
  assert.equal(ctx.hearts, 3);
  assert.equal(buy(jungle, 1), 'purchased');
  assert.equal(ctx.hearts, 5);
  assert.equal(buy(jungle, 0), 'full_health');
  assert.equal(buy(town, 0), 'purchased');
  assert.equal(buy(jungle, 2), 'already_owned');
  assert.equal(wallet.getStarBalance(), 100);
  assert.equal(wallet.loadWallet().lifetimeSpent, 165);
  const snapshot = saves.loadSave();
  assert.equal(snapshot.progress.selectedHat, 'explorer');
  assert.equal(snapshot.wallet.equippedItems.hat, 'hat_explorer');
  saveSelectedHat('none');
  assert.equal(wallet.loadWallet().equippedItems.hat, undefined);
  delete snapshot.wallet.quantities;
  assert.deepEqual(roundTrip(snapshot).save.wallet.quantities, {});
  const outpost = {id: 'test', items: [
    {id: 'pass', kind: 'permanent', price: 20},
    {id: 'pass2', kind: 'upgrade', requiresItemId: 'pass', price: 40},
    {id: 'food', kind: 'consumable', price: 20},
  ]};
  assert.equal(buy(outpost, 1), 'requires_item');
  for (const i of [0, 1]) {
    assert.equal(buy(outpost, i), 'purchased');
    assert.equal(buy(outpost, i), 'already_owned');
  }
  for (let i = 0; i < 2; i++) assert.equal(buy(outpost, 2), 'purchased');
  assert.equal(wallet.getStarBalance(), 0);
  assert.equal(wallet.consumeItem('food'), true);
  const current = saves.loadSave();
  for (const selectedHero of ['potato', 'carrot']) {
    const parsed = roundTrip({...current, selectedHero});
    assert.equal(parsed.save.selectedHero, selectedHero);
    saves.persistSave(parsed.save);
    assert.deepEqual(JSON.parse(data.get(wallet.WALLET_STORAGE_KEY)), current.wallet);
  }
  saves.persistSave({...saves.createDefaultSave(), totalStars: 7});
  assert.deepEqual(JSON.parse(data.get(wallet.WALLET_STORAGE_KEY)), {...current.wallet, balance: 7});
  assert.equal(wallet.consumeItem('food'), true);
  assert.equal(wallet.consumeItem('food'), false);
  current.wallet.quantities.food = -1;
  assert.equal(roundTrip(current).ok, false);
  console.log('Shopping and save checks passed');
} finally {
  await server.close();
}
