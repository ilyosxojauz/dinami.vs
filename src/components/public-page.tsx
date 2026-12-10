import {Aperture, ArrowDown, ArrowRight, ArrowUpRight, AudioLines, Camera, Check, Clapperboard, Film, Minus, PackageCheck, Plus, Scissors} from 'lucide-react';
import {getLocale, getTranslations} from 'next-intl/server';
import type {ReactNode} from 'react';
import type {FaqId} from '@/data/faq';
import {publicRoutes, type PublicPage} from '@/data/routes';
import {sceneForPage, timelineScenes, viewfinder, type TimelineScene} from '@/data/viewfinder';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/locales';
import {messages} from '@/i18n/messages';
import {getPublicStudio, type PublicPrice, type PublicStudio} from '@/server/db/content';
import {BootIntro} from './boot-intro';
import {ProjectBrief} from './project-brief';
import {ReelViewer} from './reel-viewer';
import {ViewfinderEmblem} from './viewfinder-emblem';

type Translator = Awaited<ReturnType<typeof getTranslations<never>>>;
type StudioProps = {t: Translator; studio: PublicStudio; locale: Locale};
type VideoPrice = Extract<PublicPrice, {kind: 'video'}>;

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2
});
const tiers: Record<number, 'tierStart' | 'tierGrowth' | 'tierScale' | undefined> = {
  1: 'tierStart', 3: 'tierGrowth', 10: 'tierScale'
};
const stageIcons = {ideas: Clapperboard, shooting: Camera, editing: Scissors};
const stepLabels = {ideas: 'stepOne', shooting: 'stepTwo', editing: 'stepThree'} as const;

function sceneNumber(scene: TimelineScene) {
  return `/0${timelineScenes.indexOf(scene) + 1}`;
}

function offerName(t: Translator, offer: PublicPrice) {
  return offer.name || (offer.kind === 'video' ? t('ui.video', {count: offer.quantity}) : t('ui.instagramAd'));
}

function SceneLabel({scene, children}: {scene: TimelineScene; children?: ReactNode}) {
  return <p className="hud-eyebrow"><span>{sceneNumber(scene)}</span>{children && <span>{children}</span>}</p>;
}

function Scene({scene, title, aside, children}: {
  scene: TimelineScene; title: ReactNode; aside?: ReactNode; children: ReactNode;
}) {
  return (
    <section id={scene} tabIndex={-1} className={`hud-scene hud-scene--${scene}`} aria-labelledby={`title-${scene}`}>
      <div className="hud-container">
        <div className="hud-section-heading" data-hud-reveal>
          <div><SceneLabel scene={scene} /><h2 id={`title-${scene}`}>{title}</h2></div>
          {aside}
        </div>
        {children}
      </div>
    </section>
  );
}

