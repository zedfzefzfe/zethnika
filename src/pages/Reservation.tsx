import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  Clock,
  Coffee,
  Flower2,
  Gift,
  Heart,
  ImageIcon,
  MapPin,
  Music,
  Phone,
  Play,
  Sparkles,
  Users,
  Wind,
} from 'lucide-react';

/* ════════════════════════════════════════════════════════════════════════════
   L'ATELIER BOUQUET BY ZETHNIKA · landing page (/reservation, /atelier-bouquet)

   Tout ce qui change d'un atelier à l'autre est dans ATELIER ci-dessous.
   Photos & vidéos : déposez les fichiers dans /public/images ou /public/videos
   puis collez le chemin dans MEDIA. Un champ vide affiche un emplacement
   « photo / vidéo à venir » aux couleurs de la marque.
   ════════════════════════════════════════════════════════════════════════════ */

// Charte Zethnika (mêmes valeurs que src/index.css → --shibumi-*)
const C = {
  brown: '#8b6d4b', // couleur principale
  warm: '#b9a79e', // accent chaud
  dark: '#423d3f', // accent sombre
  ink: '#333333',
  gray: '#696969',
  light: '#f7f7f7',
  white: '#ffffff',
};

const ATELIER = {
  whatsapp: '212660226065', // format international, chiffres seulement
  whatsappDisplay: '+212 660 226 065',
  city: 'Casablanca',
  place: 'Maârif · Casablanca',
  // Laisser vide tant que la date n'est pas fixée : la page affiche alors les créneaux habituels.
  nextDate: '', // ex. « Samedi 10 janvier · 15h – 18h »
  seats: 10,
  deposit: 150,
  // CRM Zethnika (Supabase « zethnika-crm », séparé de Create Workshop). Vider url/anonKey = désactivé,
  // les demandes passent alors uniquement par WhatsApp.
  crm: {
    url: 'https://pbzuncwcfawoouwueyse.supabase.co',
    anonKey: 'sb_publishable_B0E-k9f6erqDbEXn5lskhA_5BTIbxc8', // clé publique (jamais la clé service_role)
    atelier: 'Bouquet Casa',
  },
};

type Moment = { src: string; caption: string; shape: 'portrait' | 'landscape' };

const MEDIA = {
  heroImage: '', // photo plein écran, paysage, 2400×1400 min.
  heroVideo: '', // optionnel : vidéo muette en boucle derrière le titre (.mp4)
  presentationVideo: '', // vidéo de présentation 16:9 (.mp4)
  presentationPoster: '', // image d'aperçu de la vidéo
  experienceImage: '', // photo verticale : les invitées en pleine création
  includedImage: '', // photo : la table dressée (fleurs, thé, flacons)
  gallery: ['', '', '', '', '', ''], // 6 photos de bouquets / ambiance
  // Section « Moments » : carrousel qui défile tout seul (2 rangées en sens inverse).
  // shape : 'portrait' (4:5) ou 'landscape' (4:3). Laissez src vide pour l'emplacement.
  moments: [
    { src: '', caption: 'Elles repartent avec leur bouquet', shape: 'landscape' },
    { src: '', caption: 'La station de parfums', shape: 'portrait' },
    { src: '', caption: 'La table dressée', shape: 'landscape' },
    { src: '', caption: 'Les mains dans la cire', shape: 'portrait' },
    { src: '', caption: 'Photo de groupe', shape: 'landscape' },
    { src: '', caption: 'Un bouquet terminé', shape: 'portrait' },
    { src: '', caption: 'Thé et fous rires', shape: 'landscape' },
    { src: '', caption: "L'atelier avant l'arrivée", shape: 'portrait' },
    { src: '', caption: 'Composer son bouquet', shape: 'landscape' },
    { src: '', caption: 'Fières de leur création', shape: 'portrait' },
    { src: '', caption: 'Le coin photo', shape: 'landscape' },
    { src: '', caption: 'Les bouquets prêts à partir', shape: 'portrait' },
  ] as Moment[],
  testimonials: [
    { video: '', poster: '', name: '' },
    { video: '', poster: '', name: '' },
    { video: '', poster: '', name: '' },
  ],
  welcomeVideo: '', // petit mot de bienvenue affiché après le formulaire
  welcomePoster: '',
  bookingImage: '', // photo à côté du formulaire
};

const FORMULES = [
  {
    id: 'solo',
    name: 'Solo',
    price: '400',
    unit: 'DH',
    text: 'Une place, votre bouquet parfumé à emporter, thé et photos.',
    badge: '',
  },
  {
    id: 'duo',
    name: 'Duo',
    price: '750',
    unit: 'DH',
    text: 'Deux places, pour venir avec votre amie, votre sœur ou votre maman.',
    badge: 'Le plus choisi',
  },
  {
    id: 'groupe',
    name: 'Groupe privé',
    price: '4 500',
    unit: 'DH',
    text: '8 à 12 personnes, date au choix : anniversaire, EVJF, équipe.',
    badge: '',
  },
];

const CRENEAUX = [
  'Samedi après-midi',
  "Mercredi soir · girls' night",
  'Vendredi soir',
  'Je suis flexible',
];

const DEROULE = [
  { icon: Coffee, time: '0 h 00', title: 'Accueil thé & musique', text: 'On s\'installe, on se rencontre, la playlist est lancée.' },
  { icon: Flower2, time: '0 h 20', title: 'Démo de l\'animatrice', text: 'Choisir ses fleurs, les couleurs, les gestes pour un bouquet qui tient.' },
  { icon: Heart, time: '0 h 45', title: 'Vous composez', text: 'Votre bouquet, votre style, avec des conseils à chaque étape.' },
  { icon: Wind, time: '2 h 00', title: 'Station de parfums', text: 'Vous parfumez votre création avec les senteurs Zethnika.' },
  { icon: Camera, time: '2 h 30', title: 'Emballage & coin photo', text: 'Votre bouquet est emballé, place aux photos souvenirs.' },
];

const INCLUS = [
  'Fleurs fraîches & feuillages de saison',
  'Station de parfums Zethnika',
  'Thé, douceurs et musique',
  'Emballage cadeau de votre bouquet',
  'Coin photo décoré + photos envoyées après l\'atelier',
  'Une animatrice pour vous guider du début à la fin',
];

