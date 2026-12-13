"use client";
import React, { useMemo, useState } from 'react';
import { Save, RotateCcw, Megaphone, Type, Clock, MousePointerClick } from 'lucide-react';
import { useAdminUI } from '../context/AdminUIContext';
import { SaleWidget1212 } from '@/components/layout/SaleWidget1212';
import { DEFAULT_SALE_WIDGET, isSafeSaleLink, type SaleWidgetConfig } from '@/config/sale';

const field =
  'w-full rounded-xl border border-[#ecdfe4] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#673742] disabled:opacity-50';
const labelCls = 'mb-1 block text-xs font-bold text-[#382b31]/80';

/** Convert a stored value into the "YYYY-MM-DDTHH:mm" shape a datetime-local input expects. */
function toLocalInput(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return value.slice(0, 16);
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  const off = parsed.getTime() - parsed.getTimezoneOffset() * 60000;
  return new Date(off).toISOString().slice(0, 16);
}

export const SaleWidgetPage: React.FC = () => {
  const { settings, updateSaleWidget, showToast } = useAdminUI();
  // Colours are kept at their defaults (the widget's look comes from the printed
  // artwork, so there are no colour controls), but we still send a valid palette.
  const [draft, setDraft] = useState<SaleWidgetConfig>(() => ({
    ...DEFAULT_SALE_WIDGET,
    ...(settings.saleWidget || {}),
    countdownLabels: { ...DEFAULT_SALE_WIDGET.countdownLabels, ...(settings.saleWidget?.countdownLabels || {}) },
    colors: { ...DEFAULT_SALE_WIDGET.colors, ...(settings.saleWidget?.colors || {}) },
  }));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const change = <K extends keyof SaleWidgetConfig>(key: K, value: SaleWidgetConfig[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };
  const changeLabel = (key: keyof SaleWidgetConfig['countdownLabels'], value: string) => {
    setDraft(prev => ({ ...prev, countdownLabels: { ...prev.countdownLabels, [key]: value } }));
    setSaved(false);
  };

  const errors = useMemo(() => {
    const list: string[] = [];
    if (!isSafeSaleLink(draft.ctaLink)) list.push('CTA link must be a same-site path that starts with "/".');
    if (Number.isNaN(Date.parse(draft.endsAt))) list.push('End date & time is not valid.');
    return list;
  }, [draft]);

  const reset = () => {
    setDraft({
      ...DEFAULT_SALE_WIDGET,
      countdownLabels: { ...DEFAULT_SALE_WIDGET.countdownLabels },
      colors: { ...DEFAULT_SALE_WIDGET.colors },
    });
    setSaved(false);
    showToast('Reset to default values. Click save to apply.', 'info');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (errors.length) {
      showToast(errors[0], 'error');
      return;
    }
    setSaving(true);
    try {
      await updateSaleWidget(draft);
      setSaved(true);
      showToast('Sale widget saved successfully.', 'success');
    } catch {
      /* error toast already surfaced by the mutation */
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl space-y-6 font-heading">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#382b31]">
          <Megaphone size={22} className="text-[#673742]" />
          <span>12.12 Sale Widget</span>
        </h1>
        <p className="mt-2 text-sm text-[#74665C]">
          Control the floating promotional widget shown on the storefront. Changes apply the next time a shopper loads the site.
        </p>
      </div>

      {saved && (
        <p role="status" className="rounded-2xl bg-[#FFF4F6] p-4 text-sm text-[#673742]">
          Sale widget saved. The storefront now uses these settings.
        </p>
      )}

      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errors.map(message => (
            <li key={message}>• {message}</li>
          ))}
        </ul>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <form onSubmit={submit} className="space-y-6">
          <fieldset disabled={saving} className="space-y-6 disabled:opacity-60">
            {/* Enable */}
            <section className="rounded-3xl border border-[#ecdfe4] bg-gradient-to-br from-[#F7E5DE] to-[#FFFCF8] p-6">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <span>
                  <span className="block font-semibold text-[#382b31]">Show the sale widget</span>
                  <span className="mt-1 block text-xs text-[#74665C]">
                    When off, the widget is removed from the storefront entirely.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  onChange={e => change('enabled', e.target.checked)}
                  className="h-6 w-6 shrink-0 accent-[#673742]"
                />
              </label>
            </section>

            {/* Copy */}
            <section className="rounded-3xl border border-[#ecdfe4] bg-white p-6">
              <h2 className="mb-4 flex items-center gap-2 font-semibold text-[#382b31]">
                <Type size={18} className="text-[#673742]" /> <span>Text content</span>
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label>
                  <span className={labelCls}>Pre-text</span>
                  <input className={field} value={draft.preText} onChange={e => change('preText', e.target.value)} maxLength={24} placeholder="SPECIAL SALE ON" />
                </label>
                <label>
                  <span className={labelCls}>Discount value</span>
                  <input className={field} value={draft.discountValue} onChange={e => change('discountValue', e.target.value)} maxLength={12} placeholder="EVERYTHING" />
                  <span className="mt-1 block text-[11px] text-[#74665C]">The big word inside the pill — it auto-shrinks to fit.</span>
                </label>
                <label>
                  <span className={labelCls}>Suffix</span>
                  <input className={field} value={draft.suffix} onChange={e => change('suffix', e.target.value)} maxLength={12} placeholder="(optional)" />
                  <span className="mt-1 block text-[11px] text-[#74665C]">Leave empty to hide it.</span>
                </label>
                <label>
                  <span className={labelCls}>Title</span>
                  <input className={field} value={draft.title} onChange={e => change('title', e.target.value)} maxLength={24} />
                </label>
                <label>
                  <span className={labelCls}>Subtitle</span>
                  <input className={field} value={draft.subtitle} onChange={e => change('subtitle', e.target.value)} maxLength={40} />
                </label>
                <label className="sm:col-span-3">
                  <span className={labelCls}>Tagline</span>
                  <input className={field} value={draft.tagline} onChange={e => change('tagline', e.target.value)} maxLength={120} />
                </label>
              </div>
            </section>

            {/* Countdown */}
            <section className="rounded-3xl border border-[#ecdfe4] bg-white p-6">
              <h2 className="mb-4 flex items-center gap-2 font-semibold text-[#382b31]">
                <Clock size={18} className="text-[#673742]" /> <span>Countdown</span>
              </h2>
              <label className="mb-4 flex cursor-pointer items-center gap-3 text-sm text-[#382b31]">
                <input type="checkbox" checked={draft.showCountdown} onChange={e => change('showCountdown', e.target.checked)} className="h-5 w-5 accent-[#673742]" />
                <span>Show the countdown timer</span>
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelCls}>Sale ends at</span>
                  <input
                    type="datetime-local"
                    className={field}
                    value={toLocalInput(draft.endsAt)}
                    onChange={e => change('endsAt', e.target.value)}
                  />
                  <span className="mt-1 block text-[11px] text-[#74665C]">The widget hides automatically once this moment passes.</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['days', 'hours', 'minutes', 'seconds'] as const).map(unit => (
                    <label key={unit}>
                      <span className={labelCls + ' capitalize'}>{unit}</span>
                      <input
                        className={field + ' px-2'}
                        value={draft.countdownLabels[unit]}
                        onChange={e => changeLabel(unit, e.target.value)}
                        maxLength={16}
                        disabled={!draft.showCountdown}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </section>

            {/* CTA */}
            <section className="rounded-3xl border border-[#ecdfe4] bg-white p-6">
              <h2 className="mb-4 flex items-center gap-2 font-semibold text-[#382b31]">
                <MousePointerClick size={18} className="text-[#673742]" /> <span>Call to action</span>
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelCls}>Button text</span>
                  <input className={field} value={draft.ctaText} onChange={e => change('ctaText', e.target.value)} maxLength={32} />
                </label>
                <label>
                  <span className={labelCls}>Button link</span>
                  <input
                    className={`${field} ${!isSafeSaleLink(draft.ctaLink) ? 'ring-2 ring-red-300' : ''}`}
                    value={draft.ctaLink}
                    onChange={e => change('ctaLink', e.target.value)}
                    placeholder="/shop"
                    maxLength={200}
                  />
                  <span className="mt-1 block text-[11px] text-[#74665C]">Must be a same-site path, e.g. /shop or /bundles.</span>
                </label>
              </div>
            </section>

            {/* Appearance note — colours are fixed by the printed artwork. */}
            <section className="rounded-3xl border border-dashed border-[#ecdfe4] bg-[#FFFCF8] p-6">
              <h2 className="mb-1 flex items-center gap-2 font-semibold text-[#382b31]">
                <Megaphone size={18} className="text-[#673742]" /> <span>Appearance</span>
              </h2>
              <p className="text-sm text-[#74665C]">
                The widget’s look (the pink gift-tag, ribbon, bow and flowers) comes from a fixed piece of artwork, so there are
                no colour controls — only the text, countdown and button above are editable. The live preview on the right shows
                exactly what shoppers will see.
              </p>
            </section>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving || errors.length > 0}
                className="flex items-center gap-2 rounded-xl bg-[#673742] px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#542c35] disabled:opacity-50"
              >
                <Save size={18} />
                <span>{saving ? 'Saving…' : 'Save sale widget'}</span>
              </button>
              <button
                type="button"
                onClick={reset}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl border border-[#ecdfe4] px-5 py-3 text-sm font-semibold text-[#673742] transition-colors hover:bg-[#FFF4F6] disabled:opacity-50"
              >
                <RotateCcw size={16} />
                <span>Reset to default</span>
              </button>
            </div>
          </fieldset>
        </form>

        {/* Live preview */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-3xl border border-[#ecdfe4] bg-white p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#382b31]/60">Live preview</p>
            <div className="overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#fff5f6,#f7e5de)] min-h-[380px]">
              {draft.enabled ? (
                <SaleWidget1212 previewConfig={draft} />
              ) : (
                <p className="p-8 text-center text-sm text-[#74665C]">Widget is disabled and will not appear on the storefront.</p>
              )}
            </div>
            <p className="mt-2 text-[11px] text-[#74665C]">
              The real widget hangs from the top-right of every storefront page with a gentle swing (static when reduced motion is on).
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default SaleWidgetPage;
