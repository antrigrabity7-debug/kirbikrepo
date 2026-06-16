import { useSEO } from '../../hooks/useSEO';

export default function PrivacyPolicyPage() {
  useSEO({
    title: 'Privacy Policy | KIRBIK',
    description: 'Our privacy policy details cookie usage, data protection, and third-party advertising disclosures for AdSense compliance.',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-6 prose dark:prose-invert">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Privacy Policy</h1>
      <p className="mt-2 text-slate-500">Last updated: June 2026</p>
      
      <div className="mt-6 space-y-6 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
        <p>
          At Kirbik, accessible from https://kirbik.com, one of our main priorities is the privacy of our visitors.
          This Privacy Policy document contains types of information that is collected and recorded by Kirbik and how we use it.
        </p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">Consent</h2>
        <p>By using our website, you hereby consent to our Privacy Policy and agree to its terms.</p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">Information We Collect</h2>
        <p>
          The personal information that you are asked to provide, and the reasons why you are asked to provide it,
          will be made clear to you at the point we ask you to provide your personal information.
          If you contact us directly, we may receive additional information about you such as your name, email address,
          phone number, the contents of the message and/or attachments you may send us, and any other information you may choose to provide.
        </p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">How We Use Your Information</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Provide, operate, and maintain our website</li>
          <li>Improve, personalize, and expand our website</li>
          <li>Understand and analyze how you use our website</li>
          <li>Develop new products, services, features, and functionality</li>
          <li>Communicate with you, either directly or through one of our partners, including for customer service</li>
          <li>Send you emails regarding transactions or updates</li>
          <li>Find and prevent fraud</li>
        </ul>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">Google DoubleClick DART Cookie</h2>
        <p>
          Google is one of the third-party vendors on our site. It also uses cookies, known as DART cookies, to serve ads
          to our site visitors based upon their visit to www.website.com and other sites on the internet. However, visitors
          may choose to decline the use of DART cookies by visiting the Google ad and content network Privacy Policy at the
          following URL – <a href="https://policies.google.com/technologies/ads" className="text-brand-600 hover:underline">https://policies.google.com/technologies/ads</a>.
        </p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">Advertising Partners Privacy Policies</h2>
        <p>
          Third-party ad servers or ad networks use technologies like cookies, JavaScript, or Web Beacons that are used in
          their respective advertisements and links that appear on Kirbik, which are sent directly to users' browser. They
          automatically receive your IP address when this occurs. These technologies are used to measure the effectiveness of
          their advertising campaigns and/or to personalize the advertising content that you see on websites that you visit.
        </p>

        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-6">CCPA Privacy Rights & GDPR Data Protection Rights</h2>
        <p>
          We want to make sure you are fully aware of all of your data protection rights. Every user is entitled to the right to access,
          rectification, erasure, restrict processing, object to processing, and data portability. If you make a request, we have one month
          to respond to you.
        </p>
      </div>
    </div>
  );
}
