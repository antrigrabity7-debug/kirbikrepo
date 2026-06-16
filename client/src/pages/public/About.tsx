import { BookOpen, Users, Award, Globe } from 'lucide-react';
import { useSEO } from '../../hooks/useSEO';

export default function AboutPage() {
  useSEO({
    title: 'About Kirbik | Read Books Online',
    description: 'Learn more about Kirbik, your premier destination for digital books. We believe everyone deserves access to great literature, knowledge, and stories.',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-6">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">About Kirbik</h1>
      <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
        Kirbik is your premier destination for digital books. We believe everyone deserves access to great literature,
        knowledge, and stories — anytime, anywhere.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {[
          { icon: BookOpen, title: 'Vast Collection', desc: 'Thousands of e-books across every genre and category.' },
          { icon: Users, title: 'Community', desc: 'Join a growing community of passionate readers worldwide.' },
          { icon: Award, title: 'Quality', desc: 'Curated selection of top-rated and bestselling titles.' },
          { icon: Globe, title: 'Accessible', desc: 'Read on any device, anywhere with instant digital delivery.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-xl border border-slate-200 p-6 dark:border-slate-700">
            <Icon className="mb-3 h-8 w-8 text-brand-600" />
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
            <p className="mt-2 text-sm text-slate-500">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
