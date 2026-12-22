import { useState, type FormEvent } from 'react';
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { User } from 'firebase/auth';
import { formatReadableError, signInWithGoogle } from '../lib/firebase';
import { submitEnquiry } from '../lib/firestoreService';
import type { EnquiryType, Partner, SiteConfig } from '../types';

interface ContactPartnersPageProps {
  siteConfig: SiteConfig;
  partners: Partner[];
  user: User | null;
}

export function ContactPartnersPage({
  siteConfig,
  partners,
  user,
}: ContactPartnersPageProps) {
  const [type, setType] = useState<EnquiryType>('Partnership');
  const [fullName, setFullName] = useState(user?.displayName ?? '');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const whatsappDigits = siteConfig.officialWhatsapp.replace(/[^\d]/g, '');
  const hasRealWhatsapp = whatsappDigits.length >= 10 && whatsappDigits !== '254700000000';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    siteConfig.officeLocation || 'Migori Town, Migori County, Kenya',
  )}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessId(null);

    if (fullName.trim().length < 2 || subject.trim().length < 2 || message.trim().length < 10) {
      setError('Please complete your name, subject, and a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      let currentUser = user;
      if (!currentUser) {
        const cred = await signInWithGoogle();
        currentUser = cred.user;
      }
      const id = await submitEnquiry({
        type,
        fullName,
        organization,
        email: email || currentUser.email || '',
        phone,
        subject,
        message,
      });
      setSuccessId(id);
      setSubject('');
      setMessage('');
      setOrganization('');
      setPhone('');
    } catch (err) {
      setError(formatReadableError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20">
          <p className="text-xs font-bold tracking-widest text-gold-500 mb-3">
            Partners, Sponsors &amp; Contact
          </p>
          <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-white max-w-3xl leading-[1.12]">
            Collaborate with Migori County’s youth headquarters.
          </h1>
          <p className="mt-5 text-base text-slate-200 leading-relaxed max-w-2xl">
            Reach our leadership desk for partnership proposals, sponsorship packages, opportunity placements, or general inquiries.
          </p>
        </div>
      </section>

      {/* Strategic Partners & Sponsorship */}
      <section className="bg-white border-b border-paper-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-paper-200">
            <div>
              <h2 className="font-serif text-3xl font-medium text-ink-900">
                Partners &amp; Sponsors
              </h2>
              <p className="text-sm text-ink-500 mt-1">
                Confirmed partner organizations and open sponsorship tiers will be updated here upon onboarding.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            {partners.map((partner) => (
              <div key={partner.id} className="border-t border-civic-800 pt-5 space-y-2">
                <p className="text-xs text-civic-800 font-medium">{partner.tier}</p>
                <h3 className="font-serif text-xl font-medium text-ink-900">{partner.name}</h3>
                <p className="text-sm text-ink-500 leading-relaxed">{partner.description}</p>
                {partner.websiteUrl && (
                  <a
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-900 underline underline-offset-4 pt-1"
                  >
                    Visit website
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Details + Enquiry Form */}
      <section className="bg-paper-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Official Contacts & Location */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-2">
              <h2 className="font-serif text-3xl font-medium text-ink-900">
                Official Contact Desk
              </h2>
              <p className="text-sm text-ink-500 leading-relaxed">
                Contact channels are updated directly from the administration dashboard once confirmed by movement leadership.
              </p>
            </div>

            <div className="divide-y divide-paper-200 border-t border-b border-paper-200">
              <div className="py-4 flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-civic-800 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-ink-400">Official Email</p>
                  <p className="text-sm text-ink-900 font-medium">{siteConfig.officialEmail}</p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-civic-800 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-ink-400">Official Phone</p>
                  <p className="text-sm text-ink-900 font-medium">{siteConfig.officialPhone}</p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3.5">
                <MessageCircle className="w-4 h-4 text-civic-800 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-ink-400">WhatsApp Desk</p>
                  {hasRealWhatsapp ? (
                    <a
                      href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                        'Hello Falcon Pacific Migori County Youth Movement, I would like to connect.',
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-medium text-civic-800 underline underline-offset-4"
                    >
                      Start WhatsApp Conversation
                    </a>
                  ) : (
                    <p className="text-sm text-ink-700">
                      WhatsApp number pending confirmation in Admin Settings.
                    </p>
                  )}
                </div>
              </div>
              <div className="py-4 flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-civic-800 mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-ink-400">Physical Location</p>
                  <p className="text-sm text-ink-900 font-medium">{siteConfig.officeLocation}</p>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-civic-800 underline underline-offset-4"
                  >
                    Open Migori County in Google Maps
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Social Channels */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink-900">Social Media Channels</p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-500">
                {siteConfig.facebookUrl ? (
                  <a href={siteConfig.facebookUrl} target="_blank" rel="noreferrer" className="hover:text-civic-800 underline underline-offset-4">Facebook</a>
                ) : <span>Facebook (TBC)</span>}
                {siteConfig.instagramUrl ? (
                  <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-civic-800 underline underline-offset-4">Instagram</a>
                ) : <span>Instagram (TBC)</span>}
                {siteConfig.tiktokUrl ? (
                  <a href={siteConfig.tiktokUrl} target="_blank" rel="noreferrer" className="hover:text-civic-800 underline underline-offset-4">TikTok</a>
                ) : <span>TikTok (TBC)</span>}
                {siteConfig.xUrl ? (
                  <a href={siteConfig.xUrl} target="_blank" rel="noreferrer" className="hover:text-civic-800 underline underline-offset-4">X</a>
                ) : <span>X (TBC)</span>}
              </div>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7 bg-white border border-paper-200 p-7 sm:p-10">
            <h2 className="font-serif text-2xl font-medium text-ink-900 mb-2">
              Send an Enquiry or Partnership Proposal
            </h2>
            <p className="text-sm text-ink-500 mb-6">
              Submissions are stored securely in the movement database for review by authorized administrators.
            </p>

            {successId ? (
              <div className="bg-civic-50 border border-civic-100 p-6 space-y-3">
                <p className="font-serif text-xl text-civic-900">Enquiry received</p>
                <p className="text-sm text-ink-700 leading-relaxed">
                  Thank you for contacting Falcon Pacific Migori County Youth Movement. Your reference ID is{' '}
                  <span className="font-mono text-xs">{successId}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setSuccessId(null)}
                  className="text-sm font-medium text-civic-800 underline underline-offset-4 cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1.5">
                      Enquiry Type
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as EnquiryType)}
                      className="w-full px-3 py-2.5 text-sm bg-paper-50 border border-paper-200 text-ink-900 focus:outline-none focus:border-civic-800"
                    >
                      <option value="Partnership">Partnership</option>
                      <option value="Sponsorship">Sponsorship</option>
                      <option value="General Contact">General Contact</option>
                      <option value="Media">Media</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-paper-50 border border-paper-200 text-ink-900 focus:outline-none focus:border-civic-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1.5">
                      Organization / Group
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-paper-50 border border-paper-200 text-ink-900 focus:outline-none focus:border-civic-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+254 7..."
                      className="w-full px-3 py-2.5 text-sm bg-paper-50 border border-paper-200 text-ink-900 focus:outline-none focus:border-civic-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={140}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-paper-50 border border-paper-200 text-ink-900 focus:outline-none focus:border-civic-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-700 mb-1.5">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-paper-50 border border-paper-200 text-ink-900 focus:outline-none focus:border-civic-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-700 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share details of your enquiry, proposed partnership, or sponsorship interest."
                    className="w-full px-3 py-2.5 text-sm bg-paper-50 border border-paper-200 text-ink-900 focus:outline-none focus:border-civic-800"
                  />
                </div>

                {error && (
                  <p className="text-sm text-ochre-700 bg-ochre-100/60 px-4 py-2.5">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="text-xs text-ink-400">
                    {user
                      ? `Verified as ${user.email}`
                      : 'You will verify quickly with Google when submitting.'}
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting
                      ? 'Submitting…'
                      : user
                        ? 'Send Enquiry'
                        : 'Verify with Google & Send'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
