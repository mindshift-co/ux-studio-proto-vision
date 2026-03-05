interface ActivityChartProps {
  data: { date: string; messages: number }[];
}

export default function ActivityChart({ data }: ActivityChartProps) {
  const max = Math.max(...data.map((d) => d.messages));
  const todayIdx = data.length - 1;

  return (
    <div className="activityChart">
      <div className="activityBars">
        {data.map((d, i) => {
          const pct = (d.messages / max) * 100;
          const dayLabel = new Date(d.date + 'T00:00:00').toLocaleDateString('en', { weekday: 'short' });
          const isToday = i === todayIdx;
          return (
            <div key={d.date} className="activityBarCol">
              <span className="activityBarValue">
                {(d.messages / 1000).toFixed(1)}k
              </span>
              <div className="activityBarTrack">
                <div
                  className={`activityBar ${isToday ? 'activityBarToday' : ''}`}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className={`activityBarDay ${isToday ? 'activityBarDayToday' : ''}`}>
                {dayLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
