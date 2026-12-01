import React, { useMemo, useRef, useState } from 'react';
import {
  icons,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AddressPlacement,
  FONT_PRESETS,
  FontPresetId,
  INK_PALETTES,
  LayoutStyle,
  LetterheadData,
  LogoFrame,
  OptionalNotePlacement,
  PAPER_DIMENSIONS,
  PaperSize,
} from '../types/letterhead';
import {
  ALL_ICON_NAMES,
  BUSINESS_SECTORS,
  BusinessSector,
  detectBestLogo,
  filterBusinesses,
  getBusinessById,
  searchAllLogos,
} from '../utils/logoMatcher';
import { LogoEmblem, resolveLogoIconName } from './LogoEmblem';

interface EditorSidebarProps {
  data: LetterheadData;
  onChange: (patch: Partial<LetterheadData>) => void;
  onResetSample: () => void;
  onClearFields: () => void;
}

const LAYOUT_OPTIONS: { id: LayoutStyle; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'centered', label: 'Centered' },
  { id: 'modern', label: 'Modern' },
  { id: 'framed', label: 'Framed' },
];

const FRAME_OPTIONS: { id: LogoFrame; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'hexagon', label: 'Hex' },
  { id: 'shield', label: 'Shield' },
  { id: 'minimal', label: 'Plain' },
];

const ADDRESS_PLACEMENT_OPTIONS: { id: AddressPlacement; label: string }[] = [
  { id: 'header', label: 'Head' },
  { id: 'footer', label: 'Lower' },
  { id: 'both', label: 'Both' },
  { id: 'none', label: 'Off' },
];

const NOTE_PLACEMENT_OPTIONS: { id: OptionalNotePlacement; label: string }[] = [
  { id: 'under-title', label: 'Under Title' },
  { id: 'header-right', label: 'Top Right' },
  { id: 'below-header', label: 'Below Line' },
  { id: 'footer', label: 'Lower Footer' },
];

