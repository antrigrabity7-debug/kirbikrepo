import { useSEO } from '../../hooks/useSEO';

export default function ContactPage() {
  useSEO({
    title: 'Contact Us | KIRBIK',
    description: 'Get in touch with Kirbik support. Send us your feedback, inquiries, or bug reports and we will get back to you shortly.',
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:px-6">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">Contact Us</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400">Have questions? We&apos;d love to hear from you.</p>
      <form className="mt-8 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Message</label>
          <textarea rows={5} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-600 px-6 py-2 text-white hover:bg-brand-700">
          Send Message
        </button>
      </form>
    </div>
  );
}
