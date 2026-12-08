import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Search, Users, ArrowRight, ShieldCheck, PhoneCall } from 'lucide-react';

export function PublicNavbar({ onSearch }) {
  const navigate = useNavigate();
  const [loginDropdownOpen, setLoginDropdownOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchVal);
    } else {
      navigate(`/?q=${encodeURIComponent(searchVal)}`);
    }
  };

  return (
    <header className="sticky top-0 left-0 right-0 h-18 bg-white/95 backdrop-blur-md border-b border-slate-200/90 z-50 shadow-xs px-4 sm:px-8 flex items-center justify-between">
      <div className="flex items-center gap-6">
        {/* CareFund Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 select-none group"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#00a296] to-[#00b2b2] flex items-center justify-center text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-black text-[#0f172a] tracking-tight">
                Care<span className="text-[#00a296]">Fund</span>
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-[#ff5a5f] text-white rounded-full uppercase tracking-wider">
                0% Fee
              </span>
            </div>
            <span className="text-[10px] text-slate-500 font-semibold tracking-wide">
              Verified Medical Crowdfunding
            </span>
          </div>
        </Link>

        {/* Quick Search in Navbar (Desktop) */}
        <form onSubmit={handleSearch} className="hidden lg:flex items-center relative w-64 xl:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search patient, hospital, disease..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200/60 focus:bg-white border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#00a296]/30 transition-all text-slate-700 placeholder:text-slate-400"
          />
        </form>
      </div>

      {/* Navigation Links & Action Controls */}
      <div className="flex items-center gap-2 sm:gap-4">
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            className="text-xs font-bold text-slate-600 hover:text-[#00a296] px-3 py-2 rounded-lg transition-colors"
          >
            Fundraisers
          </Link>
          <Link
            to="/how-it-works"
            className="text-xs font-bold text-slate-600 hover:text-[#00a296] px-3 py-2 rounded-lg transition-colors"
          >
            How It Works
          </Link>
          <Link
            to="/about"
            className="text-xs font-bold text-slate-600 hover:text-[#00a296] px-3 py-2 rounded-lg transition-colors"
          >
            About Us
          </Link>
          <Link
            to="/contact"
            className="text-xs font-bold text-slate-600 hover:text-[#00a296] px-3 py-2 rounded-lg transition-colors flex items-center gap-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
          >
            <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
            <span>24/7 Helpline</span>
          </Link>
        </nav>

        {/* Sign In Dropdown */}
        <div className="relative">
          <button
            onClick={() => setLoginDropdownOpen(!loginDropdownOpen)}
            className="text-xs font-bold text-slate-700 hover:text-slate-900 border border-slate-300 hover:border-slate-400 px-3.5 py-2 rounded-full transition-all flex items-center gap-1.5 cursor-pointer bg-white"
          >
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span>Sign In</span>
          </button>

          {loginDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-1.5 border-b border-slate-100 mb-1">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Select Account Type</p>
              </div>
              <Link
                to="/patient/login"
                onClick={() => setLoginDropdownOpen(false)}
                className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-teal-50 hover:text-[#00a296] flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-md bg-teal-100 flex items-center justify-center text-[#00a296] text-xs">
                  🩺
                </div>
                <div>
                  <p className="font-bold">Patient / Fundraiser</p>
                  <p className="text-[10px] text-slate-400">Phone OTP Login</p>
                </div>
              </Link>
              <Link
                to="/donor/login"
                onClick={() => setLoginDropdownOpen(false)}
                className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-[#ff5a5f] flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-md bg-rose-100 flex items-center justify-center text-[#ff5a5f] text-xs">
                  💝
                </div>
                <div>
                  <p className="font-bold">Donor Giving Account</p>
                  <p className="text-[10px] text-slate-400">Tax Receipts & History</p>
                </div>
              </Link>
            </div>
          )}
        </div>

        {/* Start a Fundraiser Button */}
        <Link
          to="/patient/login"
          className="bg-gradient-to-r from-[#ff5a5f] to-[#e0484d] hover:from-[#e0484d] hover:to-[#c93b40] text-white text-xs font-extrabold px-4 py-2.5 rounded-full shadow-md shadow-rose-500/20 hover:shadow-lg transition-all flex items-center gap-1.5 whitespace-nowrap"
        >
          <span>Start a Fundraiser</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </header>
  );
}
