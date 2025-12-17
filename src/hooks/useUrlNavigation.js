import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';

/**
 * Custom hook for managing URL-based navigation state
 * This ensures browser back/forward buttons work correctly with internal navigation
 * 
 * @param {string} paramName - The URL parameter name to use for storing the value
 * @param {any} defaultValue - Default value when no URL param exists
 * @returns {[any, function]} - Returns [currentValue, setValue] similar to useState
 */
export const useUrlNavigation = (paramName, defaultValue) => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get initial value from URL or use default
  const [value, setValue] = useState(() => {
    const urlParam = searchParams.get(paramName);
    return urlParam || defaultValue;
  });

  // Update URL when value changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    
    if (value !== defaultValue && value !== null && value !== '') {
      params.set(paramName, value.toString());
    } else {
      params.delete(paramName);
    }
    
    const newUrl = params.toString() 
      ? `${window.location.pathname}?${params.toString()}` 
      : window.location.pathname;
    
    window.history.pushState({}, '', newUrl);
  }, [value, paramName, defaultValue]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const urlValue = urlParams.get(paramName);
      setValue(urlValue || defaultValue);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [paramName, defaultValue]);

  return [value, setValue];
};

/**
 * Helper hook for managing multiple URL parameters at once
 * 
 * @param {Array<{name: string, defaultValue: any}>} configs - Array of config objects
 * @returns {Object} - Object with getter/setter pairs for each param
 * 
 * @example
 * const { step, setStep, flow, setFlow } = useMultipleUrlNavigation([
 *   { name: 'step', defaultValue: 0 },
 *   { name: 'flow', defaultValue: null }
 * ]);
 */
export const useMultipleUrlNavigation = (configs) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [values, setValues] = useState(() => {
    const initial = {};
    configs.forEach(({ name, defaultValue }) => {
      const urlParam = searchParams.get(name);
      initial[name] = urlParam || defaultValue;
    });
    return initial;
  });

  // Update URL when any value changes
  useEffect(() => {
    const params = new URLSearchParams();
    
    configs.forEach(({ name, defaultValue }) => {
      const value = values[name];
      if (value !== defaultValue && value !== null && value !== '') {
        params.set(name, value.toString());
      }
    });
    
    const queryString = params.toString();
    const newPath = queryString ? `${location.pathname}?${queryString}` : location.pathname;
    
    // Only update URL if it's different from current URL
    const currentPath = `${location.pathname}${location.search}`;
    if (newPath !== currentPath) {
      navigate(newPath, { replace: true });
    }
  }, [values, navigate, location.pathname, location.search]);

  // Sync state with URL when URL changes (e.g., from back/forward buttons)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const currentParams = new URLSearchParams();
    
    configs.forEach(({ name, defaultValue }) => {
      const value = values[name];
      if (value !== defaultValue && value !== null && value !== '') {
        currentParams.set(name, value.toString());
      }
    });
    
    // Only update if URL params differ from current state
    if (urlParams.toString() !== currentParams.toString()) {
      const updates = {};
      configs.forEach(({ name, defaultValue }) => {
        const urlValue = urlParams.get(name);
        updates[name] = urlValue || defaultValue;
      });
      setValues(updates);
    }
  }, [location.search]);

  // Return getters and setters
  const result = {};
  configs.forEach(({ name, defaultValue }) => {
    result[name] = values[name];
    result[`set${name.charAt(0).toUpperCase() + name.slice(1)}`] = (newValue) => {
      setValues(prev => ({ ...prev, [name]: newValue }));
    };
  });

  return result;
};

