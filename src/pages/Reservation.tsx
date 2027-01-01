import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Coffee,
  Flame,
  Flower2,
  Gift,
  ImageIcon,
  Leaf,
  MapPin,
  MessageCircle,
  Music,
  Play,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEPOSIT, FAQS, IMAGE_WIDTHS, PHONE, PLACE, PRESENTATION, SEO } from '../data/atelier';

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
  black: '#000000', // fonds sombres
  ink: '#333333',
  gray: '#696969',
  light: '#f7f7f7',
  white: '#ffffff',
};

// Accent clair du hero : lisible sur la photo
const HERO_ACCENT = '#f3d9c0';

const ATELIER = {
  city: 'Casablanca',
  place: PLACE,
  day: 'samedi',
  // Laisser vide tant que la date n'est pas fixée.
  nextDate: 'Samedi 9 janvier 2027', // ex. « Samedi 10 janvier »
  seats: 10,
  deposit: DEPOSIT, // à modifier dans src/data/atelier.ts
  // CRM Zethnika (Supabase « zethnika-crm », séparé de Create Workshop). Le formulaire est le seul
  // canal de réservation : sans url/anonKey, aucune demande ne peut être envoyée.
  crm: {
    url: 'https://pbzuncwcfawoouwueyse.supabase.co',
    anonKey: 'sb_publishable_B0E-k9f6erqDbEXn5lskhA_5BTIbxc8', // clé publique (jamais la clé service_role)
    atelier: 'Bouquet Casa',
  },
};

/* Versions WebP légères créées au build (vite.config.ts) pour chaque photo de /images/atelier :
   le téléphone ne télécharge que la taille dont il a besoin. */
const srcSetFor = (src: string) => {
  const m = import.meta.env.PROD && /^\/images\/atelier\/([^/]+\.(?:jpe?g|png|webp))$/.exec(src);
  return m ? IMAGE_WIDTHS.map((w) => `/images/atelier/web/${m[1]}-${w}.webp ${w}w`).join(', ') : undefined;
};

type Moment = { src: string; caption: string; shape: 'portrait' | 'landscape' };

