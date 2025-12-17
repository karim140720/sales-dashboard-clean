import PropTypes from 'prop-types';
import { memo } from 'react';
import { SkeletonCard, ErrorMessage } from '../common/LoadingStates';

export const StatsCardPropTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.string,
  trend: PropTypes.shape({
    value: PropTypes.number,
    label: PropTypes.string,
    direction: PropTypes.oneOf(['up', 'down', 'neutral'])
  }),
  loading: PropTypes.bool,
  error: PropTypes.string
};

const StatsCard = memo(({ 
  title,
  value,
  icon,
  trend,
  loading,
  error
}) => {
  if (loading) {
    return <SkeletonCard />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="stats-card">
      <div className="stats-header">
        <span className="stats-icon">{icon}</span>
        <h3 className="stats-title">{title}</h3>
      </div>
      <div className="stats-value">{value}</div>
      {trend && (
        <div className={`stats-trend ${trend.direction}`}>
          <span className="trend-value">{trend.value}%</span>
          <span className="trend-label">{trend.label}</span>
        </div>
      )}
    </div>
  );
});

StatsCard.propTypes = StatsCardPropTypes;
StatsCard.displayName = 'StatsCard';

export default StatsCard;