import { useSEO } from '../../hooks/useSEO';

export default function DisclaimerPage() {
  useSEO({
    title: 'Disclaimer | KIRBIK',
    description: 'Read the general liability disclaimer, copyright policy, and DMCA details for Kirbik online library.',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-6 prose dark:prose-invert">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Disclaimer</h1>
      <p className="mt-2 text-slate-500">Last updated: June 2026</p>
      
      <div className="mt-6 space-y-6 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
        <p>
          If you require any more information or have any questions about our site's disclaimer, please feel free to contact us
          by email at support@kirbik.com.
        </p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">Disclaimers for Kirbik</h2>
        <p>
          All the information on this website - https://kirbik.com - is published in good faith and for general information purpose only.
          Kirbik does not make any warranties about the completeness, reliability, and accuracy of this information. Any action you take
          upon the information you find on this website (Kirbik), is strictly at your own risk. Kirbik will not be liable for any losses
          and/or damages in connection with the use of our website.
        </p>

        <p>
          From our website, you can visit other websites by following hyperlinks to such external sites. While we strive to provide only quality
          links to useful and ethical websites, we have no control over the content and nature of these sites. These links to other websites do
          not imply a recommendation for all the content found on these sites. Site owners and content may change without notice and may occur
          before we have the opportunity to remove a link which may have gone 'bad'.
        </p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">Copyright and DMCA Policy</h2>
        <p>
          Kirbik respects the intellectual property rights of others. If you believe that your copyrighted work has been copied or uploaded to
          our platform in a way that constitutes copyright infringement, please contact us immediately with detailed proof, and we will take
          swift action to review and remove the material in accordance with the Digital Millennium Copyright Act (DMCA).
        </p>
      </div>
    </div>
  );
}