const MEDIA = {
  heroImage: '/images/atelier/hero-bougies.jpg', // photo plein écran, paysage, 2400×1400 min.
  // Photos du fond du hero : avec plusieurs photos, elles alternent en fondu (la première est aussi l'image d'aperçu).
  // fit 'contain' : la photo reste entière à droite sur ordinateur, sur un fond flouté d'elle-même.
  heroImages: [
    { src: '/images/atelier/hero-bougies.jpg', fit: 'contain' },
  ] as HeroSlide[],
  heroVideo: '', // optionnel : vidéo muette en boucle derrière le titre (.mp4)
  presentationVideo: '/videos/atelier-fabrication.mp4', // vidéo de présentation verticale 9:16 (.mp4)
  presentationPoster: '/images/atelier/video-atelier-poster.jpg', // image d'aperçu de la vidéo
  // 3 photos de l'atelier dans « Tout est inclus » (mobile : 1 grande + 2 petites)
  included: [
    { src: '/images/atelier/creer-ensemble.jpg', caption: 'Créer ensemble', alt: "Mains qui façonnent des bougies fleurs" },
    { src: '/images/atelier/fondre.jpg', caption: 'Fondre', alt: 'Cire versée dans un pot' },
    { src: '/images/atelier/decorer-v2.jpg', caption: 'Décorer', alt: 'Bouquet de bougies fleurs en cours de décoration' },
  ],
  gallery: [
    '/images/atelier/galerie-table.jpg',
    '/images/atelier/galerie-melanger.jpg',
    '/images/atelier/galerie-peindre.jpg',
    '/images/atelier/galerie-modeler.jpg',
    '/images/atelier/galerie-verser.jpg',
    '/images/atelier/galerie-groupe.jpg',
  ],
  // Section « Moments » : carrousel qui défile tout seul, sur une seule rangée.
  // shape : 'portrait' (4:5) ou 'landscape' (4:3). Laissez src vide pour l'emplacement.
  moments: [
    { src: '/images/atelier/moment-peindre-pot.jpg', caption: 'Peindre son pot', shape: 'portrait' },
    { src: '/images/atelier/moment-arranger-fleurs.jpg', caption: 'Composer son bouquet', shape: 'portrait' },
    { src: '/images/atelier/moment-deux-peindre.jpg', caption: 'Créer ensemble', shape: 'portrait' },
    { src: '/images/atelier/moment-modeler-bougie.jpg', caption: 'Modeler sa bougie', shape: 'portrait' },
    { src: '/images/atelier/moment-bougies-fleurs-jaunes.jpg', caption: 'Bougies fleurs', shape: 'portrait' },
    { src: '/images/atelier/moment-bouquet-coeur.jpg', caption: 'Le bouquet terminé', shape: 'portrait' },
  ] as Moment[],
  testimonials: [
    { video: '', poster: '', name: '' },
    { video: '', poster: '', name: '' },
    { video: '', poster: '', name: '' },
  ],
  welcomeVideo: '', // petit mot de bienvenue affiché après le formulaire
  welcomePoster: '',
  bookingImage: '/images/atelier/booking-bouquet.jpg', // photo à côté du formulaire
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

// [valeur enregistrée dans le CRM, texte affiché]
// La date suit ATELIER.nextDate : elle part dans le message WhatsApp et dans le CRM.
const JOUR_ATELIER = (ATELIER.nextDate || ATELIER.day).toLowerCase();
const DISPO = [
  [`Disponible le ${JOUR_ATELIER}`, 'Oui, je suis disponible'],
  [`Pas disponible le ${JOUR_ATELIER}`, `Non, pas le ${ATELIER.day}`],
] as const;

const DEROULE = [
  { icon: Coffee, title: 'On s\'installe', text: 'Un thé, de la musique, et on fait connaissance.' },
  { icon: Leaf, title: 'On découvre les cires', text: 'Cire de soja, cire d\'abeille : les cires naturelles et leurs différences.' },
  { icon: Flower2, title: 'On crée ses bougies fleurs', text: 'Plusieurs modèles de fleurs, vos couleurs, votre parfum.' },
  { icon: Gift, title: 'On repart avec son bouquet', text: 'Fait de vos mains, prêt à emporter chez vous.' },
];

const INCLUS = [
  'Cires naturelles, moules fleurs et parfums',
  'Une animatrice qui vous guide pas à pas',
  'Thé, douceurs et musique',
  'Votre bouquet emballé + vos photos souvenirs',
];

/* ─── Helpers ──────────────────────────────────────────────────────────────── */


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
  sizes?: string;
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

const Media = ({ kind, src, poster, label, hint, className = '', tone = 'light', autoPlay, corner, sizes = '100vw' }: MediaProps) => {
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
      <img className={`w-full h-full object-cover ${className}`} srcSet={srcSetFor(src)} sizes={sizes} src={src} alt={label} loading="lazy" decoding="async" />
    );
  }
  const dark = tone === 'dark';
  return (
    <div
      className={`relative w-full h-full flex flex-col overflow-hidden ${corner ? 'items-end justify-end text-right p-8 pb-6' : 'items-center justify-center text-center'} ${className}`}
      style={{
        background: dark
          ? `linear-gradient(135deg, ${C.black} 0%, #111 100%)`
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

/* ─── Vidéo muette en boucle, avec un petit bouton son ───────────────────────── */

const AmbientVideo = ({ src, poster, label }: { src: string; poster: string; label: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [soundOn, setSoundOn] = useState(false);

  // Lecture seulement quand la vidéo est à l'écran (économise les données mobiles)
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    // Rien ne se télécharge tant que la vidéo n'approche pas de l'écran
    const near = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        video.poster = poster;
        near.disconnect();
      },
      { rootMargin: '800px' }
    );
    near.observe(video);
    const obs = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.25 }
    );
    obs.observe(video);
    return () => {
      near.disconnect();
      obs.disconnect();
    };
  }, [poster]);

  const toggleSound = () => {
    const video = ref.current;
    if (!video) return;
    const on = video.muted;
    video.muted = !on;
    if (on) {
      video.currentTime = 0;
      video.play().catch(() => undefined);
    }
    setSoundOn(on);
  };

  return (
    <div className="relative w-full h-full">
      <video ref={ref} className="w-full h-full object-cover" src={src} aria-label={label} muted loop playsInline preload="none" />
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? 'Couper le son' : 'Activer le son'}
        className="absolute bottom-4 right-4 h-11 px-4 rounded-full inline-flex items-center gap-2 text-white text-sm bg-black/60 hover:bg-black/75 transition-colors"
      >
        {soundOn ? <Volume2 size={18} strokeWidth={1.6} /> : <VolumeX size={18} strokeWidth={1.6} />}
        {!soundOn && 'Activer le son'}
      </button>
    </div>
  );
};

/* ─── Hero : photos qui alternent en fondu ─────────────────────────────────── */

type HeroSlide = { src: string; fit?: 'cover' | 'contain' };

