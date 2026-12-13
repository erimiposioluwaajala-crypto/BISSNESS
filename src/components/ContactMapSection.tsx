import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send, User } from 'lucide-react';
import { SiteContentRecord } from '../types';
import { buildWhatsAppLink, validateEnquiryInput } from '../utils/validation';
import { submitEnquiry } from '../services/firestoreService';

interface ContactMapSectionProps {
  siteContent: SiteContentRecord;
  onRecordSubmitted: (trackingCode: string) => void;
}

// Lagos–Ibadan Expressway Building Materials Corridor, Nigeria
const DEPOT_COORDS = { lat: 6.6745, lng: 3.3958 };

const DepotMarkerWithInfo: React.FC<{ siteContent: SiteContentRecord }> = ({ siteContent }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={DEPOT_COORDS}
        onClick={() => setInfoOpen((prev) => !prev)}
        title={siteContent.businessName}
      >
        <Pin background="#EA580C" borderColor="#111214" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => setInfoOpen(false)}>
          <div className="p-1 text-zinc-900 space-y-1">
            <p className="font-bold text-xs">{siteContent.businessName}</p>
            <p className="text-[11px] text-zinc-600">{siteContent.address}</p>
            <p className="text-[11px] font-medium text-orange-600">Owner: {siteContent.ownerName}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const ContactMapSection: React.FC<ContactMapSectionProps> = ({
  siteContent,
  onRecordSubmitted,
}) => {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cLocation, setCLocation] = useState('');
  const [cMessage, setCMessage] = useState('');
  const [cSubmitting, setCSubmitting] = useState(false);
  const [cError, setCError] = useState<string | null>(null);
  const [cSuccess, setCSuccess] = useState<string | null>(null);

  const whatsappUrl = buildWhatsAppLink(
    siteContent.whatsappNumber,
    `Hello ${siteContent.businessName}, I would like to enquire about building materials.`
  );

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCError(null);
    setCSuccess(null);

    const err = validateEnquiryInput({
      fullName: cName,
      phone: cPhone,
      email: cEmail,
      location: cLocation || 'Nigeria',
      productRequired: 'General Contact Enquiry',
      quantityRequired: 'See message',
      deliveryAddress: cLocation || siteContent.address,
      message: cMessage,
    });

    if (err) {
      setCError(err);
      return;
    }

    setCSubmitting(true);
    try {
      const res = await submitEnquiry({
        fullName: cName,
        phone: cPhone,
        email: cEmail,
        location: cLocation || 'Nigeria',
        productRequired: 'General Contact Enquiry',
        quantityRequired: 'See message',
        deliveryAddress: cLocation || 'Client inquiry',
        message: cMessage,
      });
      setCSuccess(res.trackingCode);
      onRecordSubmitted(res.trackingCode);
      setCName('');
      setCPhone('');
      setCEmail('');
      setCLocation('');
      setCMessage('');
    } catch {
      setCError('Unable to send contact enquiry right now. Please reach us via WhatsApp or phone.');
    } finally {
      setCSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider">
            Visit Our Supply Depot or Reach Us Directly
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
            Contact {siteContent.businessName}
          </h2>
          <p className="text-sm sm:text-base text-zinc-600">
            Speak directly with our wholesale and retail sales desk, visit our supply depot, or send a direct enquiry
            below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Business Details + Interactive Google Map */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="bg-zinc-950 text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-orange-500 font-semibold">
                  <User className="w-4 h-4" />
                  <span>Owner / Proprietor</span>
                </div>
                <p className="font-display font-bold text-sm text-white">{siteContent.ownerName}</p>
                <p className="text-xs text-zinc-400">{siteContent.businessName}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-orange-500 font-semibold">
                  <Phone className="w-4 h-4" />
                  <span>Phone &amp; WhatsApp Desk</span>
                </div>
                <p className="font-mono text-sm text-white tabular-nums">{siteContent.phone}</p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-orange-500 font-semibold">
                  <Mail className="w-4 h-4" />
                  <span>Email Address</span>
                </div>
                <p className="text-sm text-white break-all">{siteContent.email}</p>
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 pt-1">
                  <Clock className="w-3.5 h-3.5 text-orange-500" />
                  <span>{siteContent.officeHours}</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-orange-500 font-semibold">
                  <MapPin className="w-4 h-4" />
                  <span>Depot Location (Nigeria)</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">{siteContent.address}</p>
              </div>
            </div>

            {/* Google Map Container (explicit height to prevent CF2 collapse) */}
            <div className="rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100 h-[340px] w-full relative">
              {mapsApiKey ? (
                <APIProvider apiKey={mapsApiKey} libraries={['marker']} language="en" region="NG">
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={DEPOT_COORDS}
                    defaultZoom={12}
                    gestureHandling="greedy"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <DepotMarkerWithInfo siteContent={siteContent} />
                  </GoogleMap>
                </APIProvider>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-zinc-100">
                  <MapPin className="w-8 h-8 text-orange-600" />
                  <p className="font-display font-bold text-zinc-900">{siteContent.businessName} — Nigeria Depot</p>
                  <p className="text-xs text-zinc-600 max-w-md">{siteContent.address}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Contact Enquiry Form */}
          <form
            onSubmit={handleContactSubmit}
            className="lg:col-span-5 bg-zinc-50 border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-4"
            noValidate
          >
            <div className="space-y-4">
              <div className="border-b border-zinc-200 pb-3">
                <h3 className="font-display text-xl font-bold text-zinc-950">Send a Direct Message</h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Questions on wholesale pricing, haulage, or stock availability? Write to us directly.
                </p>
              </div>

              {cError && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm">
                  {cError}
                </div>
              )}

              {cSuccess && (
                <div
                  role="status"
                  className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-xs sm:text-sm space-y-1"
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Message received! Reference: <span className="font-mono">{cSuccess}</span></span>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                    placeholder="+234 ..."
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={cEmail}
                    onChange={(e) => setCEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-location" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Your Location *
                </label>
                <input
                  id="contact-location"
                  type="text"
                  required
                  value={cLocation}
                  onChange={(e) => setCLocation(e.target.value)}
                  placeholder="City / State in Nigeria"
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={cMessage}
                  onChange={(e) => setCMessage(e.target.value)}
                  placeholder="Tell us what materials or delivery schedule you need..."
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-zinc-950 hover:bg-orange-600 text-white font-display font-bold text-sm rounded-xl transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{cSubmitting ? 'Sending...' : 'Send Contact Enquiry'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
