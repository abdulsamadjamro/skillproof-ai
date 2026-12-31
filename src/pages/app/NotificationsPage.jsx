import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ArrowRight } from 'lucide-react';
import { PageTransition } from '../../components/ui/PageTransition';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAppState } from '../../context/AppStateContext';

export function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppState();
  const [category, setCategory] = useState('All');

  const categories = ['All', 'Applications', 'AI Insights', 'Mentors', 'System'];
  const tabs = categories.map((cat) => ({
    id: cat,
    label: cat,
    count:
      cat === 'All'
        ? notifications.length
        : notifications.filter((n) => n.category === cat).length,
  }));

  const filtered = notifications.filter(
    (n) => category === 'All' || n.category === category
  );

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <span className="text-xs font-mono-num uppercase tracking-wider text-[#38BDF8]">
            Activity Center
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Notifications
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
            Updates across applications, AI evaluations, and mentor sessions.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          icon={CheckCheck}
          onClick={markAllNotificationsRead}
        >
          Mark All Read
        </Button>
      </div>

      <Tabs tabs={tabs} activeTab={category} onChange={setCategory} className="flex-wrap" />

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this category"
          description="You are caught up on all updates for this filter."
        />
      ) : (
        <div className="rounded-xl border border-slate-800 bg-[#111827] divide-y divide-slate-800/70 overflow-hidden">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                n.unread ? 'bg-[#182235]/55' : 'hover:bg-[#141C2E]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge tone={n.unread ? 'violet' : 'neutral'} dot={n.unread}>
                    {n.category}
                  </Badge>
                  <span className="text-[11px] text-[#64748B]">{n.time}</span>
                </div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">{n.title}</h3>
                <p className="text-xs text-[#94A3B8]">{n.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.unread && (
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Mark Read
                  </Button>
                )}
                <Link to={n.link} onClick={() => markNotificationRead(n.id)}>
                  <Button variant="outline" size="xs" iconRight={ArrowRight}>
                    Open
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