const HeroSlideshow = ({ images }: { images: HeroSlide[] }) => {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (images.length < 2) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % images.length), 5000);
    return () => window.clearInterval(id);
  }, [images.length]);
  return (
    <>
      {images.map(({ src, fit }, i) => (
        <div
          key={src}
          className="absolute inset-0 overflow-hidden transition-opacity duration-[1500ms] ease-in-out"
          style={{ opacity: i === active ? 1 : 0 }}
          aria-hidden={i === 0 ? undefined : true}
        >
          {fit === 'contain' && (
            <img src={src} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl lg:hidden" decoding="async" />
          )}
          <img
            src={src}
            alt={i === 0 ? "Photo principale de l'atelier" : ''}
            className={`absolute inset-0 w-full h-full object-cover ${fit === 'contain' ? 'md:object-contain md:object-right lg:object-cover lg:object-center lg:left-auto lg:right-0 lg:w-[max(38%,min(46%,calc(100%-860px)))]' : ''}`}
            decoding="async"
            fetchPriority={i === 0 ? 'high' : 'low'}
          />
        </div>
      ))}
    </>
  );
};

/* ─── Moments : carrousel continu ─────────────────────────────────────────── */

const MomentCard = ({ m, h, hidden }: { m: Moment; h: string; hidden?: boolean }) => (
  <a
    href="#galerie"
    aria-label={`${m.caption} : voir la galerie`}
    tabIndex={hidden ? -1 : undefined}
    className="block shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
  >
  <figure
    className={`relative overflow-hidden ${h} ${m.shape === 'portrait' ? 'aspect-[4/5]' : 'aspect-[4/3]'}`}
    style={{ boxShadow: '0 20px 50px rgba(0,0,0,0.35)' }}
  >
    <Media kind="image" src={m.src} label={m.caption} tone="dark" sizes="(min-width: 768px) 450px, 240px" />
    {m.src && (
      <>
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, rgba(30,27,28,0) 0%, rgba(30,27,28,0.75) 100%)' }}
        />
        <figcaption className="absolute left-5 right-5 bottom-4 font-serif italic text-white text-base md:text-lg leading-snug">
          {m.caption}
        </figcaption>
      </>
    )}
  </figure>
  </a>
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
            <MomentCard key={`${copy}-${i}`} m={m} h={h} hidden={copy === 1} />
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

