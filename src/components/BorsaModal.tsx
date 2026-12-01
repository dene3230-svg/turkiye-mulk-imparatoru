import { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Rocket,
  Briefcase,
  CheckCircle2,
  BarChart3,
  Landmark,
  FileSpreadsheet,
  Wallet,
} from 'lucide-react';
import type { EmpireState, StockQuote } from '../types/game';
import {
  calculatePortfolioMarketValue,
  checkIpoEligibility,
} from '../game/stockMarket';
import { formatTL } from '../game/economy';
import { MobileGameModal, type MobileModalTab } from './MobileGameModal';
import { BrandLogo } from './BrandLogo';
import { StockTradeModal } from './StockTradeModal';
import { FinanceSectorScene2D } from './FinanceAndEventScenes2D';

interface BorsaModalProps {
  open: boolean;
  mode: 'market' | 'portfolio';
  state: EmpireState;
  quotes: StockQuote[];
  netWorth: number;
  onBuyStock: (ticker: string, qty: number) => void;
  onSellStock: (ticker: string, qty: number) => void;
  onLaunchIpo: (ticker: string, holdingName: string) => void;
  onSwitchToAccounting?: () => void;
  onSwitchToBanking?: () => void;
  onSwitchMode?: (mode: 'market' | 'portfolio') => void;
  onClose: () => void;
}

