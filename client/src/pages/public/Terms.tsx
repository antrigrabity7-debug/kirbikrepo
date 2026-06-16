import { useSEO } from '../../hooks/useSEO';

export default function TermsPage() {
  useSEO({
    title: 'Terms & Conditions | KIRBIK',
    description: 'Our terms and conditions govern your use of the Kirbik digital library, book purchases, and licensing rules.',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-6 prose dark:prose-invert">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Terms & Conditions</h1>
      <p className="mt-2 text-slate-500">Last updated: June 2026</p>
      
      <div className="mt-6 space-y-6 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
        <p>
          Welcome to Kirbik! These terms and conditions outline the rules and regulations for the use of Kirbik's Website,
          located at https://kirbik.com.
        </p>

        <p>
          By accessing this website we assume you accept these terms and conditions. Do not continue to use Kirbik if you do not
          agree to take all of the terms and conditions stated on this page.
        </p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">License</h2>
        <p>
          Unless otherwise stated, Kirbik and/or its licensors own the intellectual property rights for all material on Kirbik.
          All intellectual property rights are reserved. You may access this from Kirbik for your own personal use subjected to
          restrictions set in these terms and conditions.
        </p>

        <p>You must not:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Republish material from Kirbik</li>
          <li>Sell, rent, or sub-license material from Kirbik</li>
          <li>Reproduce, duplicate, or copy material from Kirbik</li>
          <li>Redistribute content from Kirbik</li>
        </ul>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">Book Access & Purchases</h2>
        <p>
          All digital items, including e-books and PDFs purchased or acquired through Kirbik, are granted to you under a limited,
          non-exclusive, non-transferable personal use license. Digital book content is copy-protected, and users are strictly prohibited
          from capturing screenshots, printouts, or sharing download streams. Violating content security measures will result in immediate
          account termination.
        </p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">Liability Disclaimer</h2>
        <p>
          To the maximum extent permitted by applicable law, we exclude all representations, warranties, and conditions relating to our website
          and the use of this website. Nothing in this disclaimer will limit or exclude our or your liability for death or personal injury, or fraud.
        </p>
      </div>
    </div>
  );
}
