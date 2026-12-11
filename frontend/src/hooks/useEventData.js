import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { eventApi } from '../services/api';

const EventContext = createContext(null);

export const EventProvider = ({ children }) => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvent = useCallback(async () => {
    try {
      setError(null);
      const data = await eventApi.getEvent();
      setEvent(data.event);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load event details.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  return (
    <EventContext.Provider value={{ event, setEvent, loading, error, refreshEvent: fetchEvent }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEventData = () => {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error('useEventData must be used within EventProvider');
  return ctx;
};
