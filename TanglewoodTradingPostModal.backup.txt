// tslint:disable
/* eslint-disable */
import React, {useEffect, useState} from 'react';
import {THEME} from './constants';
import {getStarBalance} from './economy';
import {
  executeShopPurchase,
  fireShopAudioHook,
  isShopItemOwned,
  type ShopDefinition,
  type ShopItemDef,
} from './shopSystem';

export interface TanglewoodTradingPostModalProps {
  shop: ShopDefinition;
  hearts: number;
  maxHearts: number;
  onRestoreHearts: (newHearts: number) => void;
  onEquipItem?: (slot: string, itemId: string) => void;
  onClose: () => void;
}

const SHOP_INTERIOR_BG_URL = './assets/tanglewood_shop_interior.png';
const COCO_SHOPKEEPER_ART_URL = './assets/coco_shopkeeper.png';

const SketchMerchArtwork: React.FC<{icon: ShopItemDef['icon']}> = ({icon}) => {
  switch (icon) {
    case 'heart':
      return (
        <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0" aria-hidden="true">
          <path
            d="M24 40 C10 30 6 20 12 13 C16 9 22 11 24 16 C26 11 32 9 36 13 C42 20 38 30 24 40 Z"
            fill="#e85d56"
            stroke="#2d2822"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M16 18 Q18 15 21 17"
            fill="none"
            stroke="#fff4e8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'hearts_full':
      return (
        <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0" aria-hidden="true">
          <path
            d="M16 33 C8 27 6 21 10 17 C13 14 16 16 16 18 C16 16 19 14 22 17 C26 21 24 27 16 33 Z"
            fill="#e85d56"
            stroke="#2d2822"
            strokeWidth="2.2"
          />
          <path
            d="M32 33 C24 27 22 21 26 17 C29 14 32 16 32 18 C32 16 35 14 38 17 C42 21 40 27 32 33 Z"
            fill="#f7c948"
            stroke="#2d2822"
            strokeWidth="2.2"
          />
          <path
            d="M24 21 L25.6 25 L30 25.4 L26.6 28.2 L27.7 32.5 L24 30.2 L20.3 32.5 L21.4 28.2 L18 25.4 L22.4 25 Z"
            fill="#fff9d6"
            stroke="#2d2822"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'hat':
      return (
        <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0" aria-hidden="true">
          <ellipse
            cx="24"
            cy="31"
            rx="19"
            ry="5.5"
            fill="#cfa064"
            stroke="#2d2822"
            strokeWidth="2.6"
          />
          <path
            d="M13 30 Q15 15 24 14 Q33 15 35 30 Z"
            fill="#dfb579"
            stroke="#2d2822"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <rect
            x="14"
            y="25"
            width="20"
            height="5"
            rx="2"
            fill="#5d8c4a"
            stroke="#2d2822"
            strokeWidth="2"
          />
        </svg>
      );
    case 'boots':
      return (
        <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0" aria-hidden="true">
          <path
            d="M14 11 H26 V28 L38 31 V38 H14 Z"
            fill="#9a683e"
            stroke="#2d2822"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <line x1="14" y1="20" x2="26" y2="20" stroke="#2d2822" strokeWidth="2.2" />
        </svg>
      );
    case 'gloves':
      return (
        <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0" aria-hidden="true">
          <path
            d="M13 24 L10 18 L15 16 L18 22 V12 H23 V21 V11 H28 V21 V14 H33 V32 Q33 39 24 39 Q15 39 14 31 Z"
            fill="#77a863"
            stroke="#2d2822"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'map':
      return (
        <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0" aria-hidden="true">
          <polygon
            points="8,14 19,10 30,15 40,11 40,34 30,38 19,33 8,37"
            fill="#f7ebd0"
            stroke="#2d2822"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M15 29 Q24 20 33 25"
            fill="none"
            stroke="#c94b3b"
            strokeWidth="2.4"
            strokeDasharray="3 3"
          />
          <circle cx="33" cy="25" r="3" fill="#c94b3b" />
        </svg>
      );
  }
};

export const TanglewoodTradingPostModal: React.FC<TanglewoodTradingPostModalProps> = ({
  shop,
  hearts,
  maxHearts,
  onRestoreHearts,
  onEquipItem,
  onClose,
}) => {
  const [balance, setBalance] = useState<number>(() => getStarBalance());
  const [statusMsg, setStatusMsg] = useState<string>(shop.greetingLine);
  const [statusTone, setStatusTone] = useState<'neutral' | 'ok' | 'warn'>('neutral');
  const [bgLoadFailed, setBgLoadFailed] = useState<boolean>(false);

  useEffect(() => {
    fireShopAudioHook(shop.audio?.onStartMusic);
    fireShopAudioHook(shop.audio?.onGreeting);
    return () => {
      fireShopAudioHook(shop.audio?.onStopMusic);
    };
  }, [shop]);

  const handleBuy = (item: ShopItemDef) => {
    const res = executeShopPurchase(shop, item, {
      hearts,
      maxHearts,
      onRestoreHearts,
      onEquipItem,
    });
    setBalance(res.newBalance);
    setStatusMsg(res.message);
    setStatusTone(res.ok ? 'ok' : 'warn');
  };

  const handleExit = () => {
    fireShopAudioHook(shop.audio?.onFarewell);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 h-dvh w-screen overflow-y-auto bg-[#e8d9b8]"
      role="dialog"
      aria-modal="true"
      aria-label={shop.name}
    >
      {/* Coordinated full-bleed stage: scales background, sign title, Coco, and counter together */}
      <div className="relative flex min-h-full w-full flex-col justify-between">
        {!bgLoadFailed && (
          <img
            src={SHOP_INTERIOR_BG_URL}
            alt=""
            aria-hidden="true"
            onError={() => setBgLoadFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        {/* Top HUD: Hearts, Wallet, and Wooden Exit Button */}
        <div className="relative z-20 flex w-full items-center justify-end gap-2 px-3 pt-2.5 sm:px-5 sm:pt-3">
          <span
            className="rounded-full border-[2.5px] border-[#2d2822] bg-[#fff5d6]/95 px-3 py-1 text-xs sm:text-sm font-bold text-[#932e27] shadow-[2px_3px_0_#2d2822]"
            style={{fontFamily: THEME.fontDisplay}}
          >
            ♥ {hearts}/{maxHearts}
          </span>
          <span
            className="rounded-full border-[2.5px] border-[#2d2822] bg-[#ffe794]/95 px-3 py-1 text-xs sm:text-sm font-bold text-[#2d2822] shadow-[2px_3px_0_#2d2822]"
            style={{fontFamily: THEME.fontDisplay}}
          >
            ★ {balance}
          </span>
          <button
            type="button"
            onClick={handleExit}
            className="min-h-[38px] rounded-xl border-[2.5px] border-[#2d2822] bg-[#b97e42] px-3.5 py-1 text-xs sm:text-sm font-bold text-[#fff8ea] shadow-[2px_3px_0_#2d2822] hover:bg-[#a66e36] active:translate-y-0.5"
            style={{fontFamily: THEME.fontDisplay}}
          >
            Exit Shop
          </button>
        </div>

        {/* Signboard Title + Coco Spider Monkey Counter Stage + Lower Merchandise Shelf */}
        <div className="relative z-10 flex w-full flex-1 flex-col justify-between px-2 pb-2 pt-1 sm:px-4 sm:pb-3">
          {/* Lettering directly on the illustrated wooden sign (no rectangular box) */}
          <div className="pointer-events-none mx-auto mt-[3.5%] sm:mt-[2.2%] flex w-full justify-center">
            <h2
              className="text-center text-[clamp(1.15rem,2.8vw,2.35rem)] font-bold tracking-wide text-[#2b1b0e]"
              style={{
                fontFamily: THEME.fontDisplay,
                textShadow:
                  '0 1px 0 rgba(255, 245, 214, 0.72), 0 2px 6px rgba(43, 27, 14, 0.25)',
              }}
            >
              {shop.name}
            </h2>
          </div>

          {/* Coco behind the illustrated wooden counter with parchment speech bubble beside his head */}
          <div className="relative mt-auto flex flex-col items-center justify-end">
            <div className="relative flex w-full items-end justify-center gap-2 sm:gap-4">
              <img
                src={COCO_SHOPKEEPER_ART_URL}
                alt={`${shop.shopkeeperName} — friendly spider monkey shopkeeper`}
                className="pointer-events-none h-[clamp(8.5rem,26vh,16.5rem)] w-auto shrink-0 object-contain object-bottom drop-shadow-[0_6px_8px_rgba(24,20,15,0.42)]"
              />
              <div className="relative mb-[clamp(3.2rem,11vh,7.5rem)] max-w-[min(22rem,48vw)] rounded-2xl border-[2.5px] border-[#2d2822] bg-[#fbf0d7]/95 px-3.5 py-2 shadow-[3px_4px_0_#2d2822]">
                <div
                  className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#6e4724]"
                  style={{fontFamily: THEME.fontDisplay}}
                >
                  {shop.shopkeeperName}
                </div>
                <p
                  className={`mt-0.5 text-xs sm:text-sm font-semibold leading-snug ${
                    statusTone === 'ok'
                      ? 'text-[#25632d]'
                      : statusTone === 'warn'
                        ? 'text-[#9e352d]'
                        : 'text-[#2d2822]'
                  }`}
                >
                  {statusMsg}
                </p>
              </div>
            </div>

            {/* Front-of-counter full-width merchandise shelf (all 6 items preserved) */}
            <div className="relative z-10 -mt-1 w-full rounded-t-2xl border-t-[3px] border-x-[3px] border-[#2d2822] bg-[#b57c40]/85 px-2 py-2 sm:px-3 sm:py-2.5 backdrop-blur-[1px]">
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6 sm:gap-2">
                {shop.items.map((item) => {
                  const owned = isShopItemOwned(item);
                  const isComingSoon = item.kind === 'coming_soon';
                  const isHealthFull =
                    (item.kind === 'heal_one' || item.kind === 'heal_full') &&
                    hearts >= maxHearts;
                  const cantAfford = balance < item.price;
                  const disabled = isComingSoon || owned || isHealthFull || cantAfford;

                  let btnLabel = `Buy (${item.price} ★)`;
                  if (isComingSoon) btnLabel = 'Coming Soon';
                  else if (owned) btnLabel = 'Owned';
                  else if (isHealthFull) btnLabel = 'Full Health';
                  else if (cantAfford) btnLabel = `Need ${item.price} ★`;

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-1.5 rounded-xl border-2 border-[#2d2822] bg-[#fbf0d7]/95 p-2 shadow-[2px_3px_0_#2d2822]"
                    >
                      <div className="flex items-start gap-1.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2d2822]/35 bg-[#fffaf0]">
                          <SketchMerchArtwork icon={item.icon} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                            className="text-xs font-bold text-[#2d2822] leading-tight"
                            style={{fontFamily: THEME.fontDisplay}}
                          >
                            {item.name}
                          </div>
                          <p className="mt-0.5 text-[10px] leading-tight text-[#5a5248]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => handleBuy(item)}
                        className={`min-h-[34px] w-full rounded-lg border-2 border-[#2d2822] px-2 py-1 text-[11px] font-bold transition-colors ${
                          disabled
                            ? 'cursor-not-allowed bg-[#dfd8ca] text-[#6b6257]'
                            : 'bg-[#b97e42] text-[#fff9ec] shadow-[1px_2px_0_#2d2822] hover:bg-[#a66e36] active:translate-y-0.5'
                        }`}
                        style={{fontFamily: THEME.fontDisplay}}
                      >
                        {btnLabel}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
