import React, { useMemo, useState } from 'react';
import { Archive, ArrowUpRight, Search, Sparkles } from 'lucide-react';
import { WeddingTheme } from '../types';
import { ThemeMiniCover } from './MotifEmblem';

interface ThemeCatalogProps {
  themes: WeddingTheme[];
  activeThemeId: string;
  onSelectTheme: (theme: WeddingTheme) => void;
  onOpenFreebies: () => void;
  onOpenBundles: () => void;
}

type FilterTab = 'all' | 'royal-cinema' | 'indian' | 'muslim';

export const ThemeCatalog: React.FC<ThemeCatalogProps> = ({
  themes,
  activeThemeId,
  onSelectTheme,
  onOpenFreebies,
  onOpenBundles,
}) => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const royal = themes.filter((t) => t.isRoyalCinema).length;
    const indian = themes.filter((t) => t.collection === 'indian').length;
    const muslim = themes.filter((t) => t.collection === 'muslim').length;
    return { all: themes.length, royal, indian, muslim };
  }, [themes]);

  const filtered = useMemo(() => {
    return themes.filter((t) => {
      if (filter === 'royal-cinema' && !t.isRoyalCinema) return false;
      if ((filter === 'indian' || filter === 'muslim') && t.collection !== filter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        t.name.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.revealTitle.toLowerCase().includes(q) ||
        t.openingTitle.toLowerCase().includes(q) ||
        t.festivitiesLabel.toLowerCase().includes(q)
      );
    });
  }, [themes, filter, query]);

  return (
    <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-10 lg:py-14">
      {/* Editorial Hero Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#E6E2DA]">
        <div className="lg:col-span-8">
          <p className="text-xs font-medium tracking-[0.14em] text-[#7A1F33] mb-3">
            {counts.all} Copyright-Free Mobile Wedding Invitation Themes
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-[#18181B] leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            Royal Cinema, Indian Heritage &amp; Muslim Nikah Invitations
          </h1>
          <p className="mt-4 text-[15px] text-[#57534E] max-w-2xl leading-relaxed">
            Now featuring 6 new Royal Cinema themes with parting curtains, ivory lace palace doors,
            live finger heart scratch-off, pull-down golden scrolls, 8 cultural song tracks across 4
            audio moods, Men &amp; Women dress codes, travel guides, and shareable RSVP links.
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-2.5">
          <button
            type="button"
            onClick={onOpenBundles}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Archive className="w-4 h-4 text-[#F3DFB8]" />
            Download PDF / Notion / ZIP Packs
          </button>
          <button
            type="button"
            onClick={onOpenFreebies}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[#18181B] bg-white border border-[#DCD6CB] rounded-lg hover:border-[#7A1F33] hover:text-[#7A1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#B58E4C]" />
            Open Free Client QR Studio
          </button>
          <div className="flex items-center gap-2 text-xs text-[#78716C] tabular-nums">
            <span>{counts.royal} Royal Cinema</span>
            <span aria-hidden="true">·</span>
            <span>{counts.indian} Indian</span>
            <span aria-hidden="true">·</span>
            <span>{counts.muslim} Muslim Nikah</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 py-6">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE5] rounded-lg self-start">
          {(
            [
              { id: 'all', label: `All Themes (${counts.all})` },
              { id: 'royal-cinema', label: `Royal Cinema (${counts.royal})` },
              { id: 'indian', label: `Indian Heritage (${counts.indian})` },
              { id: 'muslim', label: `Muslim Nikah (${counts.muslim})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by motif, reveal game, or name..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#E6E2DA] rounded-lg text-[#18181B] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#7A1F33] transition-colors"
          />
        </div>
      </div>

      {/* Theme Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-[#DCD6CB] rounded-xl bg-white">
          <p className="font-display text-xl text-[#18181B]">No themes matched "{query}"</p>
          <p className="text-sm text-[#78716C] mt-1">
            Try searching for "Diya", "Lantern", "Nikah", "Scratch", or "Marble".
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#7A1F33] rounded-lg hover:bg-[#621728] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((theme) => {
            const isSelected = theme.id === activeThemeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme)}
                className={`group text-left bg-white rounded-xl overflow-hidden border transition-all duration-200 flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7A1F33] ${
                  isSelected
                    ? 'border-[#7A1F33] ring-1 ring-[#7A1F33]/20'
                    : 'border-[#E6E2DA] hover:border-[#B58E4C]'
                }`}
              >
                <div className="relative overflow-hidden border-b border-[#EFECE6]">
                  <div className="transition-transform duration-300 group-hover:scale-[1.03]">
                    <ThemeMiniCover theme={theme} />
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#78716C] tabular-nums mb-1">
                      <span>
                        {theme.index} · {theme.collection === 'muslim' ? 'Muslim Nikah' : 'Indian Heritage'}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#A8A29E] group-hover:text-[#7A1F33] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#18181B] group-hover:text-[#7A1F33] transition-colors leading-snug">
                      {theme.name}
                    </h3>
                    <p className="text-xs text-[#57534E] mt-1 line-clamp-2 leading-relaxed">
                      {theme.subtitle}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#F2EFE9] flex items-center justify-between gap-2 text-[11px] text-[#78716C]">
                    <span className="truncate">{theme.revealTitle}</span>
                    <div className="flex items-center gap-1 shrink-0" aria-label="Theme color swatches">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/10"
                        style={{ background: theme.palette.bg }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/10"
                        style={{ background: theme.palette.primary }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/10"
                        style={{ background: theme.palette.accent }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
