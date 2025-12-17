import React from 'react';
import { CWidgetStatsA, CTooltip } from '@coreui/react';

const StatsCard = ({ value, title, color, tooltip, trend }) => (
  <CTooltip content={tooltip || title} placement="top">
    <div>
      <CWidgetStatsA
        className="mb-3"
        color={color}
        value={
          <span>
            {value} {trend && (
              <span style={{ color: trend > 0 ? 'green' : 'red', fontSize: 16, marginLeft: 4 }}>
                {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%
              </span>
            )}
          </span>
        }
        title={title}
      />
    </div>
  </CTooltip>
);

export default StatsCard;
