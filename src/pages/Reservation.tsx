import { useEffect, useState } from 'react';
import {
  Flame,
  Palette,
  Flower2,
  Gift,
  MapPin,
  Phone,
  CalendarDays,
  Users,
  Sparkles,
} from 'lucide-react';

// ─── Atelier settings ────────────────────────────────────────────────────────
// WhatsApp number in international format, digits only.
const WHATSAPP_NUMBER = '212660226065';
const ATELIER_ADDRESS = 'Casablanca · Maârif';
const ATELIER_PHONE = '+212 660 226 065';

const atelierTypes = [
  {
    icon: Flame,
    title: 'Bougies parfumées',
    description: 'Coulez et parfumez votre propre bougie artisanale à emporter.',
  },
  {
    icon: Palette,
    title: 'Tableaux & Arts créatifs',
    description: 'Peignez votre toile sur mesure, guidé pas à pas par nos artisans.',
  },
  {
    icon: Flower2,
    title: 'Décoration florale',
    description: 'Composez un arrangement de fleurs séchées unique et élégant.',
  },
  {
    icon: Gift,
    title: 'Cadeaux faits main',
    description: 'Créez une pièce personnalisée à offrir pour toute occasion.',
  },
];

const Reservation = () => {
  useEffect(() => {
    document.title = 'Réserver un atelier | Zethnika';
    window.scrollTo(0, 0);
  }, []);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    type: '',
    date: '',
    people: '',
    message: '',
  });
  const [sent, setSent] = useState(false);

  const update = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const lines = [
      'Bonjour Zethnika, je souhaite réserver un atelier 🎨',
      '',
      `• Nom : ${form.name}`,
      `• Téléphone : ${form.phone}`,
      `• Atelier : ${form.type || 'À définir'}`,
      form.date ? `• Date souhaitée : ${form.date}` : '',
      form.people ? `• Participants : ${form.people}` : '',
      form.message ? `• Message : ${form.message}` : '',
    ].filter(Boolean);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank');
    setSent(true);
  };

  const inputClass =
    'w-full bg-transparent border-b border-black/20 text-[#2d2a26] placeholder-black/40 py-3 focus:outline-none focus:border-[#8b6d4b] transition-colors font-light text-lg';

  return (
    <div className="bg-[#faf7f2] text-[#2d2a26]">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative pt-[170px] pb-20 px-6 text-center overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 text-[#8b6d4b] uppercase tracking-[0.25em] text-xs mb-6">
            <Sparkles size={16} /> Atelier Créatif
          </span>
          <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl leading-[1.05] mb-6">
            Réservez votre atelier
          </h1>
          <p className="text-lg md:text-xl font-light leading-relaxed opacity-80 max-w-2xl mx-auto">
            Une expérience créative unique pour enfants et adultes, au cœur de Casablanca.
            Créez, apprenez et repartez avec votre propre œuvre faite main.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#reserver"
              className="px-10 py-4 bg-[#8b6d4b] text-white font-light tracking-widest text-sm btn-hover"
            >
              RÉSERVER MAINTENANT
            </a>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Bonjour Zethnika, je souhaite réserver un atelier 🎨'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-10 py-4 border border-[#8b6d4b] text-[#8b6d4b] font-light tracking-widest text-sm hover:bg-[#8b6d4b] hover:text-white transition-colors"
            >
              ÉCRIRE SUR WHATSAPP
            </a>
          </div>
        </div>
      </section>

      {/* ── Atelier types ──────────────────────────────────────────────── */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {atelierTypes.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-white p-8 text-center shadow-[0_2px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(139,109,75,0.12)] transition-shadow"
            >
              <div className="w-14 h-14 mx-auto mb-5 flex items-center justify-center rounded-full bg-[#f3ece2] text-[#8b6d4b]">
                <Icon size={24} strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-xl mb-3">{title}</h3>
              <p className="text-sm font-light leading-relaxed opacity-70">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Reservation form ───────────────────────────────────────────── */}
      <section id="reserver" className="px-6 pb-24 scroll-mt-32">
        <div className="max-w-5xl mx-auto bg-white shadow-[0_4px_40px_rgba(0,0,0,0.06)]">
          <div className="grid grid-cols-1 lg:grid-cols-5">
            {/* Info side */}
            <div className="lg:col-span-2 bg-[#8b6d4b] text-white p-10 lg:p-12 flex flex-col justify-between">
              <div>
                <h2 className="font-serif text-3xl md:text-4xl leading-tight mb-6">
                  Votre moment créatif commence ici
                </h2>
                <p className="font-light leading-relaxed opacity-90 mb-10">
                  Remplissez le formulaire : votre demande part directement sur notre WhatsApp
                  et nous confirmons votre créneau rapidement.
                </p>
              </div>
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <MapPin size={20} strokeWidth={1.5} />
                  <span className="font-light">{ATELIER_ADDRESS}</span>
                </div>
                <div className="flex items-center gap-4">
                  <Phone size={20} strokeWidth={1.5} />
                  <a href={`tel:${ATELIER_PHONE.replace(/\s/g, '')}`} className="font-light hover:underline">
                    {ATELIER_PHONE}
                  </a>
                </div>
              </div>
            </div>

            {/* Form side */}
            <div className="lg:col-span-3 p-10 lg:p-12">
              {sent ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="w-16 h-16 flex items-center justify-center rounded-full bg-[#f3ece2] text-[#8b6d4b] mb-6">
                    <Sparkles size={28} />
                  </div>
                  <h3 className="font-serif text-2xl mb-3">WhatsApp est ouvert !</h3>
                  <p className="font-light opacity-70 max-w-sm mb-8">
                    Il ne vous reste qu'à appuyer sur <strong>Envoyer</strong> dans WhatsApp pour
                    finaliser votre demande de réservation.
                  </p>
                  <button
                    onClick={() => setSent(false)}
                    className="text-[#8b6d4b] font-light tracking-wide underline underline-offset-4"
                  >
                    Faire une autre réservation
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-7">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                    <input
                      type="text"
                      required
                      placeholder="Votre nom *"
                      value={form.name}
                      onChange={update('name')}
                      className={inputClass}
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Téléphone *"
                      value={form.phone}
                      onChange={update('phone')}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider opacity-50 mb-2">
                      Type d'atelier
                    </label>
                    <select required value={form.type} onChange={update('type')} className={inputClass}>
                      <option value="" disabled>
                        Choisissez un atelier…
                      </option>
                      {atelierTypes.map((t) => (
                        <option key={t.title} value={t.title}>
                          {t.title}
                        </option>
                      ))}
                      <option value="Atelier enfants">Atelier enfants</option>
                      <option value="Événement privé / groupe">Événement privé / groupe</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
                    <div>
                      <label className="flex items-center gap-2 text-xs uppercase tracking-wider opacity-50 mb-2">
                        <CalendarDays size={14} /> Date souhaitée
                      </label>
                      <input type="date" value={form.date} onChange={update('date')} className={inputClass} />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-xs uppercase tracking-wider opacity-50 mb-2">
                        <Users size={14} /> Participants
                      </label>
                      <input
                        type="number"
                        min={1}
                        placeholder="Ex : 2"
                        value={form.people}
                        onChange={update('people')}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    placeholder="Un message ? (optionnel)"
                    value={form.message}
                    onChange={update('message')}
                    className={`${inputClass} resize-none`}
                  />

                  <button
                    type="submit"
                    className="w-full py-5 bg-[#8b6d4b] text-white font-light tracking-widest text-sm btn-hover"
                  >
                    ENVOYER MA RÉSERVATION SUR WHATSAPP
                  </button>
                  <p className="text-center text-xs font-light opacity-50">
                    En validant, votre demande s'ouvre dans WhatsApp, déjà pré-remplie.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Reservation;
