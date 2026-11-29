'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Phone, MapPin, Loader2, ArrowRight } from 'lucide-react';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { consultationSchema, ConsultationFormData } from '@/lib/validations/consultation';
import { useToast } from '@/components/ui/Toast';
import { ContactContent } from '@/lib/content-types';

interface ContactProps {
  content?: ContactContent;
}

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const PROJECT_TYPE_OPTIONS = [
  { value: '', label: 'Select project type (optional)' },
  { value: 'Residential Interior', label: 'Residential Interior' },
  { value: 'Commercial Interior', label: 'Commercial Interior' },
  { value: 'Architecture', label: 'Architecture' },
  { value: 'Renovation', label: 'Renovation' },
  { value: 'Turnkey Project', label: 'Turnkey Project' },
  { value: 'Other', label: 'Other' },
];

const BUDGET_OPTIONS = [
  { value: '', label: 'Select budget range (optional)' },
  { value: 'Under ₹5L', label: 'Under ₹5L' },
  { value: '₹5L–₹15L', label: '₹5L–₹15L' },
  { value: '₹15L–₹30L', label: '₹15L–₹30L' },
  { value: '₹30L–₹50L', label: '₹30L–₹50L' },
  { value: '₹50L+', label: '₹50L+' },
];

export function Contact({ content }: ContactProps = {}) {
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      projectType: '',
      budget: '',
      message: '',
    },
  });

  const onSubmit = async (data: ConsultationFormData) => {
    setServerError('');
    toast('Submitting your inquiry...', 'loading');
    try {
      const res = await fetch('/api/consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (res.ok && (result.success || result.mocked)) {
        // Trigger confirmation email immediately upon successful booking submission
        try {
          const emailRes = await fetch('/api/send-booking-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: data.name,
              email: data.email,
              phone: data.phone,
              projectType: data.projectType || 'Architectural & Interior Consultation',
              budget: data.budget || 'To be discussed',
              message: data.message,
              bookedAt: new Date().toISOString(),
            }),
          });
          if (!emailRes.ok) {
            const errBody = await emailRes.json().catch(() => null);
            console.error('Booking confirmation email error:', errBody?.error || emailRes.statusText);
          }
        } catch (err) {
          console.error('Failed to trigger booking confirmation email:', err);
        }

        toast('Inquiry submitted successfully. Confirmation sent to your email!', 'success');
        setSubmitted(true);
        reset();
      } else {
        const errMsg = result.message || result.error || 'Submission failed. Please try again.';
        setServerError(errMsg);
        toast(errMsg, 'error');
      }
    } catch {
      const errMsg = 'Unable to connect to server.';
      setServerError(errMsg);
      toast(errMsg, 'error');
    }
  };

  const phoneValue = content?.phone || '+91 7976267147';
  const emailValue = content?.email || 'contact@avaat.design';
  const addressValue = content?.address || 'AVAAT - Designs, Jodhpur, Rajasthan';
  const mapsUrl = content?.googleMapsUrl || 'https://www.google.com/maps/place/AVAAT+-+Designs/@26.2434387,72.9837706,17z';
  const whatsappValue = content?.whatsapp || '+91 7976267147';

  const contactDetails = [
    {
      label: 'Email',
      value: emailValue,
      href: `mailto:${emailValue}`,
      icon: Mail,
      ariaLabel: 'Email AVAAT Designs',
    },
    {
      label: 'Phone',
      value: phoneValue,
      href: `tel:${phoneValue.replace(/\s+/g, '')}`,
      icon: Phone,
      ariaLabel: 'Call AVAAT Designs',
    },
    {
      label: 'WhatsApp',
      value: whatsappValue,
      href: whatsappValue.startsWith('http') ? whatsappValue : `https://wa.me/${whatsappValue.replace(/[^0-9]/g, '')}`,
      icon: WhatsAppIcon,
      ariaLabel: 'Chat with AVAAT Designs on WhatsApp',
    },
    {
      label: 'Studio Location',
      value: addressValue,
      href: mapsUrl,
      icon: MapPin,
      ariaLabel: 'Open AVAAT Designs on Google Maps',
    },
  ];

  return (
    <section id="contact" className="relative py-28 bg-transparent overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-center max-w-7xl mx-auto">
          {/* Left Side: Contact Information */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-6 space-y-10"
          >
            <div className="space-y-4">
              <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-terracotta font-semibold block">
                {content?.eyebrow || 'Start a Conversation'}
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-charcoal leading-[1.1] font-normal tracking-tight">
                {content?.heading || "Let's Create Something Exceptional"}
              </h2>
              <div className="w-16 h-px bg-terracotta" />
              <p className="font-jost text-base text-warmMuted leading-relaxed max-w-xl font-normal">
                {content?.description || "Whether you're planning a luxury residence, commercial space, renovation, or architectural project, our team is ready to discuss your vision."}
              </p>
            </div>

            {/* Clickable Info Items */}
            <div className="space-y-4 pt-2">
              {contactDetails.map((detail) => {
                const Icon = detail.icon;
                return (
                  <div key={detail.label} className="group">
                    <a
                      href={detail.href}
                      target={detail.label === 'Studio Location' || detail.label === 'WhatsApp' ? '_blank' : undefined}
                      rel={detail.label === 'Studio Location' || detail.label === 'WhatsApp' ? 'noopener noreferrer' : undefined}
                      aria-label={detail.ariaLabel}
                      className="flex items-center gap-5 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/85 dark:bg-neutral-900 hover:bg-white dark:hover:bg-neutral-800/90 hover:border-charcoal/30 dark:hover:border-gold/40 hover:shadow-md transition-all duration-300"
                    >
                      <div className="w-11 h-11 rounded-xl bg-neutral-200/80 dark:bg-white/10 flex items-center justify-center text-neutral-900 dark:text-white group-hover:bg-charcoal dark:group-hover:bg-gold group-hover:text-white dark:group-hover:text-[#161514] transition-colors duration-300">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <span className="block font-mono text-[9px] tracking-widest text-neutral-600 dark:text-neutral-400 uppercase mb-0.5">
                          {detail.label}
                        </span>
                        <span className="block font-jost text-sm text-neutral-900 dark:text-white font-medium group-hover:text-terracotta dark:group-hover:text-gold transition-colors duration-300">
                          {detail.value}
                        </span>
                      </div>
                      <div className="text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-gold transition-colors duration-300 font-mono text-sm pr-2">
                        →
                      </div>
                    </a>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Side: Consultation & Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-6 flex justify-center"
          >
            <div className="w-full max-w-lg p-8 sm:p-10 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-900/95 shadow-xl backdrop-blur-md">
              <div className="mb-8">
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-terracotta font-semibold block mb-1">
                  Inquiry Form
                </span>
                <h3 className="font-serif text-3xl font-normal text-charcoal mb-2 tracking-tight">
                  {content?.formHeading || 'Book a Consultation'}
                </h3>
                <p className="font-jost text-xs text-warmMuted font-normal leading-relaxed">
                  Share your vision to schedule a design conversation with our curation leads.
                </p>
              </div>

              {submitted ? (
                <div className="p-6 rounded-xl bg-stoneBase/60 border border-softBorder text-center space-y-3">
                  <p className="font-serif text-2xl text-charcoal">Thank You</p>
                  <p className="font-jost text-sm text-warmMuted">
                    Your inquiry has been received. Our studio will reach out to you within 24 hours.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="font-mono text-xs uppercase tracking-wider text-terracotta hover:underline pt-2 block mx-auto"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                  <Input
                    id="contact-name"
                    label="Full Name *"
                    placeholder="e.g. Jane Smith"
                    error={errors.name?.message}
                    {...register('name')}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Input
                      id="contact-phone"
                      label="Phone Number *"
                      type="tel"
                      placeholder="e.g. +91 98765 43210"
                      error={errors.phone?.message}
                      {...register('phone')}
                    />

                    <Input
                      id="contact-email"
                      label="Email Address *"
                      type="email"
                      placeholder="e.g. jane@example.com"
                      error={errors.email?.message}
                      {...register('email')}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Select
                      id="contact-project-type"
                      label="Project Type"
                      options={PROJECT_TYPE_OPTIONS}
                      error={errors.projectType?.message}
                      {...register('projectType')}
                    />

                    <Select
                      id="contact-budget"
                      label="Budget Range"
                      options={BUDGET_OPTIONS}
                      error={errors.budget?.message}
                      {...register('budget')}
                    />
                  </div>

                  <Textarea
                    id="contact-message"
                    label="Inquiry / Project Details *"
                    placeholder="Briefly describe your space, requirements, and design preferences..."
                    rows={4}
                    error={errors.message?.message}
                    {...register('message')}
                  />

                  {serverError && (
                    <p className="font-jost text-xs text-red-500 font-medium">{serverError}</p>
                  )}

                  <button
                    id="contact-submit"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 bg-charcoal dark:bg-gold hover:bg-terracotta dark:hover:bg-gold-light text-white dark:text-[#161514] font-mono text-xs tracking-[0.2em] uppercase font-semibold py-4 rounded-full transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Inquiry...</span>
                      </>
                    ) : (
                      <>
                        <span>{content?.formBtnText || 'Submit Inquiry'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}