const POUR_QUI = [
  { icon: Users, title: 'Entre amies', text: 'La sortie qui change des cafés.' },
  { icon: Heart, title: 'Sœurs & mamans', text: 'Un moment rien qu\'à vous.' },
  { icon: Gift, title: 'Anniversaires & EVJF', text: 'Un souvenir à emporter pour chacune.' },
  { icon: Sparkles, title: 'Équipes', text: 'Un team-building doux et créatif.' },
];

const FAQS = [
  {
    q: 'Faut-il savoir faire des bouquets ?',
    a: 'Pas du tout. L\'atelier est pensé pour les débutantes : l\'animatrice vous montre chaque geste et vous accompagne jusqu\'au bouquet fini.',
  },
  {
    q: 'Combien de temps dure l\'atelier ?',
    a: 'Environ 3 heures, thé et photos compris. Vous repartez avec votre bouquet parfumé et emballé.',
  },
  {
    q: 'Comment ma place est-elle confirmée ?',
    a: `Après le formulaire, nous vous recontactons sur WhatsApp. Votre place est confirmée par un acompte de ${ATELIER.deposit} DH (virement ou CashPlus) ; le reste se règle le jour de l'atelier.`,
  },
  {
    q: 'Et si je ne peux plus venir ?',
    a: 'Prévenez-nous au moins 48 h avant : votre acompte est reporté sur un autre atelier. En cas d\'absence sans prévenir, l\'acompte est conservé.',
  },
  {
    q: 'Peut-on privatiser l\'atelier ?',
    a: 'Oui, dès 8 personnes : anniversaire, EVJF, baby shower ou équipe. Choisissez « Groupe privé » dans le formulaire et nous fixons la date ensemble.',
  },
  {
    q: 'Peut-on offrir l\'atelier ?',
    a: 'Oui, la carte cadeau Zethnika (400 DH) est disponible sur demande sur WhatsApp, idéale pour un anniversaire.',
  },
];

/* ─── Helpers ──────────────────────────────────────────────────────────────── */

const waLink = (text: string) => `https://wa.me/${ATELIER.whatsapp}?text=${encodeURIComponent(text)}`;
const WA_DEFAULT = "Bonjour Zethnika, je souhaite réserver ma place à l'Atelier Bouquet 💐";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function newLeadId() {
  try {
    return crypto.randomUUID();
  } catch {
    return null;
  }
}

function metaClickIds() {
  const cookie = (n: string) => {
    const m = document.cookie.match('(?:^|; )' + n + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : '';
  };
  let fbclid = '';
  try {
    fbclid = new URLSearchParams(window.location.search).get('fbclid') || '';
  } catch {
    /* ignore */
  }
  let fbc = cookie('_fbc');
  if (!fbc && fbclid) fbc = 'fb.1.' + Date.now() + '.' + fbclid;
  return { fb_fbc: fbc || null, fb_fbp: cookie('_fbp') || null, fb_fbclid: fbclid || null };
}

const crmOn = () => Boolean(ATELIER.crm.url && ATELIER.crm.anonKey);
const crmHeaders = () => ({
  apikey: ATELIER.crm.anonKey,
  Authorization: `Bearer ${ATELIER.crm.anonKey}`,
  'Content-Type': 'application/json',
});

// Saves a lead (same columns as Create Workshop). Never throws: resolves to true/false.
async function saveLead(row: Record<string, unknown>): Promise<boolean> {
  if (!crmOn()) return false;
  const send = (body: Record<string, unknown>) =>
    fetch(`${ATELIER.crm.url}/rest/v1/leads`, {
      method: 'POST',
      headers: { ...crmHeaders(), Prefer: 'return=minimal' },
      body: JSON.stringify(body),
    });
  try {
    const full = { ...row, ...metaClickIds() };
    let res = await send(full);
    if (!res.ok) res = await send(row); // optional Meta columns missing: retry without them
    return res.ok;
  } catch {
    return false;
  }
}

async function updateLeadNotes(id: string, notes: string): Promise<boolean> {
  if (!crmOn()) return false;
  try {
    const res = await fetch(`${ATELIER.crm.url}/rest/v1/rpc/set_form_answers`, {
      method: 'POST',
      headers: crmHeaders(),
      body: JSON.stringify({ p_id: id, p_notes: notes }),
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    return data !== false;
  } catch {
    return false;
  }
}

/* ─── Media placeholder ────────────────────────────────────────────────────── */

type MediaProps = {
  kind: 'image' | 'video';
  src?: string;
  poster?: string;
  label: string;
  hint?: string;
  className?: string;
  tone?: 'light' | 'dark';
  autoPlay?: boolean;
  corner?: boolean; // label in the bottom corner (full-bleed backgrounds under text)
};

const Media = ({ kind, src, poster, label, hint, className = '', tone = 'light', autoPlay, corner }: MediaProps) => {
  if (src) {
    return kind === 'video' ? (
      <video
        className={`w-full h-full object-cover ${className}`}
        src={src}
        poster={poster || undefined}
        playsInline
        controls={!autoPlay}
        muted={autoPlay}
        autoPlay={autoPlay}
        loop={autoPlay}
        preload="metadata"
      />
    ) : (
      <img className={`w-full h-full object-cover ${className}`} src={src} alt={label} loading="lazy" decoding="async" />
    );
  }
  const dark = tone === 'dark';
  return (
    <div
      className={`relative w-full h-full flex flex-col overflow-hidden ${corner ? 'items-end justify-end text-right p-8 pb-6' : 'items-center justify-center text-center'} ${className}`}
      style={{
        background: dark
          ? `linear-gradient(135deg, ${C.dark} 0%, #2f2b2c 100%)`
          : `linear-gradient(135deg, ${C.light} 0%, #efe9e4 100%)`,
      }}
      role="img"
      aria-label={label}
    >
      <div
        className="absolute inset-3 pointer-events-none"
        style={{ border: `1px dashed ${dark ? 'rgba(185,167,158,0.45)' : 'rgba(139,109,75,0.35)'}` }}
      />
      {kind === 'video' ? (
        <span
          className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mb-4"
          style={{ background: C.brown, color: C.white, boxShadow: '0 10px 30px rgba(139,109,75,0.35)' }}
        >
          <Play size={28} fill="currentColor" className="ml-1" />
        </span>
      ) : (
        <ImageIcon size={30} strokeWidth={1.2} style={{ color: dark ? C.warm : C.brown }} className="mb-3" />
      )}
      <span
        className="uppercase tracking-[0.25em] text-[11px] px-4"
        style={{ color: dark ? C.warm : C.brown }}
      >
        {kind === 'video' ? 'Vidéo' : 'Photo'} · {label}
      </span>
      {hint && (
        <span className="mt-2 text-xs font-light px-6" style={{ color: dark ? 'rgba(255,255,255,0.55)' : C.gray }}>
          {hint}
        </span>
      )}
    </div>
  );
};

/* ─── Moments : carrousel continu ─────────────────────────────────────────── */

const MomentCard = ({ m, h }: { m: Moment; h: string }) => (
  <figure
    className={`relative shrink-0 overflow-hidden ${h} ${m.shape === 'portrait' ? 'aspect-[4/5]' : 'aspect-[4/3]'}`}
    style={{ boxShadow: '0 20px 50px rgba(0,0,0,0.35)' }}
  >
    <Media kind="image" src={m.src} label={m.caption} tone="dark" />
    {m.src && (
      <>
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, rgba(30,27,28,0) 0%, rgba(30,27,28,0.75) 100%)' }}
        />
        <figcaption className="absolute left-5 right-5 bottom-4 font-serif italic text-white text-lg leading-snug">
          {m.caption}
        </figcaption>
      </>
    )}
  </figure>
);

const MarqueeRow = ({ items, h, reverse, duration }: { items: Moment[]; h: string; reverse?: boolean; duration: number }) => (
  <div
    className="marquee overflow-hidden motion-reduce:overflow-x-auto"
    style={{
      maskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)',
      WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)',
    }}
  >
    <div
      className={`marquee-track flex w-max ${reverse ? 'marquee-reverse' : ''}`}
      style={{ '--marquee-duration': `${duration}s` } as CSSProperties}
    >
      {[0, 1].map((copy) => (
        <div key={copy} className="flex gap-5 pr-5" aria-hidden={copy === 1 || undefined}>
          {items.map((m, i) => (
            <MomentCard key={`${copy}-${i}`} m={m} h={h} />
          ))}
        </div>
      ))}
    </div>
  </div>
);

