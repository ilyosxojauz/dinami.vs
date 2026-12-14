import Image from 'next/image';
import {Aperture, ArrowRight, ArrowUpRight, Check, Clapperboard, Lightbulb, Plus, Send} from 'lucide-react';
import {getLocale, getTranslations} from 'next-intl/server';
import type {CSSProperties, ReactNode} from 'react';
import type {FaqId} from '@/data/faq';
import {publicRoutes, type PublicPage} from '@/data/routes';
import {viewfinder} from '@/data/viewfinder';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/locales';
import {messages} from '@/i18n/messages';
import {getPublicStudio, type PublicPrice, type PublicStudio} from '@/server/db/content';
import {PricingCarousel} from './pricing-carousel';
import {ProjectBrief} from './project-brief';
import {ReelViewer} from './reel-viewer';
import {ViewfinderEmblem} from './viewfinder-emblem';

type Translator = Awaited<ReturnType<typeof getTranslations<never>>>;
type StudioProps = {t: Translator; studio: PublicStudio; locale: Locale};

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2
});
const tiers: Record<number, 'tierStart' | 'tierGrowth' | 'tierScale' | undefined> = {
  1: 'tierStart', 3: 'tierGrowth', 10: 'tierScale'
};
const productionSteps = {
  ideas: {label: 'idea', icon: Lightbulb},
  shooting: {label: 'shoot', icon: Aperture},
  editing: {label: 'edit', icon: Clapperboard}
} as const;

function offerName(t: Translator, offer: PublicPrice) {
  return offer.name || (offer.kind === 'video' ? t('ui.video', {count: offer.quantity}) : t('ui.instagramAd'));
}

function packageName(t: Translator, offer: Extract<PublicPrice, {kind: 'video'}>) {
  const tier = tiers[offer.quantity];
  return offer.name || (tier ? t(`hud.${tier}`) : offerName(t, offer));
}

function Action({page, children, secondary = false}: {page: PublicPage; children: ReactNode; secondary?: boolean}) {
  return <Link href={publicRoutes[page]} className={secondary ? 'hud-button hud-button--secondary' : 'hud-button'}>
    {children} <ArrowUpRight size={17} aria-hidden="true" />
  </Link>;
}

function Section({id, tag, title, intro, aside, className = '', children}: {
  id: string; tag?: string; title: string; intro?: string; aside?: ReactNode; className?: string; children: ReactNode;
}) {
  return (
    <section id={id} className={`studio-section ${className}`} aria-labelledby={`title-${id}`}>
      <div className="studio-container">
        <header className="studio-section-heading">
          <div>
            {tag && <span className="hud-eyebrow">{tag}</span>}
            <h2 id={`title-${id}`} data-depth-reveal="heading">{title}</h2>
            {intro && <p>{intro}</p>}
          </div>
          {aside}
        </header>
        {children}
      </div>
    </section>
  );
}

