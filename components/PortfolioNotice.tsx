import Link from 'next/link';
export function PortfolioNotice() {
  if (process.env.NEXT_PUBLIC_PORTFOLIO_DEMO !== 'true') return null;
  return <aside className="portfolio-notice" aria-label="Portfolio demonstration">
    <strong>Portfolio demo</strong> · Synthetic data · No real purchases or emails · <Link href="/account/login">Try the demo</Link>
  </aside>;
}
