import { Icon } from '@ui5/webcomponents-react';
import type { ChannelData } from '@/types/analytics';

interface Props {
  data: ChannelData[];
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function ChannelPerformance({ data }: Props) {
  const maxSent = Math.max(...data.map((d) => d.sent));

  return (
    <div className="channelList">
      {data.map((ch) => (
        <div key={ch.channel} className="channelRow">
          <div
            className="channelIcon"
            style={{ background: ch.color + '1a' }}
          >
            <Icon name={ch.icon} style={{ color: ch.color, fontSize: '1rem' }} />
          </div>
          <div className="channelInfo">
            <div className="channelName">{ch.channel}</div>
            <div className="channelBarTrack">
              <div
                className="channelBar"
                style={{
                  width: `${(ch.sent / maxSent) * 100}%`,
                  background: ch.color,
                }}
              />
            </div>
          </div>
          <div className="channelStats">
            <div>{formatNum(ch.sent)} sent</div>
            <div>{ch.openRate}% open</div>
          </div>
        </div>
      ))}
    </div>
  );
}
