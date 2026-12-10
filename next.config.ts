import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const config: NextConfig = {
  experimental: {workerThreads: true, globalNotFound: true},
  outputFileTracingExcludes: {'/*': ['./.data/**']},
  async headers() {
    return [{
      source: '/admin/:path*',
      headers: [
        {key: 'Cache-Control', value: 'private, no-store, max-age=0'},
        {key: 'X-Robots-Tag', value: 'noindex, nofollow'},
        {key: 'X-Frame-Options', value: 'DENY'},
        // Native form POSTs need an Origin for the admin CSRF check.
        {key: 'Referrer-Policy', value: 'same-origin'}
      ]
    }];
  }
};

export default createNextIntlPlugin()(config);