/* ─── Small building blocks ────────────────────────────────────────────────── */

const Eyebrow = ({ children, light }: { children: ReactNode; light?: boolean }) => (
  <span
    className="inline-flex items-center gap-3 uppercase tracking-[0.3em] text-[11px] md:text-xs"
    style={{ color: light ? C.warm : C.brown }}
  >
    <span className="w-8 h-px" style={{ background: light ? C.warm : C.brown }} />
    {children}
  </span>
);

const BookButton = ({ children = 'Réserver ma place', className = '' }: { children?: ReactNode; className?: string }) => (
  <a
    href="#reserver"
    className={`group inline-flex items-center justify-center gap-3 px-10 py-4 text-white text-sm tracking-[0.2em] uppercase font-normal btn-hover ${className}`}
    style={{ background: C.brown }}
  >
    {children}
    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
  </a>
);

const WaIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
  </svg>
);

/* ─── Booking form (multi-step, modelled on Create Workshop) ───────────────── */

const Choice = ({ on, label, sub, onClick }: { on: boolean; label: string; sub?: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 border transition-all"
    style={{
      borderColor: on ? C.brown : 'rgba(66,61,63,0.18)',
      background: on ? 'rgba(139,109,75,0.07)' : C.white,
      color: C.ink,
    }}
  >
    <span>
      <span className="block text-[15px]">{label}</span>
      {sub && <span className="block text-xs font-light mt-1" style={{ color: C.gray }}>{sub}</span>}
    </span>
    <span
      className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0"
      style={{ borderColor: on ? C.brown : 'rgba(66,61,63,0.3)', background: on ? C.brown : 'transparent' }}
    >
      {on && <Check size={12} color="#fff" />}
    </span>
  </button>
);

const BackLink = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} className="mt-5 text-sm font-light underline underline-offset-4" style={{ color: C.gray }}>
    ← Retour
  </button>
);

const Legend = ({ children }: { children: ReactNode }) => (
  <p className="font-serif text-xl md:text-2xl leading-snug mb-6" style={{ color: C.dark }}>
    {children}
  </p>
);

type Answers = {
  name: string;
  phone: string;
  city: string;
  formule: string;
  creneau: string;
  contact: string;
  acompte: string;
  occasion: string;
};

const LAST = 5;