function MiniSparkline({ values, positive }: { values: number[]; positive: boolean }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(0.01, max - min);
  const width = 88;
  const height = 28;
  const points = values
    .map((v, idx) => {
      const x = (idx / (values.length - 1)) * width;
      const y = height - ((v - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} className="shrink-0 overflow-visible" aria-hidden="true">
      <polyline
        fill="none"
        stroke={positive ? '#34D399' : '#FB7185'}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export function BorsaModal({
  open,
  mode,
  state,
  quotes,
  netWorth,
  onBuyStock,
  onSellStock,
  onLaunchIpo,
  onSwitchToAccounting,
  onSwitchToBanking,
  onSwitchMode,
  onClose,
}: BorsaModalProps) {
  const [subTab, setSubTab] = useState<'bist' | 'ipo'>('bist');
  const [ipoTicker, setIpoTicker] = useState('FUGM');
  const [ipoName, setIpoName] = useState('Anadolu Yatırım Holding A.Ş.');
  const [tradeDialog, setTradeDialog] = useState<{ side: 'buy' | 'sell'; ticker: string } | null>(
    null
  );

  if (!open) return null;

  const bistQuotes = quotes.filter((q) => !q.isPlayerIpo);
  const ipoQuotes = quotes.filter((q) => q.isPlayerIpo);
  const holdings = (state.stockPortfolio ?? []).filter((h) => h.shares > 0);
  const portfolioValue = calculatePortfolioMarketValue(state, quotes);
  const portfolioCost = holdings.reduce((sum, h) => sum + Math.round(h.shares * h.avgCost), 0);
  const portfolioPnl = portfolioValue - portfolioCost;
  const portfolioPnlPct = portfolioCost > 0 ? (portfolioPnl / portfolioCost) * 100 : 0;
  const ipoElig = checkIpoEligibility(state, netWorth);

  const activeTradeQuote = tradeDialog
    ? quotes.find((q) => q.ticker === tradeDialog.ticker) ?? null
    : null;
  const activeTradeHolding = tradeDialog
    ? holdings.find((h) => h.ticker === tradeDialog.ticker) ?? null
    : null;

  const topTabs: MobileModalTab[] = [
    ...(onSwitchToAccounting
      ? [{ id: 'muhasebe', label: 'Muhasebe', icon: <FileSpreadsheet className="h-4 w-4" /> }]
      : []),
    ...(onSwitchToBanking
      ? [{ id: 'banka', label: 'Banka & Kredi', icon: <Landmark className="h-4 w-4" /> }]
      : []),
    { id: 'borsa', label: 'Borsa & Yatırım', icon: <BarChart3 className="h-4 w-4" /> },
    {
      id: 'yatirimlarim',
      label: 'Yatırımlarım',
      badge: holdings.length > 0 ? holdings.length : undefined,
      icon: <Wallet className="h-4 w-4" />,
    },
  ];

  const renderQuoteCard = (q: StockQuote) => {
    const holding = holdings.find((h) => h.ticker === q.ticker);
    const changePct = q.openPrice > 0 ? ((q.price - q.openPrice) / q.openPrice) * 100 : 0;
    const positive = changePct >= 0;
    const pnl = holding ? Math.round((q.price - holding.avgCost) * holding.shares) : 0;
    const maxAffordable = q.price > 0 ? Math.floor(state.cash / q.price) : 0;

    return (
      <div
        key={q.ticker}
        className="flex flex-col gap-2.5 rounded-xl border border-slate-600/60 bg-[#222B38] p-3 transition-all duration-200 hover:border-slate-500/80"
      >
        <FinanceSectorScene2D
          sectorOrKey={q.sector || q.ticker}
          title={q.sector}
          compact
          className="w-full"
        />
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandLogo brandKey={q.ticker || q.name} size={40} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="rounded-md border border-[#C8AE7D]/45 bg-[#1D2532] px-1.5 py-0.5 font-mono-num text-xs font-black text-[#C8AE7D]">
                  {q.ticker}
                </span>
                <span className="truncate text-sm font-bold text-white">{q.name}</span>
              </div>
              <div className="truncate text-xs text-slate-400">
                {q.sector} · Temettü %{(q.dividendYieldAnnual * 100).toFixed(1)}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden sm:block">
              <MiniSparkline values={q.history} positive={positive} />
            </div>
            <div className="text-right">
              <div className="font-mono-num text-sm font-black text-white">
                ₺{q.price.toFixed(2)}
              </div>
              <div
                className={`flex items-center justify-end gap-0.5 font-mono-num text-xs font-bold ${
                  positive ? 'text-[#7A9E7E]' : 'text-[#B86B5E]'
                }`}
              >
                {positive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                <span>
                  {positive ? '+' : ''}
                  {changePct.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid={`open-buy-${q.ticker}`}
            disabled={maxAffordable < 1}
            onClick={() => setTradeDialog({ side: 'buy', ticker: q.ticker })}
            className="min-h-[40px] flex-1 rounded-lg border border-[#7A9E7E]/45 bg-[#7A9E7E] px-3 font-mono-num text-xs font-black text-[#181F29] transition-all duration-200 ease-out hover:bg-[#7A9E7E] active:scale-[0.98] disabled:cursor-not-allowed disabled:border-[#334155] disabled:bg-[#1D2532] disabled:text-slate-500 whitespace-nowrap"
          >
            Al (Maks {maxAffordable.toLocaleString('tr-TR')} Lot)
          </button>

          {holding && holding.shares > 0 && (
            <button
              type="button"
              data-testid={`open-sell-${q.ticker}`}
              onClick={() => setTradeDialog({ side: 'sell', ticker: q.ticker })}
              className="min-h-[40px] flex-1 rounded-lg border border-[#B86B5E]/45 bg-[#B86B5E] px-3.5 font-mono-num text-xs font-black text-white transition-all duration-200 ease-out hover:bg-[#C6796C] active:scale-[0.98] whitespace-nowrap"
            >
              Sat ({holding.shares.toLocaleString('tr-TR')} Lot)
            </button>
          )}
        </div>

        {holding && holding.shares > 0 && (
          <div className="flex items-center justify-between border-t border-[#334155] pt-2 font-mono-num text-xs text-slate-300">
            <span>
              Portföy: <strong className="text-white">{holding.shares} lot</strong> · Ort. ₺
              {holding.avgCost.toFixed(2)}
            </span>
            <span className={pnl >= 0 ? 'font-bold text-[#7A9E7E]' : 'font-bold text-[#B86B5E]'}>
              {pnl >= 0 ? '+' : ''}
              {formatTL(pnl)}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div data-testid={mode === 'portfolio' ? 'investments-modal' : 'borsa-modal'}>
      <MobileGameModal
        title="Finans Merkezi"
        subtitle={
          mode === 'portfolio'
            ? 'Yatırımlarım (Borsa Portföyü)'
            : 'Borsa & Halka Arz (IPO)'
        }
        icon={mode === 'portfolio' ? <Wallet className="h-4 w-4" /> : <BarChart3 className="h-4 w-4" />}
        headerRight={
          <div className="hidden items-center gap-2 rounded-lg border border-slate-500/60 bg-[#181F29] px-2.5 py-1 text-xs sm:flex">
            <span className="text-slate-400">Hisse:</span>
            <strong className="font-mono-num text-[#7A9E7E]">
              {formatTL(portfolioValue, true)}
            </strong>
          </div>
        }
        tabs={topTabs}
        activeTabId={mode === 'portfolio' ? 'yatirimlarim' : 'borsa'}
        onSelectTab={(id) => {
          if (id === 'muhasebe') onSwitchToAccounting?.();
          if (id === 'banka') onSwitchToBanking?.();
          if (id === 'borsa') onSwitchMode?.('market');
          if (id === 'yatirimlarim') onSwitchMode?.('portfolio');
        }}
        subHeader={
          mode === 'market' ? (
            <div className="flex items-center justify-between gap-2 overflow-x-auto whitespace-nowrap no-scrollbar">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="borsa-tab-bist"
                  onClick={() => setSubTab('bist')}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-bold transition-all duration-200 ease-out active:scale-[0.98] ${
                    subTab === 'bist'
                      ? 'border-[#C8AE7D]/45 bg-[#C8AE7D] text-[#181F29] font-black'
                      : 'border-slate-500/60 bg-[#1D2532] text-slate-100 hover:border-slate-400 hover:bg-[#2A3444]'
                  }`}
                >
                  <Briefcase className="h-4 w-4" />
                  <span>BIST Devleri ({bistQuotes.length})</span>
                </button>
                <button
                  type="button"
                  data-testid="borsa-tab-ipo"
                  onClick={() => setSubTab('ipo')}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-bold transition-all duration-200 ease-out active:scale-[0.98] ${
                    subTab === 'ipo'
                      ? 'border-[#C8AE7D]/45 bg-[#C8AE7D] text-[#181F29] font-black'
                      : 'border-slate-500/60 bg-[#1D2532] text-slate-100 hover:border-slate-400 hover:bg-[#2A3444]'
                  }`}
                >
                  <Rocket className="h-4 w-4" />
                  <span>Oyuncu Holdingleri (IPO)</span>
                </button>
              </div>
              <div className="shrink-0 font-mono-num text-xs text-slate-300">
                Nakit: <strong className="text-white">{formatTL(state.cash, true)}</strong>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3 font-mono-num">
                <span className="text-slate-300">
                  Portföy: <strong className="text-white">{formatTL(portfolioValue)}</strong>
                </span>
                <span className="text-slate-400">
                  Maliyet: <strong className="text-slate-200">{formatTL(portfolioCost)}</strong>
                </span>
              </div>
              <span
                className={`rounded-lg border px-2.5 py-1 font-mono-num font-black ${
                  portfolioPnl >= 0
                    ? 'border-[#7A9E7E]/45 bg-[#7A9E7E]/15 text-[#7A9E7E]'
                    : 'border-[#B86B5E]/45 bg-[#B86B5E]/15 text-[#B86B5E]'
                }`}
              >
                {portfolioPnl >= 0 ? '+' : ''}
                {formatTL(portfolioPnl)} ({portfolioPnlPct >= 0 ? '+' : ''}
                {portfolioPnlPct.toFixed(2)}%)
              </span>
            </div>
          )
        }
        onClose={onClose}
        zIndexClass="z-[1260]"
      >
        {mode === 'portfolio' ? (
          holdings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-600 bg-[#222B38] px-4 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-[20px] border border-[#C8AE7D]/45 bg-[#C8AE7D]/15 text-[#C8AE7D]">
                <Wallet className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-white">Henüz Hisse Yatırımınız Yok</h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-300">
                Borsa & Yatırım sekmesinden BIST Devleri veya Oyuncu Holdingleri hisselerini
                miktar/yüzde seçimiyle satın alarak haftalık temettü ve sermaye kazancı elde
                edebilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => onSwitchMode?.('market')}
                className="mt-4 min-h-[42px] rounded-lg border border-[#C8AE7D]/45 bg-[#C8AE7D] px-5 text-xs font-black text-[#181F29] transition-all duration-200 ease-out hover:bg-[#D2BB8E] active:scale-[0.98]"
              >
                Borsa & Yatırım Ekranına Git
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 min-[900px]:grid-cols-2">
              {holdings.map((holding) => {
                const quote = quotes.find((q) => q.ticker === holding.ticker);
                const currentPrice = quote?.price ?? holding.avgCost;
                const costBasis = Math.round(holding.shares * holding.avgCost);
                const currentVal = Math.round(holding.shares * currentPrice);
                const pnl = currentVal - costBasis;
                const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
                const positive = pnl >= 0;

                return (
                  <div
                    key={holding.ticker}
                    data-testid={`holding-card-${holding.ticker}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-600/60 bg-[#222B38] p-3.5"
                  >
                    <FinanceSectorScene2D
                      sectorOrKey={quote?.sector || holding.ticker}
                      title={quote?.sector || holding.ticker}
                      compact
                      className="w-full"
                    />
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <BrandLogo brandKey={holding.ticker} size={42} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-md border border-[#C8AE7D]/45 bg-[#1D2532] px-1.5 py-0.5 font-mono-num text-xs font-black text-[#C8AE7D]">
                              {holding.ticker}
                            </span>
                            <span className="truncate text-sm font-bold text-white">
                              {quote?.name ?? holding.ticker}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400">
                            <strong className="font-mono-num text-slate-200">
                              {holding.shares.toLocaleString('tr-TR')} lot
                            </strong>{' '}
                            · Temettü %{((quote?.dividendYieldAnnual ?? 0.05) * 100).toFixed(1)}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="font-mono-num text-sm font-black text-white">
                          {formatTL(currentVal)}
                        </div>
                        <div
                          className={`font-mono-num text-xs font-bold ${
                            positive ? 'text-[#7A9E7E]' : 'text-[#B86B5E]'
                          }`}
                        >
                          {positive ? '+' : ''}
                          {formatTL(pnl)} ({positive ? '+' : ''}
                          {pnlPct.toFixed(2)}%)
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#334155] bg-black/70 p-2.5 font-mono-num text-xs">
                      <div>
                        <div className="text-[11px] text-slate-400">Alış Ort.</div>
                        <div className="font-bold text-slate-200">
                          ₺{holding.avgCost.toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Güncel</div>
                        <div className="font-bold text-white">₺{currentPrice.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Maliyet</div>
                        <div className="font-bold text-slate-300">{formatTL(costBasis, true)}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid={`portfolio-buy-${holding.ticker}`}
                        disabled={!quote || state.cash < currentPrice}
                        onClick={() => setTradeDialog({ side: 'buy', ticker: holding.ticker })}
                        className="min-h-[40px] flex-1 rounded-lg border border-[#7A9E7E]/45 bg-[#7A9E7E]/15 px-3 font-mono-num text-xs font-black text-[#7A9E7E] transition-all duration-200 ease-out hover:bg-[#7A9E7E]/15 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
                      >
                        Ek Al
                      </button>
                      <button
                        type="button"
                        data-testid={`portfolio-sell-${holding.ticker}`}
                        onClick={() => setTradeDialog({ side: 'sell', ticker: holding.ticker })}
                        className="min-h-[40px] flex-[1.4] rounded-lg border border-[#B86B5E]/45 bg-[#B86B5E] px-3 font-mono-num text-xs font-black text-white transition-all duration-200 ease-out hover:bg-[#C6796C] active:scale-[0.98] whitespace-nowrap"
                      >
                        Sat ({holding.shares.toLocaleString('tr-TR')} Lot)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : subTab === 'bist' ? (
          <div className="grid grid-cols-1 gap-3 min-[900px]:grid-cols-2">
            {bistQuotes.map(renderQuoteCard)}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Player IPO Card */}
            <section className="rounded-xl border border-[#C8AE7D]/45 bg-[#C8AE7D]/15 p-3.5">
              {state.playerIpo ? (
                <div className="flex items-center gap-3">
                  <BrandLogo brandKey={state.playerIpo.ticker} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-black text-white">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7A9E7E]" />
                      <span className="truncate">
                        [{state.playerIpo.ticker}] {state.playerIpo.holdingName}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300">
                      Halka Arz Geliri: {formatTL(state.playerIpo.raisedCapital)} · Yeni şube ve
                      fabrika kurdukça hisse değeriniz yükselir.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-black text-[#C8AE7D]">
                      Kendi Holdingini Halka Arz Et (IPO)
                    </h3>
                    <span className="font-mono-num text-xs font-bold text-slate-200">
                      Değer: {formatTL(netWorth, true)} / ₺10 Mn · {ipoElig.factoryCount} Fabrika
                    </span>
                  </div>
                  {!ipoElig.eligible ? (
                    <p className="text-xs font-semibold text-[#C8AE7D]">{ipoElig.reason}</p>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        onLaunchIpo(ipoTicker, ipoName);
                      }}
                      className="flex flex-col gap-2 sm:flex-row"
                    >
                      <input
                        type="text"
                        maxLength={4}
                        value={ipoTicker}
                        onChange={(e) => setIpoTicker(e.target.value.toUpperCase())}
                        placeholder="FUGM"
                        className="min-h-[42px] w-full rounded-lg border border-slate-500/70 bg-[#181F29] px-3 font-mono-num text-sm font-black uppercase text-[#C8AE7D] sm:w-28"
                      />
                      <input
                        type="text"
                        maxLength={42}
                        value={ipoName}
                        onChange={(e) => setIpoName(e.target.value)}
                        placeholder="Holding Adı"
                        className="min-h-[42px] flex-1 rounded-lg border border-slate-500/70 bg-[#181F29] px-3 text-sm text-white"
                      />
                      <button
                        type="submit"
                        className="min-h-[42px] rounded-lg border border-[#C8AE7D]/45 bg-[#C8AE7D] px-4 text-xs font-black text-[#181F29] transition-all duration-200 ease-out hover:bg-[#D2BB8E] active:scale-[0.98] whitespace-nowrap"
                      >
                        Halka Arzı Başlat
                      </button>
                    </form>
                  )}
                </div>
              )}
            </section>

            <div className="grid grid-cols-1 gap-3 min-[900px]:grid-cols-2">
              {ipoQuotes.map(renderQuoteCard)}
            </div>
          </div>
        )}
      </MobileGameModal>

      <StockTradeModal
        open={Boolean(tradeDialog && activeTradeQuote)}
        side={tradeDialog?.side ?? 'buy'}
        quote={activeTradeQuote}
        cash={state.cash}
        ownedShares={activeTradeHolding?.shares ?? 0}
        avgCost={activeTradeHolding?.avgCost ?? 0}
        onConfirm={(ticker, qty) => {
          if (tradeDialog?.side === 'sell') {
            onSellStock(ticker, qty);
          } else {
            onBuyStock(ticker, qty);
          }
        }}
        onClose={() => setTradeDialog(null)}
      />
    </div>
  );
}
