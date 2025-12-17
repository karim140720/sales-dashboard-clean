import PropTypes from 'prop-types';
import { memo } from 'react';
import StatsCard from './StatsCard';
import { LoadingOverlay, ErrorMessage } from '../common/LoadingStates';

export const StatsGridPropTypes = {
  stats: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      icon: PropTypes.string,
      trend: PropTypes.shape({
        value: PropTypes.number,
        label: PropTypes.string,
        direction: PropTypes.oneOf(['up', 'down', 'neutral'])
      })
    })
  ).isRequired,
  loading: PropTypes.bool,
  error: PropTypes.string
};

const StatsGrid = memo(({ 
  stats,
  loading,
  error
}) => {
  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="stats-grid">
      {loading && <LoadingOverlay />}
      {stats.map(stat => (
        <StatsCard
          key={stat.id}
          {...stat}
          loading={loading}
        />
      ))}
    </div>
  );
});

StatsGrid.propTypes = StatsGridPropTypes;
StatsGrid.displayName = 'StatsGrid';

export default StatsGrid;