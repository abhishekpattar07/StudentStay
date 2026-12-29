import Link from 'next/link';
import { Home, Search } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <BrandLogo size={44} showText={false} />
      <p className="mt-4 font-heading text-sm font-bold tabular-nums text-[#C65D24]">
        404
      </p>
      <h1 className="mt-1 font-heading text-3xl font-extrabold text-[#242824]">
        Page not found
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#5B635D]">
        The page you&apos;re looking for may have moved or no longer exists.
        Head back to StudentStay to continue exploring PGs and hostels.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#174B3B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#10372C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3B] focus-visible:ring-offset-2"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/search"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E9EAE6] bg-white px-5 py-2.5 text-sm font-semibold text-[#242824] transition hover:border-[#174B3B]/45 hover:bg-[#FAF7F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3B] focus-visible:ring-offset-2"
        >
          <Search className="h-4 w-4" />
          Explore Stays
        </Link>
      </div>
    </div>
  );
}
