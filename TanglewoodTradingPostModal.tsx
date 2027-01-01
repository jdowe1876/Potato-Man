// tslint:disable
/* eslint-disable */
import React, {useEffect, useState} from 'react';
import {THEME} from './constants';
import {getStarBalance} from './economy';
import {executeShopPurchase, fireShopAudioHook, isShopItemOwned, type ShopDefinition, type ShopItemDef} from './shopSystem';
export interface TanglewoodTradingPostModalProps { shop: ShopDefinition; hearts: number; maxHearts: number; onRestoreHearts: (newHearts: number) => void; onEquipItem?: (slot: string, itemId: string) => void; onClose: () => void; }
const SketchMerchArtwork: React.FC<{icon: ShopItemDef['icon']}> = ({icon}) => {
  switch (icon) {
    case 'heart': return <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true"><path d="M24 40 C10 30 6 20 12 13 C16 9 22 11 24 16 C26 11 32 9 36 13 C42 20 38 30 24 40 Z" fill="#e85d56" stroke="#2d2822" strokeWidth="2.8" strokeLinejoin="round" /></svg>;
    case 'hearts_full': return <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true"><path d="M16 33 C8 27 6 21 10 17 C13 14 16 16 16 18 C16 16 19 14 22 17 C26 21 24 27 16 33 Z" fill="#e85d56" stroke="#2d2822" strokeWidth="2.2" /><path d="M32 33 C24 27 22 21 26 17 C29 14 32 16 32 18 C32 16 35 14 38 17 C42 21 40 27 32 33 Z" fill="#f7c948" stroke="#2d2822" strokeWidth="2.2" /></svg>;
    case 'hat': return <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true"><ellipse cx="24" cy="31" rx="19" ry="5.5" fill="#cfa064" stroke="#2d2822" strokeWidth="2.6" /><path d="M13 30 Q15 15 24 14 Q33 15 35 30 Z" fill="#dfb579" stroke="#2d2822" strokeWidth="2.6" strokeLinejoin="round" /><rect x="14" y="25" width="20" height="5" rx="2" fill="#5d8c4a" stroke="#2d2822" strokeWidth="2" /></svg>;
    case 'boots': return <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true"><path d="M14 11 H26 V28 L38 31 V38 H14 Z" fill="#9a683e" stroke="#2d2822" strokeWidth="2.6" strokeLinejoin="round" /></svg>;
    case 'gloves': return <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true"><path d="M13 24 L10 18 L15 16 L18 22 V12 H23 V21 V11 H28 V21 V14 H33 V32 Q33 39 24 39 Q15 39 14 31 Z" fill="#77a863" stroke="#2d2822" strokeWidth="2.5" strokeLinejoin="round" /></svg>;
    case 'map': return <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true"><polygon points="8,14 19,10 30,15 40,11 40,34 30,38 19,33 8,37" fill="#f7ebd0" stroke="#2d2822" strokeWidth="2.5" strokeLinejoin="round" /><path d="M15 29 Q24 20 33 25" fill="none" stroke="#c94b3b" strokeWidth="2.4" strokeDasharray="3 3" /></svg>;
  }
};
export const TanglewoodTradingPostModal: React.FC<TanglewoodTradingPostModalProps> = ({ shop, hearts, maxHearts, onRestoreHearts, onEquipItem, onClose }) => {
  const [balance, setBalance] = useState<number>(() => getStarBalance());
  const [statusMsg, setStatusMsg] = useState<string>(shop.greetingLine);
  const [statusTone, setStatusTone] = useState<'neutral' | 'ok' | 'warn'>('neutral');
  useEffect(() => { fireShopAudioHook(shop.audio?.onStartMusic); fireShopAudioHook(shop.audio?.onGreeting); return () => { fireShopAudioHook(shop.audio?.onStopMusic); }; }, [shop]);
  const handleBuy = (item: ShopItemDef) => { const res = executeShopPurchase(shop, item, { hearts, maxHearts, onRestoreHearts, onEquipItem }); setBalance(res.newBalance); setStatusMsg(res.message); setStatusTone(res.ok ? 'ok' : 'warn'); };
  const handleExit = () => { fireShopAudioHook(shop.audio?.onFarewell); onClose(); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e2d1d]/75 p-3" role="dialog" aria-modal="true" aria-label={shop.name}>
      <div className="relative w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-2xl border-[3px] border-[#2d2822] bg-[#fbf0d9] p-4 shadow-[6px_7px_0_#2d2822]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2d2822]/25 pb-2.5">
          <div><h2 className="text-xl sm:text-2xl font-bold text-[#3b2818]" style={{fontFamily: THEME.fontDisplay}}>{shop.name}</h2><p className="text-xs text-[#5a5248]">Hearts: <strong>{hearts}/{maxHearts}</strong></p></div>
          <div className="flex items-center gap-2">
            <span className="rounded-xl border-2 border-[#2d2822] bg-[#ffe696] px-3 py-1 text-sm font-bold text-[#2d2822] shadow-[2px_2px_0_#2d2822]" style={{fontFamily: THEME.fontDisplay}}>★ {balance} Stars</span>
            <button type="button" onClick={handleExit} className="min-h-[40px] rounded-xl border-2 border-[#2d2822] bg-[#e5d5b8] px-3 py-1 text-sm font-bold text-[#2d2822] hover:bg-[#d8c4a0]" style={{fontFamily: THEME.fontDisplay}}>Exit Shop</button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-xl border-2 border-[#2d2822] bg-[#e8d5b3] p-2.5">
          <img src={shop.shopkeeperArtUrl} alt={shop.shopkeeperName} className="h-16 w-16 shrink-0 rounded-xl border-2 border-[#2d2822] bg-[#d4ebd0] object-contain p-1" />
          <div className="min-w-0 flex-1"><div className="text-xs font-bold uppercase tracking-wide text-[#5c3d22]">{shop.shopkeeperName}</div><p className={`mt-0.5 text-sm font-semibold ${statusTone === 'ok' ? 'text-[#2b6b33]' : statusTone === 'warn' ? 'text-[#9e352d]' : 'text-[#2d2822]'}`}>{statusMsg}</p></div>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {shop.items.map((item) => {
            const owned = isShopItemOwned(item); const isComingSoon = item.kind === 'coming_soon'; const isHealthFull = (item.kind === 'heal_one' || item.kind === 'heal_full') && hearts >= maxHearts; const cantAfford = balance < item.price; const disabled = isComingSoon || owned || isHealthFull || cantAfford;
            let btnLabel = `Buy (${item.price} ★)`; if (isComingSoon) btnLabel = 'Coming Soon'; else if (owned) btnLabel = 'Owned'; else if (isHealthFull) btnLabel = 'Full Health'; else if (cantAfford) btnLabel = `Need ${item.price} ★`;
            return (
              <div key={item.id} className="flex flex-col justify-between gap-2 rounded-xl border-2 border-[#2d2822] bg-[#fffaf0] p-3 shadow-[2px_3px_0_#2d2822]">
                <div className="flex items-start gap-2.5"><SketchMerchArtwork icon={item.icon} /><div className="min-w-0"><div className="text-sm font-bold text-[#2d2822]" style={{fontFamily: THEME.fontDisplay}}>{item.name}</div><p className="text-xs text-[#5a5248]">{item.description}</p></div></div>
                <button type="button" disabled={disabled} onClick={() => handleBuy(item)} className={`min-h-[38px] w-full rounded-lg border-2 border-[#2d2822] px-3 py-1.5 text-xs font-bold transition-colors ${disabled ? 'cursor-not-allowed bg-[#dfd8ca] text-[#6b6257]' : 'bg-[#9bd68f] text-[#2d2822] hover:bg-[#86c979]'}`} style={{fontFamily: THEME.fontDisplay}}>{btnLabel}</button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
