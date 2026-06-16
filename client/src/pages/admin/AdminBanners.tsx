import { useState, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ImagePlus,
  Pencil,
  Trash2,
  GripVertical,
  X,
  CheckCircle,
  XCircle,
  Upload,
  Link as LinkIcon,
  Type,
  AlignLeft,
  Plus,
  Eye,
  EyeOff,
} from 'lucide-react';
import api from '../../lib/axios';
import type { Banner } from '../../types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const MAX_BANNERS = 9;

const emptyForm = {
  name: '',
  imageUrl: '',
  buttonText: '',
  buttonLink: '',
  active: true,
};

type FormState = typeof emptyForm;

// ─── Modal ────────────────────────────────────────────────────────────────────

function BannerModal({
  open,
  onClose,
  onSubmit,
  initial,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FormData) => void;
  initial?: Banner | null;
  loading: boolean;
}) {
  const [form, setForm] = useState<FormState>({
    name: initial?.name ?? '',
    imageUrl: initial?.imageUrl ?? '',
    buttonText: initial?.buttonText ?? '',
    buttonLink: initial?.buttonLink ?? '',
    active: initial?.active ?? true,
  });
  const [preview, setPreview] = useState<string>(initial?.imageUrl ?? '');
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (!f || !f.type.startsWith('image/')) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('buttonText', form.buttonText);
    fd.append('buttonLink', form.buttonLink);
    fd.append('active', String(form.active));
    if (file) {
      fd.append('image', file);
    } else if (form.imageUrl) {
      fd.append('imageUrl', form.imageUrl);
    }
    onSubmit(fd);
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative z-10 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10">
                <ImagePlus className="h-5 w-5 text-brand-500" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {initial ? 'Edit Banner' : 'Add New Banner'}
                </h2>
                <p className="text-xs text-slate-500">
                  {initial ? 'Update banner details' : 'Upload a new promotional banner'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Left — Image Drop Zone */}
              <div className="space-y-3">
                <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <Upload className="h-3.5 w-3.5" />
                  Banner Image
                </label>

                {/* Drop zone / preview */}
                <div
                  className="relative flex h-52 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 transition-all hover:border-brand-400 hover:bg-brand-50/50 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-brand-500"
                  onClick={() => fileRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                >
                  {preview ? (
                    <>
                      <img
                        src={preview}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity">
                        <div className="rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700">
                          Click to change
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center">
                      <ImagePlus className="mx-auto h-10 w-10 text-slate-400" />
                      <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                        Drop image or click to upload
                      </p>
                      <p className="text-xs text-slate-400">PNG, JPG, WebP up to 10MB</p>
                    </div>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFile}
                />

                {/* Or URL */}
                {!file && (
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      placeholder="Or paste image URL…"
                      value={form.imageUrl}
                      onChange={(e) => {
                        setForm({ ...form, imageUrl: e.target.value });
                        setPreview(e.target.value);
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                )}
              </div>

              {/* Right — Fields */}
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <AlignLeft className="h-3.5 w-3.5" />
                    Banner Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Summer Sale Banner"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>

                {/* Button Text */}
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <Type className="h-3.5 w-3.5" />
                    Button Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Shop Now"
                    value={form.buttonText}
                    onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>

                {/* Button Link */}
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <LinkIcon className="h-3.5 w-3.5" />
                    Button Link
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. /books or https://..."
                    value={form.buttonLink}
                    onChange={(e) => setForm({ ...form, buttonLink: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>

                {/* Status Toggle */}
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Status
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, active: true })}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-all ${
                        form.active
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700'
                      }`}
                    >
                      <CheckCircle className="h-4 w-4" /> Active
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, active: false })}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-all ${
                        !form.active
                          ? 'border-slate-500 bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700'
                      }`}
                    >
                      <XCircle className="h-4 w-4" /> Inactive
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60 transition-colors"
              >
                {loading ? (
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {initial ? 'Save Changes' : 'Add Banner'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Banner Card ──────────────────────────────────────────────────────────────

function BannerCard({
  banner,
  index,
  onEdit,
  onDelete,
  onToggleStatus,
  isDragging,
  onDragStart,
  onDragEnter,
  onDragEnd,
  onDrop,
}: {
  banner: Banner;
  index: number;
  onEdit: (b: Banner) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (b: Banner) => void;
  isDragging: boolean;
  onDragStart: (index: number) => void;
  onDragEnter: (index: number) => void;
  onDragEnd: () => void;
  onDrop: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: isDragging ? 0.4 : 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      draggable
      onDragStart={() => onDragStart(index)}
      onDragEnter={() => onDragEnter(index)}
      onDragEnd={onDragEnd}
      onDrop={onDrop}
      onDragOver={(e) => e.preventDefault()}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 cursor-grab active:cursor-grabbing"
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-700">
        <img
          src={banner.imageUrl}
          alt={banner.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Drag handle */}
        <div className="absolute top-3 left-3 flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical className="h-4 w-4" />
        </div>

        {/* Sort order badge */}
        <div className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm text-xs font-bold text-white">
          {index + 1}
        </div>

        {/* Status badge */}
        <div className="absolute bottom-3 left-3">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm ${
              banner.active
                ? 'bg-emerald-500/90 text-white'
                : 'bg-slate-500/90 text-white'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${banner.active ? 'bg-white' : 'bg-slate-300'}`} />
            {banner.active ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Hover actions overlay */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(banner)}
            className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors shadow-lg"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
          <button
            onClick={() => onToggleStatus(banner)}
            className="flex items-center gap-1.5 rounded-lg bg-white/90 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-white transition-colors shadow-lg"
          >
            {banner.active ? (
              <><EyeOff className="h-3.5 w-3.5" /> Deactivate</>
            ) : (
              <><Eye className="h-3.5 w-3.5" /> Activate</>
            )}
          </button>
          <button
            onClick={() => onDelete(banner.id)}
            className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-2 text-xs font-medium text-white hover:bg-red-600 transition-colors shadow-lg"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      </div>

      {/* Card info */}
      <div className="p-4">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate">{banner.name}</h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          {banner.buttonText ? (
            <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 truncate">
              <LinkIcon className="h-3 w-3 shrink-0" />
              {banner.buttonText}
            </span>
          ) : (
            <span className="text-xs text-slate-400 italic">No button</span>
          )}
          <span className="shrink-0 text-xs text-slate-400">#{banner.sortOrder}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────

function DeleteConfirm({ id, onConfirm, onCancel, loading }: {
  id: string;
  onConfirm: (id: string) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
      <motion.div
        className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 mx-auto mb-4">
          <Trash2 className="h-6 w-6 text-red-500" />
        </div>
        <h3 className="text-center text-lg font-semibold text-slate-900 dark:text-slate-100">Delete Banner?</h3>
        <p className="mt-1.5 text-center text-sm text-slate-500 dark:text-slate-400">
          This action cannot be undone. The banner image will also be removed.
        </p>
        <div className="mt-5 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(id)}
            disabled={loading}
            className="flex-1 rounded-lg bg-red-500 py-2.5 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-60 transition-colors"
          >
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminBannersPage() {
  const qc = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Drag state
  const dragIndex = useRef<number | null>(null);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reordering, setReordering] = useState(false);

  // ── Queries ────────────────────────────────────────────────────────────────

  const { isLoading } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: async () => {
      const { data } = await api.get('/admin/banners');
      const list = data.data as Banner[];
      setBanners(list);
      return list;
    },
  });

  // ── Mutations ──────────────────────────────────────────────────────────────

  const createMutation = useMutation({
    mutationFn: (fd: FormData) =>
      api.post('/admin/banners', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      setModalOpen(false);
      setEditing(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, fd }: { id: string; fd: FormData }) =>
      api.put(`/admin/banners/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      setModalOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/banners/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      setDeleteId(null);
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (order: { id: string; sortOrder: number }[]) =>
      api.put('/admin/banners/reorder', { order }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-banners'] }),
  });

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSubmit = (fd: FormData) => {
    if (editing) {
      updateMutation.mutate({ id: editing.id, fd });
    } else {
      createMutation.mutate(fd);
    }
  };

  const handleToggleStatus = (banner: Banner) => {
    const fd = new FormData();
    fd.append('active', String(!banner.active));
    updateMutation.mutate({ id: banner.id, fd });
  };

  // Drag & Drop
  const handleDragStart = (index: number) => {
    dragIndex.current = index;
  };

  const handleDragEnter = (index: number) => {
    if (dragIndex.current === null || dragIndex.current === index) return;
    const updated = [...banners];
    const [moved] = updated.splice(dragIndex.current, 1);
    updated.splice(index, 0, moved);
    dragIndex.current = index;
    setBanners(updated);
  };

  const handleDragEnd = () => {
    dragIndex.current = null;
    setReordering(true);
    const order = banners.map((b, i) => ({ id: b.id, sortOrder: i }));
    reorderMutation.mutate(order, { onSettled: () => setReordering(false) });
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  const canAdd = banners.length < MAX_BANNERS;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Banner Management
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage promotional banners displayed on the homepage.{' '}
            <span className={`font-medium ${banners.length >= MAX_BANNERS ? 'text-red-500' : 'text-brand-500'}`}>
              {banners.length}/{MAX_BANNERS} used
            </span>
          </p>
        </div>
        <button
          disabled={!canAdd}
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all ${
            canAdd
              ? 'bg-brand-500 hover:bg-brand-600 hover:shadow-md'
              : 'cursor-not-allowed bg-slate-300 dark:bg-slate-700'
          }`}
          title={!canAdd ? `Maximum of ${MAX_BANNERS} banners reached` : 'Add banner'}
        >
          <Plus className="h-4 w-4" />
          Add Banner
        </button>
      </div>

      {/* Capacity Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>Slot usage</span>
          <span>{banners.length} of {MAX_BANNERS} banners</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <motion.div
            className={`h-full rounded-full transition-all ${
              banners.length >= MAX_BANNERS ? 'bg-red-500' : banners.length >= 7 ? 'bg-amber-500' : 'bg-brand-500'
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${(banners.length / MAX_BANNERS) * 100}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
          <GripVertical className="h-3.5 w-3.5" />
          Drag cards to reorder banners
          {reordering && <span className="ml-auto text-brand-500 animate-pulse">Saving order…</span>}
        </div>
      </div>

      {/* Banners Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : banners.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 py-20 dark:border-slate-700 dark:bg-slate-800/50"
        >
          <ImagePlus className="h-14 w-14 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-4 text-lg font-semibold text-slate-700 dark:text-slate-300">
            No banners yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add your first promotional banner to get started
          </p>
          <button
            onClick={() => { setEditing(null); setModalOpen(true); }}
            className="mt-6 flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 transition-colors"
          >
            <Plus className="h-4 w-4" /> Add First Banner
          </button>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence>
            {banners.map((banner, i) => (
              <BannerCard
                key={banner.id}
                banner={banner}
                index={i}
                onEdit={(b) => {
                  setEditing(b);
                  setModalOpen(true);
                }}
                onDelete={(id) => setDeleteId(id)}
                onToggleStatus={handleToggleStatus}
                isDragging={dragIndex.current === i}
                onDragStart={handleDragStart}
                onDragEnter={handleDragEnter}
                onDragEnd={handleDragEnd}
                onDrop={() => {}}
              />
            ))}
          </AnimatePresence>

          {/* Ghost slots for visual feedback */}
          {Array.from({ length: MAX_BANNERS - banners.length }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="flex h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-800/30 cursor-pointer hover:border-brand-300 hover:bg-brand-50/30 transition-colors"
              onClick={() => { setEditing(null); setModalOpen(true); }}
            >
              <Plus className="h-8 w-8 text-slate-300 dark:text-slate-600" />
              <span className="mt-2 text-xs text-slate-400">Empty slot</span>
            </div>
          ))}
        </motion.div>
      )}

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <BannerModal
            key={editing?.id ?? 'new'}
            open={modalOpen}
            onClose={() => { setModalOpen(false); setEditing(null); }}
            onSubmit={handleSubmit}
            initial={editing}
            loading={createMutation.isPending || updateMutation.isPending}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {deleteId && (
          <DeleteConfirm
            id={deleteId}
            onConfirm={(id) => deleteMutation.mutate(id)}
            onCancel={() => setDeleteId(null)}
            loading={deleteMutation.isPending}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