const BookingForm = () => {
  const [step, setStep] = useState(1);
  const [v, setV] = useState<Answers>({
    name: '',
    phone: '',
    city: '',
    formule: '',
    creneau: '',
    contact: '',
    acompte: '',
    occasion: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Answers, string>>>({});
  const [done, setDone] = useState(false);
  const leadId = useRef<string | null>(null);
  const saved = useRef<Promise<boolean> | null>(null);
  const savedPhone = useRef('');
  const formRef = useRef<HTMLDivElement>(null);

  const formuleLabel = (id: string) => {
    const f = FORMULES.find((x) => x.id === id);
    return f ? `${f.name} (${f.price} DH)` : '';
  };

  const buildNotes = (a: Answers, finished: boolean, atStep: number) => {
    const parts: string[] = [];
    if (a.formule) parts.push('💐 ' + formuleLabel(a.formule));
    if (a.creneau) parts.push('📅 ' + a.creneau);
    if (a.contact) parts.push('📞 ' + a.contact);
    if (a.acompte) parts.push(`Acompte ${ATELIER.deposit} DH : ` + (a.acompte === 'oui' ? 'Oui, je réserve' : "Veut plus d'infos"));
    const fix =
      savedPhone.current && a.phone.replace(/\D/g, '') !== savedPhone.current.replace(/\D/g, '')
        ? '\n📱 Numéro corrigé : ' + a.phone
        : '';
    if (!finished) return `⏸ Formulaire incomplet (étape ${atStep}/${LAST})` + (parts.length ? ' · ' + parts.join(' · ') : '') + fix;
    const hot = a.acompte === 'oui';
    return (hot ? '🔥 ' : '') + parts.join(' · ') + fix + (a.occasion ? '\n✍️ ' + a.occasion : '');
  };

  const syncNotes = (a: Answers, finished: boolean, atStep: number) => {
    const id = leadId.current;
    if (!id || !saved.current) return Promise.resolve(false);
    return saved.current.then((ok) => (ok ? updateLeadNotes(id, buildNotes(a, finished, atStep)) : false));
  };

  const go = (n: number) => {
    setStep(n);
    const el = formRef.current;
    if (el) {
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  };

  const next1 = () => {
    const e: typeof errors = {};
    if (v.name.trim().length < 2) e.name = 'Merci d\'indiquer votre nom.';
    if (v.phone.replace(/\D/g, '').length < 9) e.phone = 'Merci d\'indiquer un numéro valide.';
    if (v.city.trim().length < 2) e.city = 'Merci d\'indiquer votre ville.';
    setErrors(e);
    if (Object.keys(e).length) return;
    if (!leadId.current) {
      leadId.current = newLeadId();
      savedPhone.current = v.phone;
      saved.current = saveLead({
        ...(leadId.current ? { id: leadId.current } : {}),
        nom: v.name.trim(),
        telephone: v.phone.trim(),
        ville: v.city.trim(),
        source: 'landing',
        atelier: ATELIER.crm.atelier,
        notes: buildNotes(v, false, 2),
      });
    } else if (v.phone !== savedPhone.current) {
      syncNotes(v, false, 2);
    }
    go(2);
  };

  const pick = (field: keyof Answers, value: string, nextStep: number) => {
    const a = { ...v, [field]: value };
    setV(a);
    setErrors({});
    syncNotes(a, false, nextStep);
    setTimeout(() => go(nextStep), 240);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) return next1();
    if (!v.acompte) {
      setErrors({ acompte: 'Choisissez une réponse.' });
      return;
    }
    const notes = buildNotes(v, true, LAST);
    syncNotes(v, true, LAST).then((ok) => {
      if (ok || !crmOn()) return;
      saveLead({ id: newLeadId(), nom: v.name, telephone: v.phone, ville: v.city, source: 'landing', atelier: ATELIER.crm.atelier, notes });
    });
    if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: 'Atelier ' + ATELIER.crm.atelier });
    setDone(true);
    formRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  const waText = [
    WA_DEFAULT,
    '',
    `• Nom : ${v.name}`,
    `• Téléphone : ${v.phone}`,
    `• Ville : ${v.city}`,
    `• Formule : ${formuleLabel(v.formule)}`,
    `• Créneau souhaité : ${v.creneau}`,
    `• Contact : ${v.contact}`,
    `• Acompte ${ATELIER.deposit} DH : ${v.acompte === 'oui' ? 'Oui, je réserve' : "J'aimerais plus d'infos"}`,
    v.occasion ? `• Occasion : ${v.occasion}` : '',
  ]
    .filter((l, i) => i === 1 || l)
    .join('\n');

  const inputCls =
    'w-full bg-white border px-5 py-4 text-[15px] font-light focus:outline-none transition-colors placeholder:text-[#696969]/70';
  const inputStyle = (bad?: string) => ({ borderColor: bad ? '#c0392b' : 'rgba(66,61,63,0.18)', color: C.ink });

  if (done) {
    return (
      <div ref={formRef} className="scroll-mt-32 text-center py-4">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full flex items-center justify-center" style={{ background: 'rgba(139,109,75,0.1)', color: C.brown }}>
          <Flower2 size={26} strokeWidth={1.4} />
        </div>
        <p className="font-serif text-3xl mb-2" style={{ color: C.dark }}>
          Merci {v.name.split(' ')[0]} !
        </p>
        <p className="text-sm font-light mb-6" style={{ color: C.gray }}>
          Un petit mot de l'équipe Zethnika avant qu'on vous recontacte 💐
        </p>
        <div className="aspect-video w-full mb-7">
          <Media kind="video" src={MEDIA.welcomeVideo} poster={MEDIA.welcomePoster} label="Mot de bienvenue" hint="Vidéo de 30 s, format 16:9" />
        </div>
        <p className="font-light mb-6" style={{ color: C.ink }}>
          Dernière étape : envoyez votre demande sur WhatsApp. Nous vous répondons rapidement pour confirmer votre place.
        </p>
        <a
          href={waLink(waText)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-3 w-full py-5 text-white text-sm tracking-[0.2em] uppercase btn-hover"
          style={{ background: C.brown }}
        >
          <WaIcon /> Envoyer sur WhatsApp
        </a>
        <p className="mt-4 text-xs font-light" style={{ color: C.gray }}>
          Ou écrivez-nous au {ATELIER.whatsappDisplay}
        </p>
      </div>
    );
  }

  return (
    <div ref={formRef} className="scroll-mt-32">
      <div className="flex items-center gap-4 mb-8 text-xs uppercase tracking-[0.2em]" style={{ color: C.gray }}>
        <span className="whitespace-nowrap">
          Étape <b style={{ color: C.brown }}>{step}</b> / {LAST}
        </span>
        <span className="relative flex-1 h-[2px]" style={{ background: 'rgba(66,61,63,0.1)' }}>
          <span className="absolute inset-y-0 left-0 transition-all duration-500" style={{ width: `${(step * 100) / LAST}%`, background: C.brown }} />
        </span>
      </div>

      <form onSubmit={submit} noValidate autoComplete="off">
        {step === 1 && (
          <div className="space-y-4">
            <Legend>Réservez votre place en 1 minute</Legend>
            {(
              [
                ['name', 'Nom complet *', 'text'],
                ['phone', 'Téléphone / WhatsApp *', 'tel'],
                ['city', 'Ville *', 'text'],
              ] as const
            ).map(([f, ph, type]) => (
              <div key={f}>
                <label className="sr-only" htmlFor={`bk-${f}`}>{ph}</label>
                <input
                  id={`bk-${f}`}
                  type={type}
                  inputMode={type === 'tel' ? 'tel' : undefined}
                  placeholder={ph}
                  value={v[f]}
                  onChange={(e) => {
                    setV({ ...v, [f]: e.target.value });
                    if (errors[f]) setErrors({ ...errors, [f]: undefined });
                  }}
                  className={inputCls}
                  style={inputStyle(errors[f])}
                />
                {errors[f] && <p className="text-xs mt-1.5" style={{ color: '#c0392b' }}>{errors[f]}</p>}
              </div>
            ))}
            <button
              type="button"
              onClick={next1}
              className="group w-full mt-2 inline-flex items-center justify-center gap-3 py-5 text-white text-sm tracking-[0.2em] uppercase btn-hover"
              style={{ background: C.brown }}
            >
              Continuer <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
            <p className="text-center text-xs font-light" style={{ color: C.gray }}>
              Sans engagement · réponse rapide sur WhatsApp
            </p>
          </div>
        )}

        {step === 2 && (
          <div>
            <Legend>Quelle formule vous fait envie ?</Legend>
            <div className="space-y-3">
              {FORMULES.map((f) => (
                <Choice key={f.id} on={v.formule === f.id} label={`${f.name} · ${f.price} DH`} sub={f.text} onClick={() => pick('formule', f.id, 3)} />
              ))}
            </div>
            <BackLink onClick={() => go(Math.max(1, step - 1))} />
          </div>
        )}

        {step === 3 && (
          <div>
            <Legend>Quel créneau vous arrange le mieux ?</Legend>
            {ATELIER.nextDate && (
              <p className="text-sm font-light -mt-3 mb-5" style={{ color: C.gray }}>
                Prochain atelier : {ATELIER.nextDate}
              </p>
            )}
            <div className="space-y-3">
              {CRENEAUX.map((c) => (
                <Choice key={c} on={v.creneau === c} label={c} onClick={() => pick('creneau', c, 4)} />
              ))}
            </div>
            <BackLink onClick={() => go(Math.max(1, step - 1))} />
          </div>
        )}

        {step === 4 && (
          <div>
            <Legend>
              Êtes-vous joignable sur ce numéro ? <bdi style={{ color: C.brown }}>{v.phone}</bdi>
            </Legend>
            <div className="space-y-3">
              {['Oui, par appel', 'Oui, sur WhatsApp', 'Les deux'].map((c) => (
                <Choice key={c} on={v.contact === c} label={c} onClick={() => pick('contact', c, 5)} />
              ))}
            </div>
            <button type="button" onClick={() => go(1)} className="mt-5 mr-6 text-sm font-light underline underline-offset-4" style={{ color: C.brown }}>
              Modifier le numéro
            </button>
            <BackLink onClick={() => go(Math.max(1, step - 1))} />
          </div>
        )}

        {step === 5 && (
          <div>
            <Legend>
              Votre place est confirmée avec un acompte de {ATELIER.deposit} DH (virement ou CashPlus). Ça vous convient ?
            </Legend>
            <div className="space-y-3">
              {[
                ['oui', 'Oui, je veux réserver ma place'],
                ['infos', "J'aimerais plus d'informations"],
              ].map(([val, label]) => (
                <Choice
                  key={val}
                  on={v.acompte === val}
                  label={label}
                  onClick={() => {
                    setV({ ...v, acompte: val });
                    setErrors({});
                    syncNotes({ ...v, acompte: val }, false, 5);
                  }}
                />
              ))}
              {errors.acompte && <p className="text-xs" style={{ color: '#c0392b' }}>{errors.acompte}</p>}
            </div>
            <label htmlFor="bk-occ" className="block mt-7 mb-2 text-sm" style={{ color: C.dark }}>
              Une occasion à fêter ? (optionnel)
            </label>
            <textarea
              id="bk-occ"
              rows={3}
              placeholder="Ex. : anniversaire de ma sœur, on vient à 3…"
              value={v.occasion}
              onChange={(e) => setV({ ...v, occasion: e.target.value })}
              className={`${inputCls} resize-none`}
              style={inputStyle()}
            />
            <button
              type="submit"
              className="group w-full mt-5 inline-flex items-center justify-center gap-3 py-5 text-white text-sm tracking-[0.2em] uppercase btn-hover"
              style={{ background: C.brown }}
            >
              Réserver ma place <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
            <BackLink onClick={() => go(Math.max(1, step - 1))} />
          </div>
        )}
      </form>
    </div>
  );
};

/* ─── FAQ item ─────────────────────────────────────────────────────────────── */

const FaqItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b" style={{ borderColor: 'rgba(66,61,63,0.12)' }}>
      <button type="button" onClick={() => setOpen(!open)} className="w-full flex items-center justify-between gap-6 py-6 text-left">
        <span className="font-serif text-lg md:text-xl" style={{ color: C.dark }}>{q}</span>
        <ChevronDown size={20} className={`shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} style={{ color: C.brown }} />
      </button>
      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] pb-6' : 'grid-rows-[0fr]'}`}>
        <p className="overflow-hidden font-light leading-relaxed" style={{ color: C.gray }}>{a}</p>
      </div>
    </div>
  );
};

