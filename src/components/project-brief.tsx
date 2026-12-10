'use client';

import {ArrowUpRight, Clipboard} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {useRef, useState, type FormEvent} from 'react';
import {viewfinder} from '@/data/viewfinder';

type Offer = {value: string; label: string};

export function ProjectBrief({instagram, budgets, offers, selectedOffer}: {
  instagram: string; budgets: readonly string[]; offers: readonly Offer[]; selectedOffer?: string;
}) {
  const t = useTranslations();
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const draftField = useRef<HTMLTextAreaElement>(null);

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const get = (name: string) => String(values.get(name) ?? '').trim();
    const formats = values.getAll('format').join(' · ');
    const offer = offers.find(option => option.value === get('offer'));
    setCopied(false);
    setDraft([
      `${t('hud.formName')}: ${get('name')}`,
      `${t('hud.formProject')}: ${get('project')}`,
      formats && `${t('hud.formFormat')}: ${formats}`,
      get('budget') && `${t('hud.formBudget')}: ${get('budget')}`,
      offer && `${t('hud.formOffer')}: ${offer.label}`
    ].filter(Boolean).join('\n'));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
    } catch {
      draftField.current?.focus();
      draftField.current?.select();
    }
  }

  return (
    <div className="hud-brief-panel">
      <form className="hud-brief-form" method="post" onSubmit={prepare}>
        <label>
          <span>{t('hud.formName')}</span>
          <input name="name" autoComplete="organization" required maxLength={120} placeholder={t('hud.formNameHint')} />
        </label>
        <label className="hud-select-field">
          <span>{t('hud.formBudget')}</span>
          <select name="budget">
            <option value="">{t('hud.formFlexible')}</option>
            {budgets.map(budget => <option key={budget}>{budget}</option>)}
          </select>
        </label>
        {offers.length > 0 && <label className="hud-brief-wide hud-select-field">
          <span>{t('hud.formOffer')}</span>
          <select name="offer" defaultValue={selectedOffer ?? ''}>
            <option value="">{t('hud.formFlexible')}</option>
            {offers.map(({value, label}) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>}
        <fieldset className="hud-brief-wide">
          <legend>{t('hud.formFormat')}</legend>
          <div className="hud-formats">
            {viewfinder.formats.map(format => (
              <label key={format}><input type="checkbox" name="format" value={format} /><span>{format}</span></label>
            ))}
          </div>
        </fieldset>
        <label className="hud-brief-wide">
          <span>{t('hud.formProject')}</span>
          <textarea name="project" required maxLength={2000} rows={4} placeholder={t('hud.formProjectHint')} />
        </label>
        <button className="hud-button hud-brief-wide" type="submit">
          {t('hud.prepareBrief')} <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </form>
      <p className={draft ? 'hud-brief-status' : 'sr-only'} role="status">
        {draft && t(copied ? 'hud.briefCopied' : 'hud.briefReady')}
      </p>
      {draft && <div className="hud-brief-output">
        <textarea ref={draftField} readOnly value={draft} aria-label={t('hud.briefText')} rows={5} />
        <div className="hud-button-row">
          <button className="hud-button hud-button--secondary" type="button" onClick={copy}>
            {t('hud.copyBrief')} <Clipboard size={16} aria-hidden="true" />
          </button>
          <a className="hud-button" href={instagram} target="_blank" rel="noopener noreferrer">
            {t('ui.instagram')} <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only"> ({t('ui.externalTab')})</span>
          </a>
        </div>
      </div>}
    </div>
  );
}