export const EditorSidebar: React.FC<EditorSidebarProps> = ({
  data,
  onChange,
  onResetSample,
  onClearFields,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [businessSearch, setBusinessSearch] = useState('');
  const [businessSector, setBusinessSector] = useState<BusinessSector>('All');
  const [iconSearch, setIconSearch] = useState('');

  const currentInk =
    INK_PALETTES.find((p) => p.id === data.inkId) ?? INK_PALETTES[0];
  const autoMatch = detectBestLogo(data.shopName);

  const activeBusiness =
    data.logoMode === 'business'
      ? getBusinessById(data.selectedBusinessId)
      : autoMatch.business;

  const filteredBusinesses = useMemo(
    () => filterBusinesses(businessSearch, businessSector),
    [businessSearch, businessSector]
  );

  const searchResults = useMemo(
    () => searchAllLogos(iconSearch, 84),
    [iconSearch]
  );

  const currentResolvedIcon = resolveLogoIconName(
    data.shopName,
    data.logoMode,
    data.selectedBusinessId,
    data.selectedIconName
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          logoMode: 'custom',
          customLogoUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const logoTab =
    data.logoMode === 'icon'
      ? 'all-icons'
      : data.logoMode === 'monogram'
      ? 'monogram'
      : 'business';

  const statusText =
    data.logoMode === 'custom'
      ? 'Custom image'
      : data.logoMode === 'monogram'
      ? 'Monogram initials'
      : data.logoMode === 'icon' && data.selectedIconName
      ? data.selectedIconName
      : data.logoMode === 'business' && activeBusiness
      ? activeBusiness.label
      : `Auto · ${autoMatch.matchedLabel}`;

  return (
    <aside className="w-full lg:w-[410px] xl:w-[430px] shrink-0 bg-white border-r border-stone-200 flex flex-col h-full overflow-y-auto no-print">
      <div className="p-6 space-y-6">
        {/* Section 1: Company Details + Address Placement + Optional Custom Comment */}
        <section aria-labelledby="company-details-heading">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2
              id="company-details-heading"
              className="text-sm font-semibold text-stone-900 tracking-tight"
            >
              Company Details
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={onResetSample}
                className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Sample</span>
              </button>
              <span className="text-stone-300" aria-hidden="true">
                /
              </span>
              <button
                type="button"
                onClick={onClearFields}
                className="inline-flex items-center gap-1 text-stone-500 hover:text-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="shop-name"
                className="block text-xs font-medium text-stone-700 mb-1.5"
              >
                Shop / Company Name
              </label>
              <input
                id="shop-name"
                type="text"
                value={data.shopName}
                onChange={(e) => onChange({ shopName: e.target.value })}
                placeholder="e.g. Al-Noor Hardware & Sanitary"
                className="w-full px-3.5 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-lg placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-stone-900 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="proprietor-name"
                className="block text-xs font-medium text-stone-700 mb-1.5"
              >
                Proprietor Name
              </label>
              <input
                id="proprietor-name"
                type="text"
                value={data.proprietorName}
                onChange={(e) => onChange({ proprietorName: e.target.value })}
                placeholder="e.g. Muhammad Tariq"
                className="w-full px-3.5 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-lg placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-stone-900 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="contact-no"
                className="block text-xs font-medium text-stone-700 mb-1.5"
              >
                Contact No.
              </label>
              <input
                id="contact-no"
                type="text"
                value={data.contactNo}
                onChange={(e) => onChange({ contactNo: e.target.value })}
                placeholder="e.g. +92 300 4128900"
                className="w-full px-3.5 py-2.5 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-lg placeholder:text-stone-400 tabular-nums focus:outline-none focus:bg-white focus:border-stone-900 transition-colors"
              />
            </div>

            {/* Address + Placement (Head / Lower / Both / Off) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="shop-address"
                  className="text-xs font-medium text-stone-700"
                >
                  Address <span className="text-stone-400 font-normal">(Optional)</span>
                </label>
                <div className="flex items-center gap-0.5 p-0.5 bg-stone-100 rounded-md">
                  {ADDRESS_PLACEMENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ addressPlacement: opt.id })}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        data.addressPlacement === opt.id
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {data.addressPlacement !== 'none' && (
                <textarea
                  id="shop-address"
                  rows={2}
                  value={data.address}
                  onChange={(e) => onChange({ address: e.target.value })}
                  placeholder="e.g. Shop #14, Main Liberty Market, Gulberg III, Lahore"
                  className="w-full px-3.5 py-2 text-sm text-stone-900 bg-stone-50 border border-stone-200 rounded-lg placeholder:text-stone-400 resize-none focus:outline-none focus:bg-white focus:border-stone-900 transition-colors"
                />
              )}

              {(data.addressPlacement === 'footer' ||
                data.addressPlacement === 'both') && (
                <div>
                  <label
                    htmlFor="lower-address"
                    className="block text-[11px] font-medium text-stone-500 mb-1"
                  >
                    Lower / Branch Address{' '}
                    <span className="font-normal text-stone-400">
                      (leave blank to use main address)
                    </span>
                  </label>
                  <input
                    id="lower-address"
                    type="text"
                    value={data.footerAddress}
                    onChange={(e) => onChange({ footerAddress: e.target.value })}
                    placeholder="Optional separate address at bottom of page"
                    className="w-full px-3 py-2 text-xs text-stone-900 bg-stone-50 border border-stone-200 rounded-lg placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-stone-900 transition-colors"
                  />
                </div>
              )}
            </div>

            {/* Optional Custom Comment Button & Placement */}
            <div className="pt-1">
              {!data.showOptionalNote ? (
                <button
                  type="button"
                  onClick={() => onChange({ showOptionalNote: true })}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 bg-stone-50 border border-dashed border-stone-300 rounded-lg hover:bg-stone-100 hover:border-stone-400 hover:text-stone-900 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Optional Custom Comment</span>
                </button>
              ) : (
                <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="optional-comment"
                      className="text-xs font-medium text-stone-800"
                    >
                      Optional Comment
                    </label>
                    <button
                      type="button"
                      onClick={() => onChange({ showOptionalNote: false })}
                      className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <input
                    id="optional-comment"
                    type="text"
                    value={data.optionalNote}
                    onChange={(e) => onChange({ optionalNote: e.target.value })}
                    placeholder="e.g. Deals in Wholesale & Retail · NTN / Email"
                    className="w-full px-3 py-2 text-xs text-stone-900 bg-white border border-stone-200 rounded-md placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
                  />

                  <div>
                    <span className="block text-[11px] font-medium text-stone-600 mb-1">
                      Put comment at:
                    </span>
                    <div className="grid grid-cols-4 gap-1 p-0.5 bg-stone-200/70 rounded-md">
                      {NOTE_PLACEMENT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onChange({ optionalNotePlacement: opt.id })
                          }
                          className={`px-1.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            data.optionalNotePlacement === opt.id
                              ? 'bg-white text-stone-900 shadow-xs'
                              : 'text-stone-600 hover:text-stone-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <hr className="border-stone-200" />

        {/* Section 2: Business Filter & Logo Picker */}
        <section aria-labelledby="logo-heading" className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="logo-heading"
              className="text-sm font-semibold text-stone-900 tracking-tight"
            >
              Business &amp; Logo
            </h2>
            <span className="text-xs text-stone-500 truncate max-w-[210px]">
              {statusText}
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-lg border border-stone-200 bg-stone-50 flex items-center justify-center shrink-0 p-1">
              <LogoEmblem
                shopName={data.shopName}
                logoMode={data.logoMode}
                logoFrame={data.logoFrame}
                selectedBusinessId={data.selectedBusinessId}
                selectedIconName={data.selectedIconName}
                customLogoUrl={data.customLogoUrl}
                primaryColor={currentInk.primary}
                tintColor={currentInk.tint}
                size={38}
              />
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 bg-stone-100 rounded-lg flex-1">
              <button
                type="button"
                onClick={() => {
                  onChange({
                    logoMode:
                      data.selectedBusinessId &&
                      data.selectedBusinessId !== 'auto'
                        ? 'business'
                        : 'auto',
                  });
                }}
                className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  logoTab === 'business'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                By Business
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    logoMode: 'icon',
                    selectedIconName:
                      data.selectedIconName || currentResolvedIcon,
                  })
                }
                className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  logoTab === 'all-icons'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                All {ALL_ICON_NAMES.length.toLocaleString()}
              </button>
              <button
                type="button"
                onClick={() => onChange({ logoMode: 'monogram' })}
                className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  logoTab === 'monogram'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Initials
              </button>
            </div>
          </div>

          {/* Business Filter & Instant Logo Picker */}
          {logoTab === 'business' && (
            <div className="space-y-2.5 pt-1">
              {/* Sector Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {BUSINESS_SECTORS.map((sector) => (
                  <button
                    key={sector}
                    type="button"
                    onClick={() => setBusinessSector(sector)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      businessSector === sector
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:text-stone-900 hover:bg-stone-100'
                    }`}
                  >
                    {sector}
                  </button>
                ))}
              </div>

              {/* Filter Businesses Search Box */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={businessSearch}
                  onChange={(e) => setBusinessSearch(e.target.value)}
                  placeholder="Filter business (e.g. bakery, hardware, clinic, solar)…"
                  className="w-full pl-8 pr-3 py-2 text-xs text-stone-900 bg-stone-50 border border-stone-200 rounded-lg placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-stone-900"
                />
              </div>

              {/* Selectable Business List */}
              <div className="max-h-40 overflow-y-auto border border-stone-200 rounded-lg divide-y divide-stone-100 bg-white">
                {businessSector === 'All' && !businessSearch.trim() && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        logoMode: 'auto',
                        selectedBusinessId: 'auto',
                        selectedIconName: undefined,
                      })
                    }
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                      data.logoMode === 'auto'
                        ? 'bg-stone-100 font-semibold text-stone-900'
                        : 'text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <span>Auto-Detect from Shop Name</span>
                    <span className="text-[11px] text-stone-400 font-normal">
                      {autoMatch.matchedLabel}
                    </span>
                  </button>
                )}

                {filteredBusinesses.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-stone-500 text-center">
                    No matching business found for &ldquo;{businessSearch}&rdquo;.
                  </p>
                ) : (
                  filteredBusinesses.map((biz) => {
                    const BizIcon = icons[biz.icons[0]] ?? icons.Store;
                    const selected =
                      data.logoMode === 'business' &&
                      data.selectedBusinessId === biz.id;
                    return (
                      <button
                        key={biz.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            logoMode: 'business',
                            selectedBusinessId: biz.id,
                            selectedIconName: biz.icons[0],
                          })
                        }
                        className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                          selected
                            ? 'bg-stone-100 font-semibold text-stone-900'
                            : 'text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <BizIcon
                            size={15}
                            color={currentInk.primary}
                            className="shrink-0"
                          />
                          <span className="truncate">{biz.label}</span>
                        </span>
                        <span className="text-[10px] text-stone-400 shrink-0">
                          {biz.sector}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Matching Logo Choices for the Selected / Auto-Detected Business */}
              {activeBusiness && activeBusiness.icons.length > 1 && (
                <div>
                  <span className="block text-[11px] font-medium text-stone-500 mb-1.5">
                    Logos for {activeBusiness.label}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeBusiness.icons.map((iconName) => {
                      const IconComp = icons[iconName];
                      const selected = currentResolvedIcon === iconName;
                      return (
                        <button
                          key={iconName}
                          type="button"
                          title={iconName}
                          onClick={() =>
                            onChange({
                              logoMode: 'business',
                              selectedBusinessId: activeBusiness.id,
                              selectedIconName: iconName,
                            })
                          }
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                            selected
                              ? 'border-stone-900 bg-stone-100'
                              : 'border-stone-200 bg-white hover:border-stone-400'
                          }`}
                        >
                          <IconComp
                            size={17}
                            color={currentInk.primary}
                            strokeWidth={1.9}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Full 1,638+ Logo Search Browser */}
          {logoTab === 'all-icons' && (
            <div className="space-y-2.5 pt-1">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={iconSearch}
                  onChange={(e) => setIconSearch(e.target.value)}
                  placeholder="Search 1,638+ icons (e.g. fish, coffee, tools, car)…"
                  className="w-full pl-8 pr-3 py-2 text-xs text-stone-900 bg-stone-50 border border-stone-200 rounded-lg placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-stone-900"
                />
              </div>

              {searchResults.length === 0 ? (
                <p className="text-xs text-stone-500 py-4 text-center border border-stone-200 rounded-lg">
                  No icons found for &ldquo;{iconSearch}&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-7 gap-1.5 max-h-44 overflow-y-auto p-1 border border-stone-200 rounded-lg bg-stone-50/60">
                  {searchResults.map((iconName) => {
                    const IconComp = icons[iconName];
                    const selected =
                      data.logoMode === 'icon' &&
                      data.selectedIconName === iconName;
                    return (
                      <button
                        key={iconName}
                        type="button"
                        title={iconName}
                        onClick={() =>
                          onChange({
                            logoMode: 'icon',
                            selectedIconName: iconName,
                          })
                        }
                        className={`h-9 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                          selected
                            ? 'border-stone-900 bg-white shadow-xs'
                            : 'border-transparent hover:border-stone-300 hover:bg-white'
                        }`}
                      >
                        <IconComp
                          size={18}
                          color={currentInk.primary}
                          strokeWidth={1.9}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Frame Style */}
          {data.logoMode !== 'monogram' && data.logoMode !== 'custom' && (
            <div>
              <span className="block text-xs font-medium text-stone-600 mb-1.5">
                Emblem Frame
              </span>
              <div className="grid grid-cols-5 gap-1 p-1 bg-stone-100 rounded-lg">
                {FRAME_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChange({ logoFrame: f.id })}
                    className={`px-1.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      data.logoFrame === f.id
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Upload Own Logo */}
          <div className="flex items-center gap-2 pt-0.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 bg-stone-50 border border-stone-200 rounded-lg hover:bg-stone-100 hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {data.customLogoUrl
                  ? 'Replace Custom Logo'
                  : 'Upload Your Own Logo'}
              </span>
            </button>

            {data.customLogoUrl && data.logoMode === 'custom' && (
              <button
                type="button"
                onClick={() =>
                  onChange({ logoMode: 'auto', customLogoUrl: undefined })
                }
                className="px-2.5 py-2 text-xs font-medium text-stone-500 hover:text-red-700 border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
        </section>

        <hr className="border-stone-200" />

        {/* Section 3: Stationery Design */}
        <section aria-labelledby="style-heading" className="space-y-4">
          <h2
            id="style-heading"
            className="text-sm font-semibold text-stone-900 tracking-tight"
          >
            Stationery Style
          </h2>

          <div>
            <span className="block text-xs font-medium text-stone-700 mb-1.5">
              Header Layout
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-stone-100 rounded-lg">
              {LAYOUT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ layout: opt.id })}
                  className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    data.layout === opt.id
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-stone-700">
                Ink Color
              </span>
              <span className="text-xs text-stone-500">{currentInk.name}</span>
            </div>
            <div className="flex items-center gap-2.5">
              {INK_PALETTES.map((palette) => {
                const active = data.inkId === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    title={palette.name}
                    aria-label={palette.name}
                    onClick={() => onChange({ inkId: palette.id })}
                    className={`w-8 h-8 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                      active
                        ? 'ring-2 ring-offset-2 ring-stone-900 scale-105'
                        : 'hover:scale-105 ring-1 ring-stone-200'
                    }`}
                    style={{ backgroundColor: palette.primary }}
                  />
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="font-preset"
                className="block text-xs font-medium text-stone-700 mb-1.5"
              >
                Typography
              </label>
              <select
                id="font-preset"
                value={data.fontPreset}
                onChange={(e) =>
                  onChange({ fontPreset: e.target.value as FontPresetId })
                }
                className="w-full px-3 py-2 text-xs font-medium text-stone-900 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900 cursor-pointer"
              >
                {FONT_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="paper-size"
                className="block text-xs font-medium text-stone-700 mb-1.5"
              >
                Paper Size
              </label>
              <select
                id="paper-size"
                value={data.paperSize}
                onChange={(e) =>
                  onChange({ paperSize: e.target.value as PaperSize })
                }
                className="w-full px-3 py-2 text-xs font-medium text-stone-900 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-900 cursor-pointer"
              >
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={data.showBottomRule}
              onChange={(e) =>
                onChange({ showBottomRule: e.target.checked })
              }
              className="w-4 h-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900 cursor-pointer"
            />
            <span className="text-xs text-stone-600">
              Add subtle bottom margin line
            </span>
          </label>
        </section>
      </div>
    </aside>
  );
};
