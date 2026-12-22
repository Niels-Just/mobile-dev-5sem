/* ___ useSearchForm hook _____________________________
    Holds the state of the search form on the home
    screen. Pick-up starts empty: in the user tests a
    pre-filled "current location" was searched by
    mistake, so the user picks it (the LocationPicker
    still offers the current location). `pickup`,
    and `carTypes` are what the search button sends to
    SearchResults. Driver age is not asked here: it is
    personal, so the booking asks for it. Dates and times can be picked but are
    only displayed for now - a rental counts in whole
    days whatever the times.
   ____________________________________________________*/

import { useState } from 'react';

import type { RentalPeriod, SearchOrigin } from '../types/search';
import { addDays } from '../utils/searchInput';

const DEFAULT_TIME = '10:00';

export function useSearchForm() {
  const [pickup, setPickup] = useState<SearchOrigin | null>(null);
  // empty = any car type
  const [carTypes, setCarTypes] = useState<string[]>([]);
  const [dropoff, setDropoff] = useState<SearchOrigin | null>(null);
  const [sameLocation, setSameLocation] = useState(true);
  const [period, setPeriod] = useState<RentalPeriod>(() => ({
    pickupDate: addDays(new Date(), 1),
    pickupTime: DEFAULT_TIME,
    returnDate: addDays(new Date(), 4),
    returnTime: DEFAULT_TIME,
  }));

  return {
    pickup,
    setPickup,
    dropoff,
    setDropoff,
    carTypes,
    setCarTypes,
    /** set as a whole by the calendar, which keeps the dates in order */
    period,
    setPeriod,
    sameLocation,
    toggleSameLocation: () => setSameLocation((v) => !v),
  };
}