function StudioMetrics({t, studio}: StudioProps) {
  const metrics = [
    {value: studio.experienceYears, label: t('ui.experience')},
    {value: `${studio.brandsServed.minimum}${studio.brandsServed.more ? '+' : ''}`, label: t('ui.brands')},
    {value: studio.team.total, label: t('ui.team')}
  ];
  return (
    <dl className="hud-metrics">
      {metrics.map(({value, label}) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

function Hero(props: StudioProps) {
  const {t, studio, locale} = props;
  const heading = t('ui.homeTitle');
  const customTitle = heading !== messages[locale].ui.homeTitle;

  return (
    <section className="hud-hero" id="start" tabIndex={-1} aria-labelledby="home-title">
      <div className="hud-container hud-hero-inner">
        <div className="hud-hero-copy">
          <SceneLabel scene="start">{t('ui.production')} <i>•</i> {t('hud.city')}</SceneLabel>
          <h1 id="home-title" className={customTitle ? 'hud-hero-custom' : undefined}>
            {customTitle ? heading : <>
              <span className="hud-title-line"><span>{t('hud.heroLead')}</span></span>
              <span className="hud-title-line"><span className="hud-hero-middle">{t('hud.heroMiddle')}</span></span>
              <span className="hud-title-line"><span className="hud-hero-accent">{t('hud.heroEnd')}</span></span>
            </>}
          </h1>
          <p className="hud-hero-tags"><span aria-hidden="true">&gt;</span> {t('hud.heroTags')}</p>
          <p className="hud-hero-summary">{t('ui.summary')}</p>
          <div className="hud-button-row">
            <a className="hud-button" href="#work">{t('ui.viewWorks')} <ArrowUpRight size={17} aria-hidden="true" /></a>
            <a className="hud-button hud-button--secondary" href="#pricing"><AudioLines size={16} aria-hidden="true" />{t('hud.packages')}</a>
          </div>
          <StudioMetrics {...props} />
        </div>
        <div className="hud-hero-monitor">
          <div className="hud-monitor-meta">
            <div className="hud-monitor-status"><strong className="hud-record"><i />REC</strong><span>&gt; {t('hud.editStatus')}</span></div>
            <div className="hud-coordinates">{viewfinder.coordinates.map(value => <span key={value}>{value}</span>)}<span>{t('hud.city')}</span></div>
          </div>
          <ViewfinderEmblem />
          <div className="hud-monitor-meta hud-monitor-meta--bottom">
            <span className="hud-monitor-formats">{viewfinder.formats.join(' · ')}</span>
            <div className="hud-monitor-clips">
              <span>{t('hud.reels')} <b>{String(studio.portfolio.length).padStart(2, '0')}</b></span>
              <span className="hud-barcode" aria-hidden="true">{Array.from({length: 13}, (_, index) => <i key={index} />)}</span>
              <span aria-hidden="true">DVS / SCN 01</span>
            </div>
          </div>
        </div>
        <a className="hud-next-scene" href="#work"><ArrowDown size={15} aria-hidden="true" /> {sceneNumber('work')} {t('hud.scenes.work')}</a>
      </div>
    </section>
  );
}

function EditStrip({t}: {t: Translator}) {
  return (
    <div className="hud-edit-strip" aria-hidden="true">
      <div className="hud-edit-strip-track">
        {[0, 1, 2, 3].map(group => (
          <div className="hud-edit-strip-group" key={group}>
            {(['works', 'services', 'process', 'pricing', 'about', 'contact'] as const).map(page => (
              <span key={page}>{t(`nav.${page}`)}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Pricing({t, studio}: StudioProps) {
  const packages = studio.prices.filter(offer => offer.kind === 'video');
  const ads = studio.prices.filter(offer => offer.kind === 'instagram');
  if (!studio.prices.length) return <p>{t('ui.noPublishedItems')}</p>;

  function packageFeatures(offer: VideoPrice) {
    return [
      t('ui.video', {count: offer.quantity}),
      t('hud.heroTags'),
      studio.ownsEquipment && t('ui.equipment'),
      t('hud.timing')
    ].filter(Boolean);
  }

  return (
    <>
      {packages.length > 0 && <ul className="hud-pricing-grid">
        {packages.map((offer, index) => {
          const tier = tiers[offer.quantity];
          const featured = offer.quantity === 3;
          return (
            <li className={`hud-price-card${featured ? ' hud-price-card--featured' : ''}`} key={offer.id} data-hud-reveal>
              <div className="hud-price-index"><span>PKG_{String(index + 1).padStart(2, '0')}</span>{featured && <strong>{t('hud.featured')}</strong>}</div>
              <h3>{offer.name || (tier ? t(`hud.${tier}`) : offerName(t, offer))}</h3>
              <p className="hud-price">{usd.format(offer.amount)} <span>{studio.currency}</span></p>
              {offer.description && <p>{offer.description}</p>}
              <ul>{packageFeatures(offer).map(feature => <li key={String(feature)}><Check size={14} aria-hidden="true" />{feature}</li>)}</ul>
              <Link className="hud-button" href={{pathname: '/contact', query: {offer: offer.id}}}>
                {t('hud.chooseOffer')} <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>}
      {ads.map(offer => (
        <div className="hud-ad" key={offer.id}>
          <div><h3>{offerName(t, offer)}</h3><p>{offer.description || t('ui.adSummary')}</p></div>
          <p className="hud-price">{usd.format(offer.amount)}</p>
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
    return {
      id: stage, name: name === messages[locale].stages[stage].title ? t(`hud.${stepLabels[stage]}`) : name,
      description: t(`stages.${stage}.description`), Icon: stageIcons[stage]
    };
  });
  return (
    <ol className="hud-process">
      {[...stages, {id: 'delivery', name: t('hud.stepFour'), description: t('hud.delivery'), Icon: PackageCheck}]
        .map(({id, name, description, Icon}, index) => (
          <li key={id} className="hud-process-card" data-hud-reveal>
            <div><span>A{index + 1} / 0{index + 1}</span><Icon size={18} aria-hidden="true" /></div>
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
    <div className="hud-faq">
      {studio.faqIds.map(id => {
        const entry = entries[id];
        if (!entry) return null;
        const answer = studio.faqAnswers[id] ?? entry.answer;
        return (
          <details key={id} name="studio-faq" data-hud-reveal>
            <summary>{entry.question}<Plus size={17} aria-hidden="true" /><Minus size={17} aria-hidden="true" /></summary>
            <div className="hud-faq-answer">
              {typeof answer === 'string' ? <p>{answer}</p> : answer}
              {entry.page && <Link href={publicRoutes[entry.page]}>{entry.link} <ArrowRight size={14} aria-hidden="true" /></Link>}
            </div>
          </details>
        );
      })}
    </div>
  );
}

function Brief({t, studio, selectedOffer}: StudioProps & {selectedOffer?: string}) {
  const offers = studio.prices.map(offer => ({
    value: offer.id,
    label: `${offerName(t, offer)} · ${usd.format(offer.amount)}`
  }));
  const amounts = [...new Set(studio.prices.filter(offer => offer.kind === 'video').map(offer => offer.amount))]
    .sort((a, b) => a - b);
  const budgets = amounts.map((amount, index) => {
    const next = amounts[index + 1];
    return next === undefined ? `${usd.format(amount)}+` : `${usd.format(amount)} – <${usd.format(next)}`;
  });

  return (
    <div className="hud-contact">
      <div className="hud-contact-intro">
        <p>{t('hud.formIntro')}</p>
        <a href={studio.instagramUrl} target="_blank" rel="noopener noreferrer">
          {studio.instagramHandle} <ArrowUpRight size={17} aria-hidden="true" />
          <span className="sr-only"> ({t('ui.externalTab')})</span>
        </a>
        <h3>{t('ui.brief')}</h3>
        <ul>
          {[t('ui.briefGoal'), t('ui.briefCount'), t('ui.briefReferences')].map(item => (
            <li key={item}><Check size={14} aria-hidden="true" />{item}</li>
          ))}
        </ul>
      </div>
      <ProjectBrief instagram={studio.instagramUrl} budgets={budgets} offers={offers}
        selectedOffer={offers.find(offer => offer.value === selectedOffer)?.value} />
    </div>
  );
}

function Equipment({t, studio}: StudioProps) {
  return studio.ownsEquipment && (
    <div className="hud-equipment">
      <Aperture size={25} aria-hidden="true" />
      <div><h3>{t('ui.equipment')}</h3><p>{t('ui.equipmentDetails')}</p></div>
    </div>
  );
}

function Services({t, studio}: StudioProps) {
  return (
    <>
      {studio.services.length ? <ul className="hud-services">
        {studio.services.map(({id, title, description}) => {
          const Icon = Object.hasOwn(stageIcons, id) ? stageIcons[id as keyof typeof stageIcons] : Film;
          return <li key={id} data-hud-reveal><Icon size={21} aria-hidden="true" /><h3>{title}</h3><p>{description}</p></li>;
        })}
      </ul> : <p>{t('ui.noPublishedItems')}</p>}
    </>
  );
}

function About(props: StudioProps) {
  const {t, studio} = props;
  const team = [
    {label: t('ui.cameraOperators'), count: studio.team.cameraOperators},
    {label: t('ui.editors'), count: studio.team.editors},
    {label: t('ui.manager'), count: studio.team.managers}
  ];
  return (
    <>
      <StudioMetrics {...props} />
      <h2 className="hud-team-heading">{t('ui.teamTitle')}</h2>
      <ul className="hud-services">
        {team.map(({label, count}) => <li key={label}><strong>{count}</strong><h3>{label}</h3></li>)}
      </ul>
      <Equipment {...props} />
    </>
  );
}

function Home(props: StudioProps) {
  const {t, studio} = props;
  return (
    <>
      <BootIntro brand={studio.name} skip={t('ui.bootSkip')} initializing={t('ui.bootInitializing')} />
      <Hero {...props} />
      <EditStrip t={t} />
      <Scene scene="work" title={<>{t('hud.workFirst')} <span>{t('hud.workSecond')}</span></>}
        aside={<div className="hud-work-callout"><strong>{t('hud.workCallout')}</strong><p>{t('hud.workDetail')}</p></div>}>
        <ReelViewer reels={studio.portfolio.slice(0, viewfinder.homeReels)} />
        {studio.portfolio.length > viewfinder.homeReels && (
          <Link className="hud-button hud-button--secondary hud-section-link" href="/works">
            {t('ui.allWorks')} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      </Scene>
      <Scene scene="pricing" title={t('hud.packages')}><Pricing {...props} /></Scene>
      <Scene scene="process" title={t('nav.process')}><Process {...props} /></Scene>
      <Scene scene="faq" title={t('pages.faq.title')}><Faq {...props} /></Scene>
      <Scene scene="brief" title={t('hud.shoot')}><Brief {...props} /></Scene>
      <Scene scene="studio" title={t('hud.studioTitle')}>
        <Services {...props} />
        <Equipment {...props} />
        <div className="hud-button-row hud-section-link">
          <Link className="hud-button hud-button--secondary" href="/services">{t('ui.viewServices')} <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link className="hud-button hud-button--secondary" href="/about">{t('ui.viewAbout')} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </Scene>
    </>
  );
}

function SectionContent({page, selectedOffer, ...props}: StudioProps & {
  page: Exclude<PublicPage, 'home'>; selectedOffer?: string;
}) {
  switch (page) {
    case 'works': return <ReelViewer reels={props.studio.portfolio} />;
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

  const scene = sceneForPage[page];
  return (
    <section className={`hud-scene hud-page hud-scene--${scene}`} aria-labelledby="page-title">
      <div className="hud-container">
        <header className="hud-page-heading">
          <SceneLabel scene={scene}>{t(`nav.${page}`)}</SceneLabel>
          <h1 id="page-title">{t(`pages.${page}.title`)}</h1>
          <p>{t(`pages.${page}.intro`)}</p>
        </header>
        <SectionContent page={page} {...props} selectedOffer={selectedOffer} />
        {page !== 'contact' && <Link className="hud-button hud-section-link" href="/contact">
          {t('ui.contact')} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>}
      </div>
    </section>
  );
}
