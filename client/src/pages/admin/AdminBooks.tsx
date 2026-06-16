import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import type { Book, Category } from '../../types';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { FileUpload } from '../../components/ui/FileUpload';
import { Badge, statusBadge } from '../../components/ui/Badge';
import { formatPrice } from '../../lib/utils';

export default function AdminBooksPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverFile2, setCoverFile2] = useState<File | null>(null);
  const [coverFile3, setCoverFile3] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [form, setForm] = useState({ title: '', author: '', description: '', price: '', categoryId: '', status: 'DRAFT', language: 'ENGLISH', totalPages: '100', coverUrl: '', coverUrl2: '', coverUrl3: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'books'],
    queryFn: async () => {
      const { data } = await api.get('/admin/books');
      return data.data as { books: Book[]; total: number };
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data.data as Category[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (coverFile) fd.append('cover', coverFile);
      if (coverFile2) fd.append('cover2', coverFile2);
      if (coverFile3) fd.append('cover3', coverFile3);
      if (pdfFile) fd.append('pdf', pdfFile);
      if (editing) {
        await api.put(`/admin/books/${editing.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/admin/books', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      toast.success(editing ? 'Book updated' : 'Book created');
      setModalOpen(false);
      resetForm();
    },
    onError: () => toast.error('Failed to save book'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/books/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      toast.success('Book deleted');
    },
  });

  const resetForm = () => {
    setForm({ title: '', author: '', description: '', price: '', categoryId: '', status: 'DRAFT', language: 'ENGLISH', totalPages: '100', coverUrl: '', coverUrl2: '', coverUrl3: '' });
    setEditing(null);
    setCoverFile(null);
    setCoverFile2(null);
    setCoverFile3(null);
    setPdfFile(null);
  };

  const openEdit = (book: Book) => {
    setEditing(book);
    setForm({
      title: book.title,
      author: book.author,
      description: book.description,
      price: String(book.price),
      categoryId: book.categoryId,
      status: book.status || 'DRAFT',
      language: (book.language as string) || 'ENGLISH',
      totalPages: String(book.totalPages || 100),
      coverUrl: book.coverUrl || '',
      coverUrl2: (book.coverUrl2 as string) || '',
      coverUrl3: (book.coverUrl3 as string) || '',
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!form.author.trim()) {
      toast.error('Author is required');
      return;
    }
    if (!form.description.trim()) {
      toast.error('Description is required');
      return;
    }
    if (!form.price || parseFloat(form.price) <= 0) {
      toast.error('Please enter a valid price greater than 0');
      return;
    }
    if (!form.categoryId) {
      toast.error('Please select a category');
      return;
    }
    if (!editing && !coverFile && !form.coverUrl.trim()) {
      toast.error('Please upload a cover image or enter a cover image URL');
      return;
    }
    if (!editing && !pdfFile) {
      toast.error('Please upload a PDF file');
      return;
    }
    saveMutation.mutate();
  };

  const columns = [
    { key: 'title', header: 'Title' },
    { key: 'author', header: 'Author' },
    { key: 'price', header: 'Price', render: (b: Book) => formatPrice(b.price) },
    { key: 'status', header: 'Status', render: (b: Book) => <Badge variant={statusBadge(b.status || 'DRAFT')}>{b.status}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      render: (b: Book) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(b)} className="text-brand-600 hover:text-brand-700"><Pencil className="h-4 w-4" /></button>
          <button onClick={() => deleteMutation.mutate(b.id)} className="text-red-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Books</h1>
        <Button onClick={() => { resetForm(); setModalOpen(true); }} className="gap-2">
          <Plus className="h-4 w-4" /> Add Book
        </Button>
      </div>
      {isLoading ? <p>Loading...</p> : (
        <DataTable columns={columns} data={data?.books || []} keyField="id" />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Book' : 'Add Book'} size="lg">
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <Select
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              options={[{ value: '', label: 'Select...' }, ...(categories || []).map((c) => ({ value: c.id, label: c.name }))]}
            />
          </div>
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={[{ value: 'DRAFT', label: 'Draft' }, { value: 'PUBLISHED', label: 'Published' }]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Language"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              options={[
                { value: 'ENGLISH', label: '🇬🇧 English' },
                { value: 'BENGALI', label: '🇧🇩 Bengali (বাংলা)' },
                { value: 'HINDI', label: '🇮🇳 Hindi (हिन्दी)' },
              ]}
            />
            <Input
              label="Total Pages"
              type="number"
              placeholder="e.g. 250"
              value={form.totalPages}
              onChange={(e) => setForm({ ...form, totalPages: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 border-b border-slate-200 dark:border-slate-700 pb-4">
            <div>
              <FileUpload
                label="Cover image 1 file"
                file={coverFile}
                preview={coverFile ? undefined : (form.coverUrl || editing?.coverUrl)}
                onFileSelect={setCoverFile}
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="mb-2 text-center text-xs font-semibold text-slate-400">OR</span>
              <Input
                label="Cover Image 1 URL"
                placeholder="https://example.com/image.jpg"
                value={form.coverUrl}
                onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 border-b border-slate-200 dark:border-slate-700 pb-4">
            <div>
              <FileUpload
                label="Cover image 2 file (Optional)"
                file={coverFile2}
                preview={coverFile2 ? undefined : (form.coverUrl2 || (editing?.coverUrl2 as string))}
                onFileSelect={setCoverFile2}
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="mb-2 text-center text-xs font-semibold text-slate-400">OR</span>
              <Input
                label="Cover Image 2 URL (Optional)"
                placeholder="https://example.com/image2.jpg"
                value={form.coverUrl2}
                onChange={(e) => setForm({ ...form, coverUrl2: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 pb-4">
            <div>
              <FileUpload
                label="Cover image 3 file (Optional)"
                file={coverFile3}
                preview={coverFile3 ? undefined : (form.coverUrl3 || (editing?.coverUrl3 as string))}
                onFileSelect={setCoverFile3}
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="mb-2 text-center text-xs font-semibold text-slate-400">OR</span>
              <Input
                label="Cover Image 3 URL (Optional)"
                placeholder="https://example.com/image3.jpg"
                value={form.coverUrl3}
                onChange={(e) => setForm({ ...form, coverUrl3: e.target.value })}
              />
            </div>
          </div>
          <FileUpload
            label="PDF file"
            accept={{ 'application/pdf': ['.pdf'] }}
            maxSize={50 * 1024 * 1024}
            file={pdfFile}
            onFileSelect={setPdfFile}
          />
          <Button onClick={handleSave} loading={saveMutation.isPending} className="w-full">
            {editing ? 'Update Book' : 'Create Book'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
