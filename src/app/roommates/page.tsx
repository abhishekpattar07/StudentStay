'use client';

import React, { useState } from 'react';
import { Lock, UserPlus, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SharingType } from '@/types/studentstay';

export default function RoommatesPage() {
  const { roommates, colleges, addRoommateProfile } = useApp();
  const [cityFilter, setCityFilter] = useState('All');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [collegeId, setCollegeId] = useState(colleges[0]?.id ?? '');
  const [budgetMax, setBudgetMax] = useState(10000);
  const [sharingPreference, setSharingPreference] =
    useState<SharingType>('Double');
  const [tagsInput, setTagsInput] = useState('Early Riser, Non-Smoker');
  const [bio, setBio] = useState('');
  const [showContact, setShowContact] = useState(true);
  const [contactHandle, setContactHandle] = useState('');

  const cities = ['All', ...Array.from(new Set(roommates.map((r) => r.city)))];
  const filtered = roommates.filter(
    (r) => cityFilter === 'All' || r.city === cityFilter
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const college = colleges.find((c) => c.id === collegeId);
    if (!name || !college) return;
    addRoommateProfile({
      name,
      gender,
      city: college.city,
      collegeId: college.id,
      collegeName: college.shortName,
      budgetMax,
      sharingPreference,
      lifestyleTags: tagsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      bio: bio || `Looking for a ${sharingPreference} room near ${college.shortName}.`,
      showContact,
      contactHandle: showContact
        ? contactHandle || `@${name.toLowerCase().replace(/\s+/g, '')}`
        : 'Hidden (Request via StudentStay)',
    });
    setName('');
    setBio('');
    setContactHandle('');
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
            <Users className="h-6 w-6 text-[#174B3B]" />
            Roommate Discovery
          </h1>
          <p className="text-sm text-[#777F79]">
            Optional roommate matching by college, budget, and lifestyle—with
            built-in privacy controls.
          </p>
        </div>

        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="rounded-xl border border-[#E9EAE6] bg-white px-3 py-2 text-sm text-[#242824] outline-none focus:border-[#174B3B]"
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Cities' : c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="flex flex-col rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#242824]">
                    {r.name}
                  </h3>
                  <p className="text-xs text-[#777F79]">
                    {r.gender} • {r.collegeName} ({r.city})
                  </p>
                </div>
                <span className="rounded-full bg-[#174B3B]/10 px-2.5 py-1 text-xs font-semibold text-[#174B3B]">
                  ≤ ₹{r.budgetMax.toLocaleString('en-IN')}/mo
                </span>
              </div>

              <p className="mt-3 text-sm text-[#242824]">{r.bio}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-md bg-[#E87932]/12 px-2 py-0.5 text-[11px] font-medium text-[#C65D24]">
                  {r.sharingPreference} Sharing
                </span>
                {r.lifestyleTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[#E9EAE6] bg-[#FAF7F0] px-2 py-0.5 text-[11px] text-[#777F79]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-auto pt-4">
                <div className="flex items-center gap-1.5 border-t border-[#E9EAE6] pt-3 text-xs text-[#777F79]">
                  {!r.showContact && <Lock className="h-3.5 w-3.5 text-[#777F79]" />}
                  <span>Contact: {r.contactHandle}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Opt-in Roommate Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-2xl border border-[#E9EAE6] bg-white p-5 shadow-xs"
        >
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#242824]">
            <UserPlus className="h-4 w-4 text-[#174B3B]" />
            Post Roommate Profile
          </h2>
          <div className="mt-4 space-y-3">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={gender}
                onChange={(e) =>
                  setGender(e.target.value as 'Male' | 'Female' | 'Other')
                }
                className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <select
                value={sharingPreference}
                onChange={(e) =>
                  setSharingPreference(e.target.value as SharingType)
                }
                className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
              >
                <option value="Double">Double</option>
                <option value="Triple">Triple</option>
                <option value="Four-Sharing">Four-Sharing</option>
              </select>
            </div>
            <select
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824]"
            >
              {colleges.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortName}
                </option>
              ))}
            </select>
            <div>
              <label className="text-xs text-[#777F79]">
                Max Budget: ₹{budgetMax.toLocaleString('en-IN')}/mo
              </label>
              <input
                type="range"
                min={5000}
                max={20000}
                step={500}
                value={budgetMax}
                onChange={(e) => setBudgetMax(Number(e.target.value))}
                className="w-full accent-[#174B3B]"
              />
            </div>
            <input
              type="text"
              placeholder="Lifestyle tags (comma separated)"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <textarea
              rows={2}
              placeholder="Short bio..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
            />
            <label className="flex items-center gap-2 text-xs text-[#777F79]">
              <input
                type="checkbox"
                checked={showContact}
                onChange={(e) => setShowContact(e.target.checked)}
                className="accent-[#174B3B]"
              />
              Show my contact handle publicly
            </label>
            {showContact && (
              <input
                type="text"
                placeholder="Contact handle (e.g. @name)"
                value={contactHandle}
                onChange={(e) => setContactHandle(e.target.value)}
                className="w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
              />
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#E87932] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C65D24]"
            >
              Publish Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
