import Link from 'next/link';
import {processStages, siteCopyFields, type SiteCopyField} from '@/data/editable-copy';
import {publicPages} from '@/data/routes';
import {locales, type Locale} from '@/i18n/locales';
import type {EditorData, PageRow, PriceRow, ReelRow, ServiceRow} from '@/server/cms/editor';
import {CoverInput, EditorForm, ReelUrlInput} from '../editor-form';

const languageLabels = {uz: 'Uzbek', ru: 'Russian', en: 'English'};

function Hidden({name, value}: {name: string; value: string}) {
  return <input type="hidden" name={name} value={value} />;
}

function Text({name, label, value, placeholder, required = false, max = 140, multiline = false}: {
  name: string; label: string; value?: string; placeholder?: string; required?: boolean; max?: number; multiline?: boolean;
}) {
  const props = {name, defaultValue: value, placeholder, required, maxLength: max};
  return <label>{label}{multiline ? <textarea {...props} rows={3} /> : <input {...props} />}</label>;
}

function Position({value, visible = true}: {value: number; visible?: boolean}) {
  return (
    <div className="cms-fields" key={`${value}:${visible}`}>
      <label>Display position<input name="position" type="number" required min={1} max={1000000} defaultValue={value} /></label>
      <label className="cms-check"><input name="visible" type="checkbox" defaultChecked={visible} /> Show on the website</label>
    </div>
  );
}

type Collection = Extract<EditorData, {section: 'portfolio' | 'pricing' | 'services'}>;
type Translations = Collection['translations'];

function LocalizedFields({translations, id, first = 'title', required = false}: {
  translations: Translations; id?: string; first?: 'title' | 'name'; required?: boolean;
}) {
  return (
    <div className="cms-languages">
      {locales.map(locale => {
        const copy = translations.find(row => row.id === id && row.locale === locale);
        return (
          <fieldset key={locale}>
            <legend>{languageLabels[locale]}</legend>
            <Text name={`${first}_${locale}`} label={first === 'title' ? 'Title' : 'Package name'} value={copy?.label} required={required} />
            <Text name={`description_${locale}`} label="Description" value={copy?.description} required={required}
              multiline max={3000} />
          </fieldset>
        );
      })}
    </div>
  );
}

function ArchiveForm({id, collection, archived = false}: {id: string; collection: 'portfolio' | 'services'; archived?: boolean}) {
  return (
    <EditorForm action="archive" label={archived ? 'Restore item' : 'Remove item'}>
      <Hidden name="id" value={id} />
      <Hidden name="collection" value={collection} />
      <Hidden name="operation" value={archived ? 'restore' : 'archive'} />
      {archived ? <Hidden name="confirm" value="on" /> : (
        <label className="cms-check"><input name="confirm" type="checkbox" required /> Confirm removal from the website. The item can be restored.</label>
      )}
    </EditorForm>
  );
}

function ReelForm({row, next, translations}: {row?: ReelRow; next: number; translations: Translations}) {
  return (
    <EditorForm action="portfolio" label={row ? 'Save Reel' : 'Add Reel'} reset={!row}>
      {row && <Hidden name="id" value={row.id} />}
      <ReelUrlInput key={row?.url ?? 'new-reel'} initial={row?.url} />
      <Position value={row ? row.sort_order + 1 : next} visible={row ? Boolean(row.visible) : true} />
      <CoverInput key={row?.cover_key ?? 'empty-cover'} current={row?.cover_key ? '/admin/covers/' + row.cover_key : undefined} />
      <LocalizedFields translations={translations} id={row?.id} />
    </EditorForm>
  );
}

function ServiceForm({row, next, translations}: {row?: ServiceRow; next: number; translations: Translations}) {
  return (
    <EditorForm action="service" label={row ? 'Save service' : 'Add service'} reset={!row}>
      {row && <Hidden name="id" value={row.id} />}
      <Position value={row ? row.sort_order + 1 : next} visible={row ? Boolean(row.visible) : true} />
      <LocalizedFields translations={translations} id={row?.id} required />
    </EditorForm>
  );
}

function PriceForm({item, translations}: {item: PriceRow; translations: Translations}) {
  return (
    <EditorForm action="pricing" label="Save package">
      <Hidden name="id" value={item.id} />
      <label>Price in USD<input type="number" name="price" min="0" max="999999.99" step="0.01"
        defaultValue={(item.amount_minor / 100).toFixed(2)} required /></label>
      <Position value={item.sort_order + 1} visible={Boolean(item.visible)} />
      <LocalizedFields translations={translations} id={item.id} first="name" />
    </EditorForm>
  );
}

