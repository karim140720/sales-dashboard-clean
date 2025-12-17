import { useEffect, useState } from 'react';
import fetchDataFromSheets from '../utils/fetchDataFromSheets';

const useChartData = (filters) => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        ('Filters:', filters);
        const stats = await fetchDataFromSheets(filters);
        ('Fetched Data:', stats);

        // Return the raw stats array so the container can render per-user charts
        setChartData(stats);
      } catch (error) {
        console.error('Error fetching chart data:', error);
        setChartData([]);
      } finally {
        setLoading(false);
      }
    };

    if (filters) {
      fetchData();
    }
  }, [filters]);

  return { chartData, loading };
};

export default useChartData;