/* ─── Page ─────────────────────────────────────────────────────────────────── */

const Reservation = () => {
  const [showFloat, setShowFloat] = useState(true);

  useEffect(() => {
    document.title = "L'Atelier Bouquet by Zethnika | Atelier bouquet parfumé à Casablanca";
    const meta = document.querySelector('meta[name="description"]');
    const prev = meta?.getAttribute('content');
    meta?.setAttribute(
      'content',
      "3 heures entre amies pour composer et parfumer votre bouquet à Casablanca : thé, musique, station de parfums Zethnika et coin photo. Dès 400 DH."
    );
    if (window.location.hash !== '#reserver') window.scrollTo(0, 0);
    const sec = document.getElementById('reserver');
    let obs: IntersectionObserver | undefined;
    if (sec && 'IntersectionObserver' in window) {
      obs = new IntersectionObserver(([en]) => setShowFloat(!en.isIntersecting), { threshold: 0.1 });
      obs.observe(sec);
    }
    return () => {
      obs?.disconnect();
      if (prev) meta?.setAttribute('content', prev);
    };
  }, []);

  const facts = [
    { icon: Clock, label: '3 heures' },
    { icon: Flower2, label: 'Bouquet à emporter' },
    { icon: Users, label: `${ATELIER.seats} places max.` },
    { icon: MapPin, label: ATELIER.city },
  ];

  return (
    <div style={{ background: C.white, color: C.ink }}>
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative min-h-[100svh] flex items-end overflow-hidden" style={{ background: C.dark }}>
        <div className="absolute inset-0">
          {MEDIA.heroVideo ? (
            <Media kind="video" src={MEDIA.heroVideo} poster={MEDIA.heroImage} label="Ambiance de l'atelier" autoPlay />
          ) : (
            <Media kind="image" src={MEDIA.heroImage} label="Photo principale de l'atelier" hint="Paysage, 2400 × 1400 px" tone="dark" corner />
          )}
        </div>
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, rgba(66,61,63,0.55) 0%, rgba(66,61,63,0.25) 40%, rgba(30,27,28,0.85) 100%)' }}
        />
        <div className="relative w-full px-6 md:px-12 lg:px-[170px] pt-[180px] pb-16 md:pb-24">
          <div className="max-w-3xl">
            <Eyebrow light>L'Atelier Bouquet by Zethnika</Eyebrow>
            <h1 className="font-serif text-white text-5xl md:text-7xl lg:text-[5.5rem] leading-[0.98] mt-6 mb-6">
              Composez votre <em className="not-italic" style={{ color: C.warm }}>bouquet parfumé</em>
            </h1>
            <p className="text-white/85 text-lg md:text-xl font-light leading-relaxed max-w-xl">
              3 heures entre amies : musique, thé, une station de parfums, et votre bouquet à emporter. Une sortie, pas une formation.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <BookButton />
              <a
                href={waLink(WA_DEFAULT)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-10 py-4 border border-white/60 text-white text-sm tracking-[0.2em] uppercase hover:bg-white hover:text-[#8b6d4b] transition-colors"
              >
                <WaIcon /> WhatsApp
              </a>
            </div>
          </div>
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 border-t border-white/20 max-w-4xl">
            {facts.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 pt-6 pr-4 text-white/90">
                <Icon size={18} strokeWidth={1.4} style={{ color: C.warm }} />
                <span className="text-sm font-light tracking-wide">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Price strip ────────────────────────────────────────────────── */}
      <section style={{ background: C.brown }} className="text-white">
        <div className="px-6 md:px-12 lg:px-[170px] py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <p className="font-light tracking-wide">
            {ATELIER.nextDate ? (
              <>
                <CalendarDays size={16} className="inline -mt-1 mr-2" />
                Prochain atelier : <b className="font-medium">{ATELIER.nextDate}</b>
              </>
            ) : (
              <>Ateliers chaque semaine à {ATELIER.city} · places limitées à {ATELIER.seats} personnes</>
            )}
          </p>
          <p className="font-serif text-2xl">
            Dès 400 DH <span className="text-sm font-sans font-light opacity-80">/ personne</span>
          </p>
        </div>
      </section>

      {/* ── Video ──────────────────────────────────────────────────────── */}
      <section className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32" style={{ background: C.light }}>
        <div className="max-w-3xl mx-auto text-center mb-12">
          <Eyebrow>En vidéo</Eyebrow>
          <h2 className="font-serif mt-5 mb-5" style={{ color: C.dark }}>Découvrez l'atelier</h2>
          <p className="font-light" style={{ color: C.gray }}>
            Quelques minutes pour sentir l'ambiance : les fleurs, les parfums, les rires et les bouquets qui repartent sous le bras.
          </p>
        </div>
        <div className="max-w-5xl mx-auto aspect-video shadow-[0_30px_80px_rgba(66,61,63,0.18)]">
          <Media
            kind="video"
            src={MEDIA.presentationVideo}
            poster={MEDIA.presentationPoster}
            label="Présentation de l'atelier"
            hint="Format 16:9, 60 à 90 secondes"
            tone="dark"
          />
        </div>
      </section>

      {/* ── Moments (carrousel continu) ────────────────────────────────── */}
      <section style={{ background: C.dark }} className="text-white py-24 md:py-32 overflow-hidden">
        <div className="px-6 md:px-12 lg:px-[170px] grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-end mb-14 md:mb-16">
          <div>
            <Eyebrow light>Moments à l'atelier</Eyebrow>
            <h2 className="font-serif mt-5">
              Elles sont reparties avec <em style={{ color: C.warm }}>leur bouquet</em>
            </h2>
          </div>
          <p className="font-light text-white/75 text-[17px] leading-relaxed lg:pb-2">
            L'atelier, les parfums, les rires et les bouquets faits main de nos dernières invitées.
            La prochaine, ce pourrait être vous.
          </p>
        </div>
        <div className="space-y-5">
          <MarqueeRow
            items={MEDIA.moments.slice(0, Math.ceil(MEDIA.moments.length / 2))}
            h="h-[240px] md:h-[340px]"
            duration={55}
          />
          <MarqueeRow
            items={MEDIA.moments.slice(Math.ceil(MEDIA.moments.length / 2))}
            h="h-[200px] md:h-[280px]"
            duration={65}
            reverse
          />
        </div>
        <div className="mt-14 text-center px-6">
          <BookButton />
        </div>
      </section>

      {/* ── Experience / déroulé ───────────────────────────────────────── */}
      <section className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-24 items-center">
          <div className="aspect-[4/5] w-full max-w-lg mx-auto lg:mx-0">
            <Media kind="image" src={MEDIA.experienceImage} label="Les invitées en création" hint="Portrait, 1200 × 1500 px" />
          </div>
          <div>
            <Eyebrow>L'expérience</Eyebrow>
            <h2 className="font-serif mt-5 mb-6" style={{ color: C.dark }}>Trois heures rien qu'à vous</h2>
            <p className="font-light mb-10" style={{ color: C.gray }}>
              Aucune compétence demandée : vous venez pour le moment, vous repartez avec un souvenir que vous avez fait de vos mains.
            </p>
            <ol className="relative">
              {DEROULE.map(({ icon: Icon, time, title, text }, i) => (
                <li key={title} className="relative flex gap-6 pb-8 last:pb-0">
                  {i < DEROULE.length - 1 && (
                    <span className="absolute left-[23px] top-12 bottom-0 w-px" style={{ background: 'rgba(139,109,75,0.25)' }} />
                  )}
                  <span
                    className="relative z-10 w-12 h-12 shrink-0 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(139,109,75,0.1)', color: C.brown }}
                  >
                    <Icon size={20} strokeWidth={1.4} />
                  </span>
                  <div className="pt-1">
                    <span className="text-[11px] uppercase tracking-[0.25em]" style={{ color: C.warm }}>{time}</span>
                    <h4 className="font-serif text-xl mt-1 mb-1" style={{ color: C.dark }}>{title}</h4>
                    <p className="text-[15px] font-light" style={{ color: C.gray }}>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Inclus ─────────────────────────────────────────────────────── */}
      <section style={{ background: C.dark }} className="text-white">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <div className="px-6 md:px-12 lg:pl-[170px] lg:pr-20 py-24 md:py-32">
            <Eyebrow light>Tout est inclus</Eyebrow>
            <h2 className="font-serif mt-5 mb-10">Vous venez les mains vides</h2>
            <ul className="space-y-5">
              {INCLUS.map((item) => (
                <li key={item} className="flex items-start gap-4">
                  <span className="mt-1 w-6 h-6 shrink-0 rounded-full flex items-center justify-center" style={{ background: C.brown }}>
                    <Check size={13} />
                  </span>
                  <span className="font-light text-white/85 text-[17px]">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-12">
              <BookButton />
            </div>
          </div>
          <div className="min-h-[420px] lg:min-h-full">
            <Media kind="image" src={MEDIA.includedImage} label="La table dressée" hint="Fleurs, thé, flacons de parfum" tone="dark" />
          </div>
        </div>
      </section>

      {/* ── Pour qui ───────────────────────────────────────────────────── */}
      <section className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Eyebrow>Pour qui ?</Eyebrow>
          <h2 className="font-serif mt-5" style={{ color: C.dark }}>Une sortie à partager</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {POUR_QUI.map(({ icon: Icon, title, text }) => (
            <div key={title} className="p-8 text-center card-hover" style={{ background: C.light }}>
              <span className="w-14 h-14 mx-auto mb-5 rounded-full flex items-center justify-center" style={{ background: C.white, color: C.brown }}>
                <Icon size={22} strokeWidth={1.4} />
              </span>
              <h4 className="font-serif text-xl mb-2" style={{ color: C.dark }}>{title}</h4>
              <p className="text-sm font-light" style={{ color: C.gray }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Formules ───────────────────────────────────────────────────── */}
      <section className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32" style={{ background: C.light }}>
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Eyebrow>Formules</Eyebrow>
          <h2 className="font-serif mt-5 mb-5" style={{ color: C.dark }}>Choisissez votre formule</h2>
          <p className="font-light" style={{ color: C.gray }}>
            Un bouquet tout fait coûte déjà 270 à 600 DH chez un fleuriste. Ici, vous repartez avec le vôtre et 3 heures de souvenirs.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
          {FORMULES.map((f) => {
            const hi = Boolean(f.badge);
            return (
              <div
                key={f.id}
                className={`relative flex flex-col p-10 text-center ${hi ? 'md:-my-4 shadow-[0_25px_60px_rgba(139,109,75,0.25)]' : ''}`}
                style={{ background: hi ? C.brown : C.white, color: hi ? C.white : C.ink }}
              >
                {f.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 text-[10px] uppercase tracking-[0.25em]" style={{ background: C.dark, color: C.white }}>
                    {f.badge}
                  </span>
                )}
                <span className="uppercase tracking-[0.3em] text-xs" style={{ color: hi ? 'rgba(255,255,255,0.8)' : C.brown }}>
                  {f.name}
                </span>
                <p className="font-serif text-6xl mt-6 mb-2" style={{ color: hi ? C.white : C.dark }}>
                  {f.price}
                  <span className="text-xl ml-2 font-sans font-light">{f.unit}</span>
                </p>
                <p className="font-light text-[15px] mb-8 flex-1" style={{ color: hi ? 'rgba(255,255,255,0.85)' : C.gray }}>
                  {f.text}
                </p>
                <a
                  href="#reserver"
                  className="inline-flex items-center justify-center gap-2 py-4 text-xs tracking-[0.2em] uppercase transition-colors"
                  style={hi ? { background: C.white, color: C.brown } : { border: `1px solid ${C.brown}`, color: C.brown }}
                >
                  Choisir {f.name}
                </a>
              </div>
            );
          })}
        </div>
        <div className="max-w-3xl mx-auto mt-14 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center justify-between gap-4 px-6 py-4" style={{ background: C.white }}>
            <span className="font-light">Vase en verre ou flacon de parfum personnalisé</span>
            <b className="font-medium whitespace-nowrap" style={{ color: C.brown }}>+80 à 100 DH</b>
          </div>
          <div className="flex items-center justify-between gap-4 px-6 py-4" style={{ background: C.white }}>
            <span className="font-light">Carte cadeau Atelier Bouquet</span>
            <b className="font-medium whitespace-nowrap" style={{ color: C.brown }}>400 DH</b>
          </div>
        </div>
      </section>

      {/* ── Galerie ────────────────────────────────────────────────────── */}
      <section className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <Eyebrow>Galerie</Eyebrow>
            <h2 className="font-serif mt-5" style={{ color: C.dark }}>Les bouquets de nos invitées</h2>
          </div>
          <a href="https://instagram.com/zethnika" target="_blank" rel="noopener noreferrer" className="text-sm tracking-[0.15em] uppercase link-hover" style={{ color: C.brown }}>
            Plus sur Instagram →
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {MEDIA.gallery.map((src, i) => (
            <div key={i} className={`overflow-hidden ${i === 0 ? 'row-span-2 aspect-[3/4] md:aspect-auto' : 'aspect-square'}`}>
              <Media kind="image" src={src} label={`Bouquet ${i + 1}`} />
            </div>
          ))}
        </div>
      </section>

      {/* ── Témoignages vidéo ──────────────────────────────────────────── */}
      <section className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32" style={{ background: C.light }}>
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Eyebrow>Elles en parlent</Eyebrow>
          <h2 className="font-serif mt-5" style={{ color: C.dark }}>Ce que disent nos invitées</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {MEDIA.testimonials.map((t, i) => (
            <figure key={i}>
              <div className="aspect-[9/16] w-full overflow-hidden">
                <Media kind="video" src={t.video} poster={t.poster} label={`Témoignage ${i + 1}`} hint="Vertical 9:16, 20 à 40 s" />
              </div>
              {t.name && (
                <figcaption className="mt-3 text-center font-serif text-lg" style={{ color: C.dark }}>
                  {t.name}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </section>

      {/* ── Booking ────────────────────────────────────────────────────── */}
      <section id="reserver" className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Eyebrow>Réservation</Eyebrow>
          <h2 className="font-serif mt-5 mb-5" style={{ color: C.dark }}>Réservez votre place</h2>
          <p className="font-light" style={{ color: C.gray }}>
            Remplissez le formulaire : nous vous confirmons votre place sur WhatsApp.
          </p>
        </div>
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 shadow-[0_30px_80px_rgba(66,61,63,0.12)]">
          <aside className="lg:col-span-2 flex flex-col" style={{ background: C.dark, color: C.white }}>
            <div className="aspect-[4/3] lg:aspect-auto lg:h-64">
              <Media kind="image" src={MEDIA.bookingImage} label="Bouquet terminé" tone="dark" />
            </div>
            <ul className="p-8 md:p-10 space-y-6 flex-1">
              <li className="flex gap-4">
                <CalendarDays size={20} strokeWidth={1.4} style={{ color: C.warm }} className="shrink-0 mt-0.5" />
                <div>
                  <b className="block font-medium text-sm uppercase tracking-[0.15em] mb-1">Quand</b>
                  <span className="font-light text-white/80">{ATELIER.nextDate || "Samedi après-midi, mercredi soir (girls' night) ou vendredi soir"}</span>
                </div>
              </li>
              <li className="flex gap-4">
                <MapPin size={20} strokeWidth={1.4} style={{ color: C.warm }} className="shrink-0 mt-0.5" />
                <div>
                  <b className="block font-medium text-sm uppercase tracking-[0.15em] mb-1">Lieu</b>
                  <span className="font-light text-white/80">{ATELIER.place}</span>
                </div>
              </li>
              <li className="flex gap-4">
                <Sparkles size={20} strokeWidth={1.4} style={{ color: C.warm }} className="shrink-0 mt-0.5" />
                <div>
                  <b className="block font-medium text-sm uppercase tracking-[0.15em] mb-1">Prix</b>
                  <span className="font-light text-white/80">400 DH solo · 750 DH duo, tout inclus</span>
                  <small className="block font-light text-white/55 mt-1">
                    Acompte de {ATELIER.deposit} DH pour confirmer, le reste le jour J
                  </small>
                </div>
              </li>
              <li className="flex gap-4">
                <Users size={20} strokeWidth={1.4} style={{ color: C.warm }} className="shrink-0 mt-0.5" />
                <div>
                  <b className="block font-medium text-sm uppercase tracking-[0.15em] mb-1">Places limitées</b>
                  <span className="font-light text-white/80">{ATELIER.seats} personnes par atelier</span>
                </div>
              </li>
              <li className="flex gap-4">
                <Phone size={20} strokeWidth={1.4} style={{ color: C.warm }} className="shrink-0 mt-0.5" />
                <div>
                  <b className="block font-medium text-sm uppercase tracking-[0.15em] mb-1">Une question ?</b>
                  <a href={waLink(WA_DEFAULT)} target="_blank" rel="noopener noreferrer" className="font-light text-white/80 hover:text-white underline-offset-4 hover:underline">
                    {ATELIER.whatsappDisplay}
                  </a>
                </div>
              </li>
            </ul>
          </aside>
          <div className="lg:col-span-3 p-8 md:p-12" style={{ background: C.white }}>
            <BookingForm />
          </div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────────────── */}
      <section className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32" style={{ background: C.light }}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 max-w-6xl mx-auto">
          <div>
            <Eyebrow>FAQ</Eyebrow>
            <h2 className="font-serif mt-5 mb-6" style={{ color: C.dark }}>Vos questions</h2>
            <p className="font-light mb-8" style={{ color: C.gray }}>
              Une autre question ? Écrivez-nous, on répond vite.
            </p>
            <a
              href={waLink(WA_DEFAULT)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-8 py-4 text-sm tracking-[0.2em] uppercase transition-colors hover:text-white hover:bg-[#8b6d4b]"
              style={{ border: `1px solid ${C.brown}`, color: C.brown }}
            >
              <WaIcon /> WhatsApp
            </a>
          </div>
          <div className="lg:col-span-2">
            {FAQS.map((f) => (
              <FaqItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ──────────────────────────────────────────────────── */}
      <section className="px-6 py-24 md:py-28 text-center" style={{ background: C.brown, color: C.white }}>
        <Music size={26} strokeWidth={1.3} className="mx-auto mb-6 opacity-80" />
        <h2 className="font-serif mb-6">Votre prochaine sortie sent bon les fleurs</h2>
        <p className="font-light text-white/85 max-w-xl mx-auto mb-10">
          Réservez votre place, venez avec vos amies, repartez avec votre bouquet.
        </p>
        <a
          href="#reserver"
          className="inline-flex items-center gap-3 px-12 py-5 text-sm tracking-[0.2em] uppercase btn-hover"
          style={{ background: C.white, color: C.brown }}
        >
          Réserver ma place <ArrowRight size={16} />
        </a>
      </section>

      {/* ── Floating mobile CTA ───────────────────────────────────────── */}
      <a
        href="#reserver"
        className={`md:hidden fixed bottom-4 left-4 right-4 z-40 flex items-center justify-center gap-3 py-4 text-white text-sm tracking-[0.2em] uppercase shadow-[0_10px_30px_rgba(66,61,63,0.35)] transition-all duration-300 ${
          showFloat ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'
        }`}
        style={{ background: C.brown }}
      >
        Réserver ma place · dès 400 DH
      </a>
    </div>
  );
};

export default Reservation;