function CollectionEditor({data}: {data: Collection}) {
  const next = (data.items.at(-1)?.sort_order ?? -1) + 2;
  if (data.section === 'pricing') {
    return (
      <>
        <p className="cms-note">Blank names and descriptions use the existing public copy. Display positions apply across all offers.</p>
        {data.items.length === 0 && <p>No pricing packages yet.</p>}
        {data.items.map(item => {
          const fallback = item.kind === 'instagram' ? 'Instagram profile advertising' : `${item.quantity} video package`;
          const name = data.translations.find(row => row.id === item.id && row.locale === 'en')?.label || fallback;
          return (
            <details className="admin-panel cms-card" key={item.id}>
              <summary>{name}<span>{item.visible ? 'Published' : 'Hidden'} · ${(item.amount_minor / 100).toFixed(2)}</span></summary>
              <PriceForm item={item} translations={data.translations} />
            </details>
          );
        })}
      </>
    );
  }

  if (data.section === 'portfolio') {
    return (
      <>
        <details className="admin-panel cms-card"><summary>Add a Reel</summary><ReelForm next={next} translations={[]} /></details>
        {data.items.every(item => item.archived) && <p>No active Reels.</p>}
        {data.items.map(item => (
          <details className="admin-panel cms-card" key={item.id}>
            <summary>{data.translations.find(row => row.id === item.id && row.locale === 'en')?.label || item.url}
              <span>{item.archived ? 'Archived' : item.visible ? 'Published' : 'Hidden'}</span></summary>
            {!item.archived && <ReelForm row={item} next={next} translations={data.translations} />}
            <ArchiveForm id={item.id} collection="portfolio" archived={Boolean(item.archived)} />
          </details>
        ))}
      </>
    );
  }

  return (
    <>
      <details className="admin-panel cms-card"><summary>Add a service</summary><ServiceForm next={next} translations={[]} /></details>
      {data.items.every(item => item.archived) && <p>No active services.</p>}
      {data.items.map(item => (
        <details className="admin-panel cms-card" key={item.id}>
          <summary>{data.translations.find(row => row.id === item.id && row.locale === 'en')?.label || item.id}
            <span>{item.archived ? 'Archived' : item.visible ? 'Published' : 'Hidden'}</span></summary>
          {!item.archived && <ServiceForm row={item} next={next} translations={data.translations} />}
          <ArchiveForm id={item.id} collection="services" archived={Boolean(item.archived)} />
        </details>
      ))}
    </>
  );
}

function Languages({section, locale}: {section: 'content' | 'faq'; locale: Locale}) {
  return <nav className="cms-tabs" aria-label="Content language">
    {locales.map(language => <Link key={language} href={`/admin/${section}?locale=${language}`}
      aria-current={locale === language ? 'page' : undefined}>{languageLabels[language]}</Link>)}
  </nav>;
}

function PageForm({page, locale}: {page: PageRow; locale: Locale}) {
  return (
    <EditorForm action="page" label="Save page">
      <Hidden name="locale" value={locale} />
      <Hidden name="page" value={page.page} />
      <Text name="title" label={page.page === 'home' ? 'Homepage heading' : 'Page heading'} value={page.title} required />
      <Text name="introduction" label={page.page === 'home' ? 'Hero description' : 'Page introduction'} value={page.introduction}
        multiline required max={3000} />
      <div className="cms-fields">
        <Text name="seoTitle" label="SEO title" value={page.seo_title} placeholder="Use the existing title" />
        <Text name="seoDescription" label="SEO description" value={page.seo_description} max={320} placeholder="Use the introduction" />
      </div>
    </EditorForm>
  );
}

