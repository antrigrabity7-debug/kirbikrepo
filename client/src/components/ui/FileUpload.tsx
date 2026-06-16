import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FileUploadProps {
  accept?: Record<string, string[]>;
  maxSize?: number;
  onFileSelect: (file: File | null) => void;
  file?: File | null;
  label?: string;
  preview?: string | null;
}

export function FileUpload({
  accept = { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
  maxSize = 5 * 1024 * 1024,
  onFileSelect,
  file,
  label = 'Drop file here or click to browse',
  preview,
}: FileUploadProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      onFileSelect(accepted[0] || null);
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
  });

  return (
    <div className="space-y-2">
      <div
        {...getRootProps()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
          isDragActive
            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
            : 'border-slate-300 hover:border-brand-400 dark:border-slate-600'
        )}
      >
        <input {...getInputProps()} />
        <Upload className="mb-2 h-8 w-8 text-slate-400" />
        <p className="text-sm text-slate-500">{label}</p>
      </div>
      {(file || preview) && (
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
          {preview ? (
            <img src={preview} alt="Preview" className="h-12 w-12 rounded object-cover" />
          ) : (
            <File className="h-8 w-8 text-brand-500" />
          )}
          <span className="flex-1 truncate text-sm">{file?.name || 'Current file'}</span>
          <button
            type="button"
            onClick={() => onFileSelect(null)}
            className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
