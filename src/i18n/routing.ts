import {hasLocale} from 'next-intl';
import {defineRouting} from 'next-intl/routing';
import {locales} from './locales';

const configuredLocale = process.env.DINAMI_DEFAULT_LOCALE;

export const routing = defineRouting({
  locales,
  defaultLocale: hasLocale(locales, configuredLocale) ? configuredLocale : 'uz',
  localePrefix: 'always',
  localeDetection: false
});
