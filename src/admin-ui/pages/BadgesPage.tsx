"use client";
import React, { useState } from 'react';
import { Plus, Trash2, X, Edit, Power, PowerOff } from 'lucide-react';
import { useAdminUI } from '../context/AdminUIContext';
import { Badge } from '../types';
import { ProductBadge } from '@/components/product/ProductBadge';
import type { ProductBadgeData } from '@/lib/badge';

const STYLES: { value: Badge['style']; label: string }[] = [
    { value: 'tag', label: 'Tag' },
    { value: 'ribbon', label: 'Ribbon' },
    { value: 'pill', label: 'Pill' },
];
const ANIMATIONS: { value: Badge['animation']; label: string }[] = [
    { value: 'none', label: 'None (static)' },
    { value: 'swing', label: 'Swing' },
    { value: 'shimmer', label: 'Shimmer' },
    { value: 'pulse', label: 'Pulse' },
];

/** Map an admin Badge to the storefront <ProductBadge /> data shape for live preview. */
const toBadgeData = (b: {
    id?: string; text: string; subtext?: string | null; style: Badge['style'];
    bgColor: string; textColor: string; accentColor: string; animation: Badge['animation']; endsAt?: string | null;
}): ProductBadgeData => ({
    id: b.id || 'preview',
    text: b.text || 'BADGE',
    subtext: b.subtext ? b.subtext : null,
    style: b.style,
    bgColor: b.bgColor,
    textColor: b.textColor,
    accentColor: b.accentColor,
    animation: b.animation,
    endsAt: b.endsAt || null,
});

const DEFAULTS = {
    name: '', text: '', subtext: '', style: 'tag' as Badge['style'],
    bgColor: '#7a1b38', textColor: '#ffffff', accentColor: '#f4a7bd',
    animation: 'none' as Badge['animation'], isActive: true, endsAt: '',
};