function WebsiteEditor({data, locale}: {data: Extract<EditorData, {section: 'content'}>; locale: Locale}) {
  const copy = data.defaults;
  return (
    <>
      <Languages section="content" locale={locale} />
      <p className="cms-note">Choose a language, then open the page or section you want to edit. Changes publish when saved.</p>
      {publicPages.map(id => {
        const page = data.pages.find(row => row.page === id) ?? {
          page: id, title: id === 'home' ? copy.ui.homeTitle : copy.pages[id].title,
          introduction: id === 'home' ? copy.ui.summary : copy.pages[id].intro, seo_title: '', seo_description: ''
        };
        return <details className="admin-panel cms-card" key={id}>
          <summary>{data.defaults.nav[id]}<span>Page & SEO</span></summary><PageForm page={page} locale={locale} />
        </details>;
      })}
      <details className="admin-panel cms-card"><summary>Buttons, contact checklist and footer</summary>
        <EditorForm action="copy" label="Save website copy">
          <Hidden name="locale" value={locale} />
          <div className="cms-fields">
            {Object.entries(siteCopyFields).map(([field, label]) => <Text key={field} name={field} label={label}
              value={data.overrides[field]} placeholder={copy.ui[field as SiteCopyField]} />)}
          </div>
        </EditorForm>
      </details>
      <details className="admin-panel cms-card"><summary>Production process steps</summary>
        <EditorForm action="process" label="Save process">
          <Hidden name="locale" value={locale} />
          {processStages.map(stage => (
            <fieldset key={stage}><legend>{copy.stages[stage].title}</legend>
              <Text name={`title_${stage}`} label="Step title" value={data.overrides[`process.${stage}.title`]}
                placeholder={data.stageLabels.get(stage)?.title ?? copy.stages[stage].title} />
              <Text name={`description_${stage}`} label="Step description" value={data.overrides[`process.${stage}.description`]}
                placeholder={data.stageLabels.get(stage)?.description ?? copy.stages[stage].description} multiline max={3000} />
            </fieldset>
          ))}
        </EditorForm>
      </details>
      <p className="cms-section-links"><Link href="/admin/faq">Edit FAQ answers</Link><Link href="/admin/settings">Edit the Instagram contact</Link></p>
    </>
  );
}

export function ContentEditor({data, locale}: {data: EditorData; locale: Locale}) {
  if (data.section === 'portfolio' || data.section === 'pricing' || data.section === 'services') {
    return <CollectionEditor data={data} />;
  }
  if (data.section === 'content') return <WebsiteEditor data={data} locale={locale} />;
  if (data.section === 'faq') {
    return (
      <>
        <Languages section="faq" locale={locale} />
        <p className="cms-note">Leave an answer blank to use the original answer or generate it from current website content.</p>
        {data.items.length === 0 && <p>No FAQ items in this language.</p>}
        {data.items.map(item => (
          <details className="admin-panel cms-card" key={item.faq_id}><summary>{item.question}</summary>
            <EditorForm action="faq" label="Save answer">
              <Hidden name="locale" value={locale} /><Hidden name="id" value={item.faq_id} />
              <Text name="question" label="Question" value={item.question} required />
              <Text name="answer" label="Answer" value={item.custom_answer ?? undefined}
                placeholder={item.answer ?? 'Generated from current website content'} multiline max={3000} />
            </EditorForm>
          </details>
        ))}
      </>
    );
  }
  if (data.section === 'team') {
    const {studio} = data;
    const numbers = [
      ['experienceYears', 'Years of experience', studio.experienceYears, 999],
      ['brandsServed', 'Brands served', studio.brandsServed.minimum, 99_999_999],
      ['teamMembers', 'Team size', studio.team.total, 9999],
      ['cameraOperators', 'Camera operators', studio.team.cameraOperators, 9999],
      ['editors', 'Editors', studio.team.editors, 9999],
      ['managers', 'Managers', studio.team.managers, 9999]
    ] as const;
    return (
      <>
        <section className="admin-panel cms-card cms-card-body">
          <EditorForm action="team" label="Save team and statistics">
            <div className="cms-fields">
              {numbers.map(([name, label, value, max]) => <label key={name}>{label}
                <input type="number" name={name} defaultValue={value} min={0} max={max} required />
              </label>)}
            </div>
            <label className="cms-check"><input name="moreBrands" type="checkbox" defaultChecked={studio.brandsServed.more} /> Show a plus sign after the brand count</label>
          </EditorForm>
        </section>
        <section className="cms-team-copy">
          <h2>Studio description</h2>
          {locales.map(language => {
            const about = data.pages.find(row => row.locale === language);
            return (
              <details className="admin-panel cms-card" key={language}><summary>{languageLabels[language]}</summary>
                {about ? <PageForm page={about} locale={language} /> : <p>Add the About page first in Website content.</p>}
              </details>
            );
          })}
        </section>
      </>
    );
  }

  return (
    <section className="admin-panel cms-card cms-card-body">
      <EditorForm action="settings" label="Save settings">
        <Text name="name" label="Studio name" value={data.studio.name} required />
        <Text name="instagramHandle" label="Instagram handle" value={data.studio.instagramHandle} required max={31} />
        <Text name="instagramUrl" label="Instagram profile link" value={data.studio.instagramUrl} required max={1024} />
        <label className="cms-check"><input name="ownsEquipment" type="checkbox" defaultChecked={data.studio.ownsEquipment} /> Own production equipment</label>
      </EditorForm>
    </section>
  );
}