const BookButton = ({ children = 'Je crée mon bouquet', className = '' }: { children?: ReactNode; className?: string }) => (
  <a
    href="#reserver"
    className={`group inline-flex items-center justify-center gap-3 px-10 py-4 text-white text-sm tracking-[0.2em] uppercase font-normal btn-hover ${className}`}
    style={{ background: C.brown }}
  >
    {children}
    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
  </a>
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
  acompte: string;
  question: string;
  experience: string;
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
    acompte: '',
    question: '',
    experience: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Answers, string>>>({});
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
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
    if (a.acompte) parts.push(`Acompte ${ATELIER.deposit} DH : ` + (a.acompte === 'oui' ? 'Oui, je réserve' : "Veut plus d'infos"));
    const fix =
      savedPhone.current && a.phone.replace(/\D/g, '') !== savedPhone.current.replace(/\D/g, '')
        ? '\n📱 Numéro corrigé : ' + a.phone
        : '';
    const question = a.acompte === 'infos' && a.question.trim() ? '\n❓ ' + a.question.trim() : '';
    const exp = a.experience.trim() ? '\n✍️ Déjà fait un atelier ? ' + a.experience.trim() : '';
    if (!finished) return `⏸ Formulaire incomplet (étape ${atStep}/${LAST})` + (parts.length ? ' · ' + parts.join(' · ') : '') + fix + question + exp;
    const hot = a.acompte === 'oui';
    return (hot ? '🔥 ' : '') + parts.join(' · ') + fix + question + exp;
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) return next1();
    if (step === 4) {
      if (!v.acompte) {
        setErrors({ acompte: 'Choisissez une réponse.' });
        return;
      }
      setErrors({});
      syncNotes(v, false, LAST);
      return go(LAST);
    }
    if (step !== LAST) return;
    if (v.experience.trim().length < 2) {
      setErrors({ experience: 'Écrivez votre réponse, même un simple « non ».' });
      return;
    }
    if (sending) return;
    setSending(true);
    setSendError(false);
    const notes = buildNotes(v, true, LAST);
    const send = syncNotes(v, true, LAST).then(
      (ok) =>
        ok ||
        saveLead({ id: newLeadId(), nom: v.name, telephone: v.phone, ville: v.city, source: 'landing', atelier: ATELIER.crm.atelier, notes })
    );
    const timeout = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 15000));
    const ok = await Promise.race([send, timeout]);
    setSending(false);
    if (!ok) {
      setSendError(true);
      return;
    }
    if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: 'Atelier ' + ATELIER.crm.atelier });
    setDone(true);
    formRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  const inputCls =
    'w-full bg-white border px-5 py-4 text-base font-light focus:outline-none focus:ring-1 focus:ring-[#8b6d4b] transition-colors placeholder:text-[#696969]/70';
  const inputStyle = (bad?: string) => ({ borderColor: bad ? '#c0392b' : 'rgba(66,61,63,0.18)', color: C.ink });

  const waText = [
    "Bonjour Zethnika, je viens de remplir le formulaire pour l'atelier bougies 🕯️",
    '',
    `• Nom : ${v.name.trim()}`,
    `• Téléphone : ${v.phone.trim()}`,
    `• Ville : ${v.city.trim()}`,
    `• Formule : ${formuleLabel(v.formule)}`,
    `• Jour : ${v.creneau}`,
    `• Déjà fait un atelier : ${v.experience.trim()}`,
    '',
    v.acompte === 'oui' ? `Je souhaite réserver ma place avec l'acompte de ${ATELIER.deposit} DH.` : `J'aimerais plus d'informations.${v.question.trim() ? ' Ma question : ' + v.question.trim() : ''}`,
  ].join('\n');

  if (done) {
    return (
      <div ref={formRef} id="booking-form" className="scroll-mt-8 text-center py-4">
        <div className="w-14 h-14 mx-auto mb-5 rounded-full flex items-center justify-center" style={{ background: 'rgba(139,109,75,0.1)', color: C.brown }}>
          <Flower2 size={26} strokeWidth={1.4} />
        </div>
        <p className="font-serif text-3xl mb-2" style={{ color: C.dark }}>
          Merci {v.name.split(' ')[0]} !
        </p>
        <p className="font-light" style={{ color: C.ink }}>
          Votre demande est bien reçue. Pour confirmer plus vite, envoyez-nous le message déjà prêt sur WhatsApp 💐
        </p>
        {/* data-no-pixel : pas d'événement Meta « Contact », seul « Lead » compte (formulaire envoyé) */}
        <a
          href={`https://wa.me/${PHONE}?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          data-no-pixel
          className="mt-6 inline-flex items-center justify-center gap-3 w-full py-5 text-white text-sm font-medium tracking-[0.12em] uppercase transition-opacity hover:opacity-90"
          style={{ background: '#1f7a4d' }}
        >
          <MessageCircle size={18} strokeWidth={1.6} /> Envoyer sur WhatsApp
        </a>
        <p className="mt-4 text-sm font-light" style={{ color: C.gray }}>
          Sinon, nous vous recontactons au <bdi>{v.phone}</bdi>.
        </p>
        {MEDIA.welcomeVideo && (
          <div className="aspect-video w-full mt-7">
            <Media kind="video" src={MEDIA.welcomeVideo} poster={MEDIA.welcomePoster} label="Mot de bienvenue" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={formRef} id="booking-form" className="scroll-mt-8">
      {/* Prix : affiché en tête du formulaire, à la première étape */}
      {step === 1 && (
        <div className="text-center mb-7 md:mb-9">
          <Flame size={26} strokeWidth={1.3} className="mx-auto" style={{ color: C.brown }} />
          <p className="font-serif italic text-xl md:text-2xl mt-2" style={{ color: C.brown }}>Atelier bouquet de bougies</p>
          <p className="font-serif text-[1.7rem] md:text-4xl leading-tight mt-1" style={{ color: C.dark }}>
            Prix de l'atelier : <em style={{ color: C.brown }}>400 DH</em>
          </p>
          <p className="mt-2" style={{ color: C.dark }}>Venez à deux : 750 DH</p>
          <p className="font-light text-sm md:text-base mt-1" style={{ color: C.gray }}>
            Matériel, thé et bouquet inclus… tout vous attend sur place
          </p>
          <div className="flex items-center gap-4 mt-5" aria-hidden="true">
            <span className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,109,75,0.45))' }} />
            <span className="text-xs" style={{ color: C.brown }}>✦</span>
            <span className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(139,109,75,0.45), transparent)' }} />
          </div>
        </div>
      )}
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
              Sans engagement · réponse rapide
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
            <Legend>
              {ATELIER.nextDate ? `Êtes-vous disponible pour l'atelier du ${ATELIER.nextDate.toLowerCase()} ?` : `L'atelier a lieu le ${ATELIER.day}. Êtes-vous disponible ?`}
            </Legend>
            <div className="space-y-3">
              {DISPO.map(([value, label]) => (
                <Choice key={value} on={v.creneau === value} label={label} onClick={() => pick('creneau', value, 4)} />
              ))}
            </div>
            <BackLink onClick={() => go(Math.max(1, step - 1))} />
          </div>
        )}

        {step === 4 && (
          <div>
            <Legend>
              {v.formule === 'groupe' ? "L'atelier privé est à 4 500 DH pour le groupe." : "Le prix de l'atelier"}
            </Legend>
            {v.formule !== 'groupe' && (
              <ul className="-mt-2 mb-7 border-y divide-y divide-[#8b6d4b]/20 border-[#8b6d4b]/20" style={{ color: C.dark }}>
                {[
                  ['1 personne', '400 DH'],
                  ['2 personnes', '750 DH'],
                ].map(([who, price]) => (
                  <li key={who} className="flex items-baseline justify-between py-3">
                    <span>{who}</span>
                    <b className="font-serif font-normal text-xl">{price}</b>
                  </li>
                ))}
              </ul>
            )}
            <p className="font-light -mt-3 mb-6" style={{ color: C.gray }}>
              Tout est inclus. Un acompte de {ATELIER.deposit} DH (virement ou CashPlus) confirme votre place, le reste se règle le jour J.
            </p>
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
                    // « Oui » passe à la suite ; « plus d'informations » ouvre le champ question
                    if (val === 'oui') return pick('acompte', val, LAST);
                    setV({ ...v, acompte: val });
                    setErrors({});
                    syncNotes({ ...v, acompte: val }, false, 4);
                  }}
                />
              ))}
              {errors.acompte && <p className="text-xs" style={{ color: '#c0392b' }}>{errors.acompte}</p>}
            </div>
            {v.acompte === 'infos' && (
              <div className="mt-5">
                <label htmlFor="bk-question" className="block mb-2" style={{ color: C.dark }}>
                  Quelle est votre question ? <span className="text-sm font-light" style={{ color: C.gray }}>(optionnel)</span>
                </label>
                <textarea
                  id="bk-question"
                  rows={3}
                  placeholder="Ex. : le prix, la date, le lieu, comment ça se passe…"
                  value={v.question}
                  onChange={(e) => setV({ ...v, question: e.target.value })}
                  className={`${inputCls} resize-none`}
                  style={inputStyle()}
                />
              </div>
            )}
            <button
              type="submit"
              className="group w-full mt-5 inline-flex items-center justify-center gap-3 py-5 text-white text-sm tracking-[0.2em] uppercase btn-hover"
              style={{ background: C.brown }}
            >
              Continuer <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
            <BackLink onClick={() => go(Math.max(1, step - 1))} />
          </div>
        )}

        {step === LAST && (
          <div>
            <Legend>
              <label htmlFor="bk-exp">Avez-vous déjà fait un atelier bougies ou une activité créative ?</label>
            </Legend>
            <textarea
              id="bk-exp"
              rows={3}
              placeholder="Ex. : non, c'est ma première fois / oui, un atelier poterie…"
              value={v.experience}
              onChange={(e) => {
                setV({ ...v, experience: e.target.value });
                if (errors.experience) setErrors({ ...errors, experience: undefined });
              }}
              className={`${inputCls} resize-none`}
              style={inputStyle(errors.experience)}
            />
            {errors.experience && <p className="text-xs mt-1.5" style={{ color: '#c0392b' }}>{errors.experience}</p>}
            {sendError && (
              <p role="alert" className="mt-5 text-sm" style={{ color: '#c0392b' }}>
                Votre demande n'a pas pu être envoyée. Vérifiez votre connexion et réessayez.
              </p>
            )}
            <button
              type="submit"
              disabled={sending}
              className="group w-full mt-5 inline-flex items-center justify-center gap-3 py-5 text-white text-sm tracking-[0.2em] uppercase btn-hover disabled:opacity-60"
              style={{ background: C.brown }}
            >
              {sending ? 'Envoi en cours…' : v.acompte === 'infos' ? 'Envoyer ma demande' : 'Réserver ma place'} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
            <BackLink onClick={() => go(Math.max(1, step - 1))} />
          </div>
        )}
      </form>
    </div>
  );
};

/* Amène au formulaire et place le curseur dans le champ « Nom ». Le focus doit rester
   synchrone avec le clic : sinon l'iPhone n'ouvre pas le clavier. */
function openForm() {
  const name = document.getElementById('bk-name') as HTMLInputElement | null;
  if (name && !name.value) name.focus({ preventScroll: true });
  document.getElementById('booking-form')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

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
  const [atForm, setAtForm] = useState(false);
  const [atHero, setAtHero] = useState(true);
  const heroCta = useRef<HTMLDivElement>(null);
  // Barre de réservation mobile : masquée quand les boutons du hero ou le formulaire sont visibles
  const showFloat = !atForm && !atHero;

  useEffect(() => {
    const prevTitle = document.title;
    document.title = SEO.title;
    let meta = document.querySelector('meta[name="description"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    const prev = meta.getAttribute('content');
    meta.setAttribute('content', SEO.description);
    if (window.location.hash === '#reserver') openForm();
    // Page déjà affichée depuis le HTML : ne pas remonter une visiteuse qui a commencé à défiler
    else if (!document.querySelector('#root[data-prerendered]')) window.scrollTo(0, 0);
    document.getElementById('root')?.removeAttribute('data-prerendered');
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.('a[href="#reserver"]')) return;
      e.preventDefault();
      openForm();
    };
    document.addEventListener('click', onClick);
    const sec = document.getElementById('reserver');
    let obs: IntersectionObserver | undefined;
    if (sec && 'IntersectionObserver' in window) {
      obs = new IntersectionObserver(([en]) => setAtForm(en.isIntersecting), { threshold: 0.1 });
      obs.observe(sec);
    }
    let heroObs: IntersectionObserver | undefined;
    if (heroCta.current && 'IntersectionObserver' in window) {
      heroObs = new IntersectionObserver(([en]) => setAtHero(en.isIntersecting));
      heroObs.observe(heroCta.current);
    }
    return () => {
      document.removeEventListener('click', onClick);
      obs?.disconnect();
      heroObs?.disconnect();
      if (prevTitle !== SEO.title) document.title = prevTitle;
      if (created) meta?.remove();
      else if (prev) meta?.setAttribute('content', prev);
    };
  }, []);

  return (
    <div style={{ background: C.white, color: C.ink }}>
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative min-h-[100svh] flex items-end overflow-hidden" style={{ background: C.black }}>
        <div className="absolute inset-0">
          {MEDIA.heroVideo ? (
            <Media kind="video" src={MEDIA.heroVideo} poster={MEDIA.heroImage} label="Ambiance de l'atelier" autoPlay />
          ) : (
            <HeroSlideshow images={MEDIA.heroImages} />
          )}
        </div>
        <div
          className="absolute inset-0 md:hidden"
          style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.1) 22%, rgba(0,0,0,0.72) 50%, rgba(0,0,0,0.94) 100%)' }}
        />
        {/* Ordinateur : fond sombre à gauche, photo à droite qui se fond dans le noir */}
        <div
          className="absolute inset-y-0 right-0 hidden lg:block lg:w-[max(38%,min(46%,calc(100%-860px)))]"
          style={{ background: `linear-gradient(90deg, ${C.black} 0%, rgba(0,0,0,0.78) 12%, rgba(0,0,0,0.4) 28%, rgba(0,0,0,0.12) 48%, rgba(0,0,0,0) 65%)` }}
        />
        <div
          className="absolute inset-0 hidden md:block lg:hidden"
          style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.1) 100%), linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 30%)' }}
        />
        <div className="relative w-full px-6 md:px-12 lg:px-[170px] pt-[140px] pb-10 md:pt-[180px] md:pb-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-3 uppercase tracking-[0.2em] text-xs md:text-sm font-medium" style={{ color: HERO_ACCENT }}>
              <span className="w-8 h-px" style={{ background: HERO_ACCENT }} />
              Atelier bougies · {ATELIER.city}
            </span>
            <h1 className="font-serif text-white text-[min(10.6vw,2.9rem)] md:text-7xl lg:text-[5.25rem] leading-[1.03] mt-4 mb-5 md:mt-6 md:mb-6">
              Créez votre bouquet de{' '}
              <em style={{ color: HERO_ACCENT }}>bougies parfumées</em>
            </h1>
            <p className="text-white text-[17px] md:text-xl font-normal leading-relaxed max-w-xl">
              3 heures entre amies, tout est fourni. Vous fabriquez vos bougies en forme de fleurs et vous repartez avec votre bouquet.
            </p>
            <ul className="mt-5 space-y-2 text-white text-[15px] md:text-lg">
              <li className="flex items-center gap-3">
                <CalendarDays size={18} strokeWidth={1.6} className="shrink-0" style={{ color: HERO_ACCENT }} /> {ATELIER.nextDate || 'Week-end · samedi'}
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={18} strokeWidth={1.6} className="shrink-0" style={{ color: HERO_ACCENT }} /> {ATELIER.place.name}, {ATELIER.place.area}
              </li>
            </ul>
            <div ref={heroCta} className="mt-7 md:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4">
              <BookButton className="!px-6 sm:!px-10 !font-medium">Je réserve ma place</BookButton>
              <a
                href="#video"
                className="inline-flex items-center justify-center gap-3 px-10 py-4 border border-white/80 text-white text-sm font-medium tracking-[0.2em] uppercase hover:bg-white hover:text-[#8b6d4b] transition-colors"
              >
                <Play size={15} strokeWidth={1.6} /> Voir l'atelier
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Video ──────────────────────────────────────────────────────── */}
      <section id="video" className="px-6 md:px-12 lg:px-[170px] pt-14 pb-24 md:py-32" style={{ background: C.light }}>
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-12 lg:gap-24 items-center">
          <div className="w-full max-w-[340px] md:max-w-[380px] lg:max-w-none mx-auto aspect-[9/16] overflow-hidden bg-black shadow-[0_30px_80px_rgba(66,61,63,0.18)]">
            <AmbientVideo src={MEDIA.presentationVideo} poster={MEDIA.presentationPoster} label="Présentation de l'atelier" />
          </div>
          <div className="max-w-3xl mx-auto text-center lg:max-w-xl lg:mx-0 lg:text-left">
            <Eyebrow>En vidéo</Eyebrow>
            <h2 className="font-serif mt-5 mb-5" style={{ color: C.dark }}>Découvrez l'atelier</h2>
            <div className="space-y-4 font-light lg:text-lg leading-relaxed" style={{ color: C.gray }}>
              {PRESENTATION.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <div className="hidden lg:block mt-10">
              <BookButton />
            </div>
          </div>
        </div>
      </section>

      {/* ── Moments (carrousel continu) ────────────────────────────────── */}
      <section style={{ background: C.black }} className="text-white py-16 md:py-32 overflow-hidden">
        <div className="px-6 md:px-12 lg:px-[170px] grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-16 items-end mb-9 md:mb-16">
          <div>
            <Eyebrow light>Moments à l'atelier</Eyebrow>
            <h2 className="font-serif mt-5">
              Repartez avec <em style={{ color: C.warm }}>votre bouquet</em>
            </h2>
          </div>
          <p className="font-light text-white/75 text-[17px] leading-relaxed lg:pb-2">
            Des parfums, des rires et un bouquet de bougies fait de vos mains.
          </p>
        </div>
        <MarqueeRow
          items={Array.from({ length: 3 }, () => MEDIA.moments).flat()}
          h="h-[300px] md:h-[560px]"
          duration={60}
        />
        <div className="mt-9 md:mt-14 text-center px-6">
          <BookButton />
        </div>
      </section>

      {/* ── Programme ──────────────────────────────────────────────────── */}
      <section className="px-6 md:px-12 lg:px-[170px] py-14 md:py-24 lg:py-28">
        <div className="flex flex-col gap-8 lg:gap-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-24 lg:items-end">
            <div>
              <Eyebrow>Le programme</Eyebrow>
              <h2 className="font-serif mt-4 md:mt-5 [text-wrap:balance]" style={{ color: C.dark }}>
                Trois heures rien qu'à vous
              </h2>
            </div>
            <p className="font-light lg:text-lg leading-relaxed" style={{ color: C.gray }}>
              Du premier thé au bouquet fini, aucune expérience demandée.
            </p>
          </div>

          <ol className="grid grid-cols-1 lg:grid-cols-4 lg:gap-8">
            {DEROULE.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative flex lg:block gap-4 md:gap-6 pb-5 md:pb-8 last:pb-0 lg:pb-0 lg:pt-6 lg:border-t border-[#8b6d4b]/25">
                {i < DEROULE.length - 1 && (
                  <span className="lg:hidden absolute left-[19px] md:left-[23px] top-10 md:top-12 bottom-0 w-px" style={{ background: 'rgba(139,109,75,0.25)' }} />
                )}
                <span
                  className="relative z-10 w-10 h-10 md:w-12 md:h-12 shrink-0 rounded-full flex lg:hidden items-center justify-center"
                  style={{ background: 'rgba(139,109,75,0.1)', color: C.brown }}
                >
                  <Icon size={20} strokeWidth={1.4} />
                </span>
                <div className="md:pt-1 lg:pt-0">
                  <h4 className="font-serif text-lg md:text-xl mb-0.5 md:mb-1 lg:mb-2" style={{ color: C.dark }}>{title}</h4>
                  <p className="text-[15px] lg:text-base font-light" style={{ color: C.gray }}>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Inclus ─────────────────────────────────────────────────────── */}
      <section style={{ background: C.black }} className="text-white px-6 md:px-12 lg:px-[170px] py-14 md:py-24 lg:py-28">
        <Eyebrow light>Tout est inclus</Eyebrow>
        <h2 className="font-serif mt-4 md:mt-5 [text-wrap:balance]">Vous venez les mains vides</h2>
        <div className="mt-8 lg:mt-14 grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-5 lg:gap-6">
          {MEDIA.included.map(({ src, caption, alt }, i) => (
            <figure key={src} className={i === 0 ? 'col-span-2 lg:col-span-1' : ''}>
              <img
                srcSet={srcSetFor(src)}
                sizes={i === 0 ? '(min-width: 1024px) 33vw, 100vw' : '(min-width: 1024px) 33vw, 50vw'}
                src={src}
                alt={alt}
                loading="lazy"
                decoding="async"
                className={`w-full object-cover lg:aspect-[4/5] ${i === 0 ? 'aspect-[4/3] object-[50%_60%]' : 'aspect-[4/5]'}`}
              />
              <figcaption className="mt-2 lg:mt-3 text-[11px] lg:text-xs font-medium uppercase tracking-[0.2em]" style={{ color: HERO_ACCENT }}>{caption}</figcaption>
            </figure>
          ))}
        </div>
        <ul className="mt-9 lg:mt-14 grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-8">
          {INCLUS.map((item) => (
            <li key={item} className="flex items-start gap-4">
              <span className="mt-1 w-6 h-6 shrink-0 rounded-full flex items-center justify-center" style={{ background: C.brown }}>
                <Check size={13} />
              </span>
              <span className="font-light text-white/85 text-[17px]">{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 md:mt-10 lg:mt-14 lg:text-center">
          <BookButton />
        </div>
      </section>

      {/* ── Galerie ────────────────────────────────────────────────────── */}
      <section id="galerie" className="px-6 md:px-12 lg:px-[170px] py-24 md:py-32 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <Eyebrow>Galerie</Eyebrow>
            <h2 className="font-serif mt-5" style={{ color: C.dark }}>L'ambiance de l'atelier</h2>
          </div>
          <a href="https://instagram.com/zethnika" target="_blank" rel="noopener noreferrer" className="text-sm tracking-[0.15em] uppercase link-hover" style={{ color: C.brown }}>
            Plus sur Instagram →
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {MEDIA.gallery.map((src, i) => (
            <div key={i} className="overflow-hidden aspect-square">
              <Media kind="image" src={src} label={`Atelier Zethnika ${i + 1}`} sizes="(min-width: 768px) 33vw, 50vw" />
            </div>
          ))}
        </div>
      </section>

      {/* ── Booking ────────────────────────────────────────────────────── */}
      <section id="reserver" className="px-6 md:px-12 lg:px-[170px] pt-14 pb-20 md:py-32 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto mb-8 md:mb-14">
          <Eyebrow>Réservation</Eyebrow>
          <h2 className="font-serif mt-5 mb-5" style={{ color: C.dark }}>Réservez votre place</h2>
          <p className="font-light" style={{ color: C.gray }}>
            Remplissez le formulaire : nous vous recontactons pour confirmer votre place.
          </p>
        </div>
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 shadow-[0_30px_80px_rgba(66,61,63,0.12)]">
          <aside className="lg:col-span-2 flex flex-col" style={{ background: C.black, color: C.white }}>
            <div className="aspect-[4/3] lg:aspect-auto lg:h-64">
              <Media kind="image" src={MEDIA.bookingImage} label="Bouquet terminé" tone="dark" sizes="(min-width: 1024px) 460px, 100vw" />
            </div>
            <ul className="p-8 md:p-10 space-y-6 flex-1">
              <li className="flex gap-4">
                <CalendarDays size={20} strokeWidth={1.4} style={{ color: C.warm }} className="shrink-0 mt-0.5" />
                <div>
                  <b className="block font-medium text-sm uppercase tracking-[0.15em] mb-1">Quand</b>
                  <span className="font-light text-white/80">{ATELIER.nextDate || 'Le week-end, samedi'}</span>
                </div>
              </li>
              <li className="flex gap-4">
                <MapPin size={20} strokeWidth={1.4} style={{ color: C.warm }} className="shrink-0 mt-0.5" />
                <div>
                  <b className="block font-medium text-sm uppercase tracking-[0.15em] mb-1">Lieu</b>
                  <span className="block font-light text-white/80">{ATELIER.place.name}</span>
                  <span className="block font-light text-white/80">{ATELIER.place.address}</span>
                  <small className="block font-light text-white/60 mt-1">{ATELIER.place.near}</small>
                  <a href={ATELIER.place.map} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-sm underline underline-offset-4" style={{ color: HERO_ACCENT }}>
                    Voir sur la carte
                  </a>
                </div>
              </li>
              <li className="flex gap-4">
                <Sparkles size={20} strokeWidth={1.4} style={{ color: C.warm }} className="shrink-0 mt-0.5" />
                <div>
                  <b className="block font-medium text-sm uppercase tracking-[0.15em] mb-1">Prix</b>
                  <span className="font-light text-white/80">1 personne : 400 DH<br />2 personnes : 750 DH</span>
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
            </ul>
          </aside>
          <div className="order-first lg:order-none lg:col-span-3 px-6 py-8 md:p-12" style={{ background: C.white }}>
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
              Tout est clair ? Remplissez le formulaire, on vous recontacte vite.
            </p>
            <BookButton />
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
        <h2 className="font-serif mb-6">Votre prochaine sortie sent bon la bougie parfumée</h2>
        <p className="font-light text-white/85 max-w-xl mx-auto mb-10">
          Réservez votre place, venez avec vos amies, repartez avec votre bouquet.
        </p>
        <a
          href="#reserver"
          className="inline-flex items-center gap-3 px-12 py-5 text-sm tracking-[0.2em] uppercase btn-hover"
          style={{ background: C.white, color: C.brown }}
        >
          Je crée mon bouquet <ArrowRight size={16} />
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
        Je veux réserver ma place
      </a>
    </div>
  );
};

export default Reservation;
