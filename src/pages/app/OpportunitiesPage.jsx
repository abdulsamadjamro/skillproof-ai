import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Bookmark,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowUpRight,
  SlidersHorizontal,
  Briefcase,
} from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { SelectField } from '../../components/ui/Select';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAppState } from '../../context/AppStateContext';

export function OpportunitiesPage() {
  const { opportunities, savedOpportunityIds, toggleSaveOpportunity, applications } = useAppState();
  const [query, setQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [onlySaved, setOnlySaved] = useState(false);
  const [sortBy, setSortBy] = useState('match');

  const domains = ['All', ...new Set(opportunities.map((o) => o.domain))];
  const types = ['All', ...new Set(opportunities.map((o) => o.type))];

  const filtered = useMemo(() => {
    return opportunities
      .filter((o) => {
        if (onlySaved && !savedOpportunityIds.includes(o.id)) return false;
        if (domainFilter !== 'All' && o.domain !== domainFilter) return false;
        if (typeFilter !== 'All' && o.type !== typeFilter) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            o.title.toLowerCase().includes(q) ||
            o.company.toLowerCase().includes(q) ||
            o.skillsRequired.some((s) => s.toLowerCase().includes(q))
          );
        }
        return true;
      })
      .sort((a, b) => (sortBy === 'match' ? b.matchScore - a.matchScore : a.applicants - b.applicants));
  }, [opportunities, query, domainFilter, typeFilter, onlySaved, sortBy, savedOpportunityIds]);

  const resetFilters = () => {
    setQuery('');
    setDomainFilter('All');
    setTypeFilter('All');
    setOnlySaved(false);
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
            Module 01 · Student–Company Collaboration
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Verified Industry Opportunities
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Scoped industry sprints, internships, and research collaborations calibrated to your skill graph.
          </p>
        </div>
        <Link to="/applications">
          <Button variant="secondary" size="sm">
            My Applications ({applications.length})
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Persistent Filter Rail */}
        <Card className="lg:col-span-3 p-5 space-y-4 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Filters
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] text-[#38BDF8] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Role, company, skill..."
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#0D1220] border border-slate-800 text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>

          <SelectField
            label="Domain"
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            options={domains.map((d) => ({ value: d, label: d }))}
          />

          <SelectField
            label="Collaboration Type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={types.map((t) => ({ value: t, label: t }))}
          />

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              className={`w-full px-3 py-2 rounded-lg text-xs font-medium border flex items-center justify-between cursor-pointer transition-colors ${
                onlySaved
                  ? 'bg-[#182235] border-[#8B5CF6]/50 text-[#F8FAFC]'
                  : 'bg-[#0D1220] border-slate-800 text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5" /> Saved Only
              </span>
              <span className="font-mono-num">{savedOpportunityIds.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setSortBy((s) => (s === 'match' ? 'competition' : 'match'))}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium bg-[#0D1220] border border-slate-800 text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-between cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Sort
              </span>
              <span className="text-[#38BDF8]">
                {sortBy === 'match' ? 'Match %' : 'Applicants'}
              </span>
            </button>
          </div>
        </Card>

        {/* Right Scannable List */}
        <div className="lg:col-span-9 space-y-3">
          {filtered.map((opp) => {
            const isSaved = savedOpportunityIds.includes(opp.id);
            const isApplied = applications.some((a) => a.opportunityId === opp.id);

            return (
              <div
                key={opp.id}
                className="rounded-xl border border-slate-800/90 bg-[#111827] hover:border-slate-700 transition-colors p-5 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="space-y-2.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="emerald">{opp.matchScore}% Match</Badge>
                    <Badge tone="violet">{opp.type}</Badge>
                    {opp.verifiedOnly && (
                      <Badge tone="sky">
                        <ShieldCheck className="w-3 h-3" /> Proof Required
                      </Badge>
                    )}
                    <span className="text-[11px] text-[#64748B]">Due {opp.deadline}</span>
                  </div>

                  <div>
                    <Link
                      to={`/opportunities/${opp.id}`}
                      className="font-display text-base sm:text-lg font-semibold text-[#F8FAFC] hover:text-[#38BDF8] transition-colors"
                    >
                      {opp.title}
                    </Link>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      {opp.company} · {opp.companyType}
                    </p>
                  </div>

                  <p className="text-xs text-[#94A3B8] leading-relaxed line-clamp-2">
                    {opp.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#64748B]" /> {opp.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#64748B]" /> {opp.duration}
                    </span>
                    <span className="font-mono-num text-emerald-400 font-medium">{opp.stipend}</span>
                  </div>
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleSaveOpportunity(opp.id)}
                    aria-label="Toggle bookmark"
                    className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[#182235] border-[#8B5CF6]/50 text-[#C4B5FD]'
                        : 'bg-[#0D1220] border-slate-800 text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                  <Link to={`/opportunities/${opp.id}`}>
                    <Button
                      variant={isApplied ? 'secondary' : 'primary'}
                      size="sm"
                      iconRight={ArrowUpRight}
                    >
                      {isApplied ? 'Applied' : 'View & Apply'}
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <EmptyState
              icon={Briefcase}
              title="No matching opportunities"
              description="No industry sprints or internships match your current filters."
              action={
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset Filters
                </Button>
              }
            />
          )}
        </div>
      </div>
    </PageTransition>
  );
}