export const BadgesPage: React.FC = () => {
    const { badges, addBadge, updateBadge, deleteBadge, showToast, confirm, errors, moduleLoading } = useAdminUI();
    const loadError = errors?.badges;
    const isLoading = moduleLoading?.badges;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ ...DEFAULTS });
    const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm(prev => ({ ...prev, [key]: value }));

    const openCreateModal = () => { setEditId(null); setForm({ ...DEFAULTS }); setIsModalOpen(true); };
    const openEditModal = (b: Badge) => {
        setEditId(b.id);
        setForm({
            name: b.name, text: b.text, subtext: b.subtext || '', style: b.style,
            bgColor: b.bgColor, textColor: b.textColor, accentColor: b.accentColor,
            animation: b.animation, isActive: b.isActive, endsAt: b.endsAt || '',
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload: Partial<Badge> = {
                name: form.name.trim() || form.text.trim(),
                text: form.text.trim(),
                subtext: form.subtext.trim() || null,
                style: form.style,
                bgColor: form.bgColor,
                textColor: form.textColor,
                accentColor: form.accentColor,
                animation: form.animation,
                isActive: form.isActive,
                endsAt: form.endsAt || null,
            };
            if (editId) { await updateBadge(editId, payload); showToast('Badge updated successfully.', 'success'); }
            else { await addBadge(payload); showToast('Badge created successfully.', 'success'); }
            setIsModalOpen(false);
        } catch {
            /* error toast already raised by mutate */
        } finally {
            setSaving(false);
        }
    };

    const toggleStatus = async (b: Badge) => {
        try { await updateBadge(b.id, { isActive: !b.isActive }); showToast(`Badge ${!b.isActive ? 'enabled' : 'disabled'}.`, 'success'); } catch {}
    };
    const removeBadge = async (b: Badge) => {
        try {
            const ok = await confirm({
                title: 'Delete this badge?',
                description: `"${b.name || b.text}" will be removed from every product it is assigned to.`,
                cancelLabel: 'Keep Badge', confirmLabel: 'Delete Badge', destructive: true,
            });
            if (!ok) return;
            await deleteBadge(b.id);
            showToast('Badge deleted.', 'info');
        } catch {}
    };

    return (<div className="space-y-6 font-heading">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-black text-2xl text-[#382b31]">Product Badges</h1>
          <p className="text-xs text-[#382b31]/50 font-medium">Create reusable labels (e.g. &ldquo;Limited Edition&rdquo;) and assign them to products individually or in bulk.</p>
        </div>
        <button onClick={openCreateModal} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#673742] to-[#673742] text-white border-transparent shadow-md font-heading font-bold text-xs flex items-center gap-2 cursor-pointer transition-all">
          <Plus className="w-4 h-4"/>
          <span>Create New Badge</span>
        </button>
      </div>

      {loadError ? (
        <div className="bg-[#fff1f3] rounded-3xl p-6 border border-[#e7b7c2] text-center">
          <p className="text-sm font-bold text-[#8a1c3b]">Could not load badges.</p>
          <p className="text-xs text-[#8a1c3b]/70 mt-1">{loadError}</p>
        </div>
      ) : isLoading && badges.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#ecdfe4]/80 text-center">
          <p className="text-sm font-bold text-[#382b31]/50">Loading badges…</p>
        </div>
      ) : badges.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#ecdfe4]/80 text-center">
          <p className="text-sm font-bold text-[#382b31]/70">No badges yet.</p>
          <p className="text-xs text-[#382b31]/40 mt-1">Create your first badge to start labelling products. If the Badges feature was just added, run migration <span className="font-mono">003_add_product_badges.sql</span> first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {badges.map(b => (<div key={b.id} className="bg-white rounded-3xl p-6 border border-[#ecdfe4]/80 shadow-xs space-y-3 relative">
              <div className="flex items-center justify-between border-b border-[#ecdfe4] pb-3">
                <span className="font-black text-sm text-[#382b31] truncate pr-2">{b.name || b.text}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${b.isActive ? 'bg-[#FFF4F6] text-[#673742]' : 'bg-[#FFF4F6] text-[#382b31]/50'}`}>
                  {b.isActive ? 'Active' : 'Disabled'}
                </span>
              </div>

              <div className="flex items-center justify-center min-h-[52px] py-2 rounded-2xl bg-[#FFF4F6]/60" style={{ containerType: 'inline-size' } as React.CSSProperties}>
                <ProductBadge badge={toBadgeData(b)} preview />
              </div>

              <div className="space-y-0.5 text-[11px] text-[#382b31]/50 font-medium">
                <p className="capitalize">Style: {b.style} &bull; Animation: {b.animation}</p>
                {b.endsAt && <p>Ends {String(b.endsAt).replace('T', ' ')}</p>}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#ecdfe4]">
                <button onClick={() => { void toggleStatus(b); }} className="p-1.5 rounded-lg text-xs flex items-center gap-1 font-bold cursor-pointer transition-colors text-[#673742] hover:bg-[#FFF4F6]">
                  {b.isActive ? <PowerOff className="w-3.5 h-3.5"/> : <Power className="w-3.5 h-3.5"/>}
                  <span>{b.isActive ? 'Disable' : 'Enable'}</span>
                </button>
                <button onClick={() => openEditModal(b)} className="p-1.5 text-[#A85A3B] hover:bg-[#FFF4F6] rounded-lg text-xs flex items-center gap-1 font-bold cursor-pointer transition-colors">
                  <Edit className="w-3.5 h-3.5"/>
                  <span>Edit</span>
                </button>
                <button onClick={() => { void removeBadge(b); }} className="p-1.5 text-[#673742] hover:bg-[#FFF4F6] rounded-lg text-xs flex items-center gap-1 font-bold cursor-pointer transition-colors">
                  <Trash2 className="w-3.5 h-3.5"/>
                  <span>Delete</span>
                </button>
              </div>
            </div>))}
        </div>
      )}

      {isModalOpen && (<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#382b31]/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 relative shadow-2xl border border-[#ecdfe4] space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-[#ecdfe4] pb-3 sticky top-0 bg-white">
              <h3 className="font-heading font-black text-lg text-[#382b31]">{editId ? 'Edit Badge' : 'Create Badge'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-[#382b31]/40 hover:text-[#382b31] cursor-pointer"><X className="w-5 h-5"/></button>
            </div>

            {/* Live preview */}
            <div className="flex items-center justify-center min-h-[56px] py-3 rounded-2xl bg-[#FFF4F6]" style={{ containerType: 'inline-size' } as React.CSSProperties}>
              <ProductBadge badge={toBadgeData(form)} preview />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#382b31]/80 block mb-1">Admin Label</label>
                  <input type="text" placeholder="e.g. Limited Edition" value={form.name} onChange={e => set('name', e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-[#ecdfe4] focus:outline-[#673742]"/>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#382b31]/80 block mb-1">Badge Text</label>
                  <input type="text" required maxLength={40} placeholder="e.g. LIMITED" value={form.text} onChange={e => set('text', e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-[#ecdfe4] focus:outline-[#673742]"/>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#382b31]/80 block mb-1">Subtext <span className="font-medium text-[#382b31]/40">(optional)</span></label>
                <input type="text" maxLength={60} placeholder="e.g. While stocks last" value={form.subtext} onChange={e => set('subtext', e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-[#ecdfe4] focus:outline-[#673742]"/>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#382b31]/80 block mb-1">Style</label>
                  <select value={form.style} onChange={e => set('style', e.target.value as Badge['style'])} className="w-full px-3 py-2 text-xs rounded-xl border border-[#ecdfe4] bg-white focus:outline-[#673742]">
                    {STYLES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-[#382b31]/80 block mb-1">Animation</label>
                  <select value={form.animation} onChange={e => set('animation', e.target.value as Badge['animation'])} className="w-full px-3 py-2 text-xs rounded-xl border border-[#ecdfe4] bg-white focus:outline-[#673742]">
                    {ANIMATIONS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {([['bgColor', 'Background'], ['textColor', 'Text'], ['accentColor', 'Accent']] as const).map(([key, label]) => (
                  <div key={key}>
                    <label className="text-xs font-bold text-[#382b31]/80 block mb-1">{label}</label>
                    <div className="flex items-center gap-1.5">
                      <input type="color" value={form[key]} onChange={e => set(key, e.target.value)} className="h-8 w-9 shrink-0 rounded-lg border border-[#ecdfe4] cursor-pointer bg-white"/>
                      <input type="text" value={form[key]} onChange={e => set(key, e.target.value)} className="w-full px-2 py-2 text-[11px] font-mono rounded-xl border border-[#ecdfe4] focus:outline-[#673742]"/>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 items-end">
                <div>
                  <label className="text-xs font-bold text-[#382b31]/80 block mb-1">Ends At <span className="font-medium text-[#382b31]/40">(optional)</span></label>
                  <input type="datetime-local" value={form.endsAt} onChange={e => set('endsAt', e.target.value)} className="w-full px-3 py-2 text-xs rounded-xl border border-[#ecdfe4] focus:outline-[#673742]"/>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-[#382b31]/80 pb-2 cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} className="h-4 w-4 rounded accent-[#673742]"/>
                  <span>Active (visible on storefront)</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-[#FFF4F6] text-[#382b31]/80 font-bold text-xs hover:bg-[#ecdfe4]/50 cursor-pointer">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#673742] to-[#673742] text-white border-transparent font-bold text-xs shadow-md cursor-pointer disabled:opacity-60">
                  {saving ? 'Saving…' : editId ? 'Update Badge' : 'Create Badge'}
                </button>
              </div>
            </form>
          </div>
        </div>)}
    </div>);
};

export default BadgesPage;