function StudioMetrics({t, studio}: StudioProps) {
  const metrics = [
    {value: studio.experienceYears, label: t('ui.experience')},
    {value: brandCount(studio), label: t('viewfinder.brands')},
    {value: studio.team.total, label: t('ui.team')}
  ];
  return (
    <dl className="studio-metrics">
      {metrics.map(({value, label}) => (
        <div key={label}>
          <dt>{label}</dt><dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function brandCount(studio: PublicStudio) {
  return `${studio.brandsServed.minimum}${studio.brandsServed.more ? '+' : ''}`;
}

function Hero(props: StudioProps) {
  const {t, studio, locale} = props;
  const title = t('ui.homeTitle');
  const label = t('ui.production');
  return (
    <section className="studio-hero" id="start" aria-labelledby="home-title">
      <div className="studio-container studio-hero-inner">
        <div className="studio-hero-copy" data-depth-surface="title">
          <p className="hud-eyebrow"><span aria-hidden="true">— /01</span> · {label === messages[locale].ui.production
            ? t('studio.videoProduction') : label} · {t('hud.city')}</p>
          <h1 id="home-title">{title !== messages[locale].ui.homeTitle ? <span className="hud-title-lead">{title}</span> : <>
            <span className="hud-title-lead">{t('viewfinder.heroLead')}</span>
            <span className="hud-title-middle">{t('viewfinder.heroMiddle')}</span>
            <span className="hud-title-accent">{t('viewfinder.heroEnd')}</span>
          </>}</h1>
          <p className="hud-hero-formats">&gt; {t('viewfinder.formats')}</p>
          <p className="hud-hero-summary">{t('ui.summary')}</p>
          <div className="hud-button-row">
            <a className="hud-button" href="#work">{t('viewfinder.explore')} <ArrowUpRight size={15} aria-hidden="true" /></a>
            <a className="hud-button hud-button--secondary" href="#brief">{t('ui.contact')} <ArrowRight size={15} aria-hidden="true" /></a>
          </div>
          <StudioMetrics {...props} />
          <span className="hud-barcode" aria-hidden="true" />
        </div>
        <div className="hud-hero-monitor">
          <div className="hud-monitor-meta">
            <div><span className="hud-record"><i aria-hidden="true" />REC</span><span>&gt; {t('viewfinder.rendering')}… 100%</span></div>
            <div><span>{viewfinder.coordinates.join(' / ')}</span><span>{t('hud.city')}</span></div>
          </div>
          <div className="hud-camera-field">
            <ViewfinderEmblem brand={studio.name} />
            <div className="hud-camera-subject" aria-hidden="true">
              <Image src="/visuals/hero-camera.webp" alt="" width={1200} height={800} unoptimized preload />
            </div>
            <span className="hud-camera-focus-frame" aria-hidden="true" />
          </div>
          <div className="hud-monitor-meta hud-monitor-meta--bottom">
            <span className="hud-monitor-formats">{viewfinder.formats.join(' / ')}</span>
            <div>
              <span>Reels_ {String(studio.portfolio.length).padStart(2, '0')}</span>
              <span>{t('viewfinder.brands')}_ {brandCount(studio)}</span>
              <span>{t('viewfinder.status')}_ <b>{t('viewfinder.open')}</b></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Marquee({t, studio}: StudioProps) {
  const labels = [...studio.services.map(service => service.title), t('studio.videoProduction')];
  return (
    <div className="studio-marquee" aria-hidden="true">
      <div className="studio-container studio-marquee-group">
        {labels.map((label, index) => <span key={index}>{label}</span>)}
      </div>
    </div>
  );
}

function Pricing({t, studio}: StudioProps) {
  const packages = studio.prices.filter(offer => offer.kind === 'video');
  const ads = studio.prices.filter(offer => offer.kind === 'instagram');
  if (!studio.prices.length) return <p>{t('ui.noPublishedItems')}</p>;

  return (
    <>
      {packages.length > 0 && <PricingCarousel label={t('ui.videoOffers')}
        previous={t('studio.previousPackage')} next={t('studio.nextPackage')}
        initialIndex={Math.max(0, packages.findIndex(offer => offer.quantity === 3))}
        slides={packages.map(offer => {
          const featured = offer.quantity === 3;
          const name = packageName(t, offer);
          const features = [t('ui.video', {count: offer.quantity}), t('hud.heroTags'),
            ...(studio.ownsEquipment ? [t('ui.equipment')] : []), t('hud.timing')];
          return {id: offer.id, label: name, content: (
            <>
              <div className="studio-price-heading">
                <h3>{name}</h3>
                {featured && <span>{t('studio.recommended')}</span>}
              </div>
              <p className="studio-price">{usd.format(offer.amount)} <small>{studio.currency}</small></p>
              {offer.description && <p className="studio-price-description">{offer.description}</p>}
              <ul>{features.map(feature => <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>)}</ul>
              <Link className="hud-button" href={{pathname: '/contact', query: {offer: offer.id}}}>
                {t('hud.chooseOffer')} <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </>
          )};
        })} />}
      {ads.map(offer => (
        <div className="studio-ad" key={offer.id} data-reveal>
          <div><h3>{offerName(t, offer)}</h3><p>{offer.description || t('ui.adSummary')}</p></div>
          <p className="studio-price">{usd.format(offer.amount)}</p>
          <Link className="hud-button hud-button--secondary" href={{pathname: '/contact', query: {offer: offer.id}}}>
            {t('hud.requestOffer')} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ))}
    </>
  );
}

function Process({t, studio, locale}: StudioProps) {
  const stages = studio.productionStages.map(stage => {
    const name = t(`stages.${stage}.title`);
    const {label, icon} = productionSteps[stage];
    return {
      id: stage, icon, name: name === messages[locale].stages[stage].title ? t(`viewfinder.${label}`) : name,
      description: t(`stages.${stage}.description`)
    };
  });
  return (
    <ol className="studio-process">
      {[...stages, {id: 'delivery', icon: Send, name: t('hud.stepFour'), description: t('hud.delivery')}]
        .map(({id, name, description, icon: Icon}, index) => (
          <li key={id} data-depth-reveal="panel" style={{'--reveal-delay': `${index * 55}ms`} as CSSProperties}>
            <div className="hud-process-index">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h3>{name}</h3><p>{description}</p>
          </li>
        ))}
    </ol>
  );
}

function Faq({t, studio}: StudioProps) {
  const packages = studio.prices.filter(price => price.kind === 'video');
  const ad = studio.prices.find(price => price.kind === 'instagram');
  type Entry = {question: string; answer: ReactNode; page?: PublicPage; link?: string};
  const entries: Record<FaqId, Entry | null> = {
    production: {question: t('ui.productionQuestion'), answer: t('ui.summary'), page: 'process', link: t('ui.viewProcess')},
    equipment: studio.ownsEquipment ? {question: t('ui.equipmentQuestion'), answer: t('ui.equipmentDetails')} : null,
    pricing: {
      question: t('ui.pricingQuestion'),
      answer: packages.length ? <ul>{packages.map(offer => (
        <li key={offer.id}>{offerName(t, offer)} · {usd.format(offer.amount)}</li>
      ))}</ul> : t('ui.noPublishedItems'),
      page: 'pricing', link: t('ui.viewPricing')
    },
    advertising: ad ? {question: t('ui.adsQuestion'), answer: t('ui.adsAnswer', {price: usd.format(ad.amount)})} : null,
    contact: {question: t('ui.contactQuestion'), answer: t('ui.contactAnswer'), page: 'contact', link: t('nav.contact')}
  };

  return (
    <div className="studio-faq">
      {studio.faqIds.map(id => {
        const entry = entries[id];
        if (!entry) return null;
        const answer = studio.faqAnswers[id] ?? entry.answer;
        return (
          <details key={id} name="studio-faq" data-reveal>
            <summary>{entry.question}<span><Plus size={19} aria-hidden="true" /></span></summary>
            <div className="studio-faq-answer">
              {typeof answer === 'string' ? <p>{answer}</p> : answer}
              {entry.page && <Link href={publicRoutes[entry.page]}>{entry.link} <ArrowRight size={14} aria-hidden="true" /></Link>}
            </div>
          </details>
        );
      })}
    </div>
  );
}

function Instagram({t, studio, children, button = false}: StudioProps & {children: ReactNode; button?: boolean}) {
  return <a className={button ? 'hud-button hud-button--secondary' : 'studio-text-link'}
    href={studio.instagramUrl} target="_blank" rel="noopener noreferrer">
    {children} <ArrowUpRight size={17} aria-hidden="true" />
    <span className="sr-only"> ({t('ui.externalTab')})</span>
  </a>;
}

function Brief({selectedOffer, ...props}: StudioProps & {selectedOffer?: string}) {
  const {t, studio} = props;
  const offers = studio.prices.map(offer => ({
    value: offer.id,
    label: offer.kind === 'video'
      ? `${packageName(t, offer)} · ${usd.format(offer.amount)}`
      : `${offerName(t, offer)} · ${usd.format(offer.amount)}`
  }));
  const preselected = offers.find(offer => offer.value === selectedOffer)?.value;
  const amounts = [...new Set(studio.prices.filter(offer => offer.kind === 'video').map(offer => offer.amount))]
    .sort((a, b) => a - b);
  const budgets = amounts.map((amount, index) => {
    const next = amounts[index + 1];
    return next === undefined ? `${usd.format(amount)}+` : `${usd.format(amount)} – <${usd.format(next)}`;
  });

  return (
    <div className="studio-brief">
      <div className="studio-brief-intro">
        <p>{t('hud.formIntro')}</p>
        <Instagram {...props}>{studio.instagramHandle}</Instagram>
        <h2>{t('ui.brief')}</h2>
        <ul>
          {[t('ui.briefGoal'), t('ui.briefCount'), t('ui.briefReferences')].map(item => (
            <li key={item}><Check size={16} aria-hidden="true" />{item}</li>
          ))}
        </ul>
      </div>
      <ProjectBrief key={preselected} instagram={studio.instagramUrl} budgets={budgets} offers={offers} selectedOffer={preselected} />
    </div>
  );
}

function Equipment({t, studio}: StudioProps) {
  return studio.ownsEquipment && (
    <div className="studio-equipment" data-reveal>
      <Aperture size={26} aria-hidden="true" />
      <div><h3>{t('ui.equipment')}</h3><p>{t('ui.equipmentDetails')}</p></div>
    </div>
  );
}

function Services({t, studio}: StudioProps) {
  return studio.services.length ? (
    <ul className="studio-services">
      {studio.services.map(({id, title, description}) => (
        <li key={id} data-reveal><h3>{title}</h3><p>{description}</p></li>
      ))}
    </ul>
  ) : <p>{t('ui.noPublishedItems')}</p>;
}

function About(props: StudioProps & {home?: boolean}) {
  const {t, studio, home} = props;
  const team = [
    {label: t('ui.cameraOperators'), count: studio.team.cameraOperators},
    {label: t('ui.editors'), count: studio.team.editors},
    {label: t('ui.manager'), count: studio.team.managers}
  ];
  return (
    <div className="studio-about">
      {!home && <div className="studio-about-panel" data-reveal>
        <p>{studio.name}</p>
        <StudioMetrics {...props} />
      </div>}
      <div className="studio-about-copy" data-reveal>
        <h2>{t('ui.teamTitle')}</h2>
        <ul>
          {team.map(({label, count}) => <li key={label}><strong>{count}</strong>{label}</li>)}
        </ul>
        <Equipment {...props} />
        {home && <Action page="about" secondary>{t('ui.viewAbout')}</Action>}
      </div>
    </div>
  );
}

function Home(props: StudioProps) {
  const {t, studio} = props;
  const hasReels = studio.portfolio.length > 0;
  return (
    <>
      <Hero {...props} />
      <Section id="work" title={t('ui.featured')}
        aside={hasReels && <div className="hud-work-note"><p>{t('viewfinder.workNote')}</p></div>}>
        <div className="studio-featured-layout">
          <ReelViewer reels={studio.portfolio.slice(0, 3)} layout="featured" />
        </div>
        <div className="studio-page-action"><Action page="works" secondary>{t('ui.allWorks')}</Action></div>
      </Section>
      <Section id="reels" title={t('studio.reelsTitle')} className="studio-section-reels">
        <ReelViewer reels={studio.portfolio} />
      </Section>
      <Marquee {...props} />
      <Section id="services" tag={`/02 ${t('nav.services')}`} title={t('nav.services')} intro={t('pages.services.intro')}
        aside={<Action page="services" secondary>{t('ui.viewServices')}</Action>}>
        <Services {...props} />
      </Section>
      <Section id="pricing" title={t('hud.packages')} className="studio-section-alt">
        <Pricing {...props} />
      </Section>
      <Section id="process" tag={`/03 ${t('nav.process')}`} title={t('viewfinder.process')}
        aside={<Action page="process" secondary>{t('ui.viewProcess')}</Action>}><Process {...props} /></Section>
      <Section id="studio" title={t('nav.about')} intro={t('pages.about.intro')} className="studio-section-alt">
        <About {...props} home />
      </Section>
      <Section id="faq" title={t('pages.faq.title')}><Faq {...props} /></Section>
      <section className="studio-contact-cta" id="brief" aria-labelledby="brief-title">
        <div className="studio-container">
          <h2 id="brief-title" data-depth-reveal="heading">{t('ui.projectTitle')}</h2>
          <div className="hud-button-row">
            <Link href="/contact" className="hud-button">{t('ui.contact')} <ArrowRight size={16} aria-hidden="true" /></Link>
            <Instagram {...props} button>Instagram</Instagram>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionContent({page, selectedOffer, ...props}: StudioProps & {
  page: Exclude<PublicPage, 'home'>; selectedOffer?: string;
}) {
  switch (page) {
    case 'works': return <ReelViewer reels={props.studio.portfolio} layout="gallery" />;
    case 'pricing': return <Pricing {...props} />;
    case 'process': return <Process {...props} />;
    case 'faq': return <Faq {...props} />;
    case 'contact': return <Brief {...props} selectedOffer={selectedOffer} />;
    case 'services': return <><Services {...props} /><Equipment {...props} /></>;
    case 'about': return <About {...props} />;
  }
}

export async function PublicPageView({page, selectedOffer}: {page: PublicPage; selectedOffer?: string}) {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const studio = await getPublicStudio(locale);
  const props = {t, studio, locale};
  if (page === 'home') return <Home {...props} />;

  const intro = t(`pages.${page}.intro`);
  return (
    <section className="studio-section studio-page" aria-labelledby="page-title">
      <div className="studio-container">
        <header className="studio-page-heading">
          <h1 id="page-title" data-depth-reveal="heading">{t(`pages.${page}.title`)}</h1>
          <p>{page === 'works' && intro === messages[locale].pages.works.intro
            ? t('studio.worksIntro')
            : page === 'process' && intro === messages[locale].pages.process.intro
              ? t('studio.processIntro') : intro}</p>
        </header>
        <SectionContent page={page} {...props} selectedOffer={selectedOffer} />
        {page !== 'contact' && <div className="studio-page-action"><Action page="contact">{t('ui.contact')}</Action></div>}
      </div>
    </section>
  );
}
