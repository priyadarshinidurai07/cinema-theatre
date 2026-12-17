import { Link } from 'react-router-dom';
import { Film, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07070b] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600">
                <Film className="h-4 w-4 text-white" />
              </div>
              <span className="font-display text-lg font-extrabold text-white">
                CINE<span className="text-red-500">MAX</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
              Experience cinema the way it was meant to be seen—laser IMAX projection,
              Dolby Atmos surround acoustics, and handcrafted VIP recliner lounges.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Explore
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/movies" className="hover:text-white transition">
                  Browse Movies
                </Link>
              </li>
              <li>
                <Link to="/showtimes" className="hover:text-white transition">
                  Daily Showtimes
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Theatre Portal
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Member Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-amber-400/90 hover:text-amber-300 transition"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CineMax Theatres. All rights reserved.</p>
          <p>IMAX Laser &bull; Dolby Atmos &bull; VIP Recliners</p>
        </div>
      </div>
    </footer>
  );
}

