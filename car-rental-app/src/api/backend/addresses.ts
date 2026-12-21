import * as Location from 'expo-location';

import type { AddressesApi, AddressSuggestion } from '../contract';
import { ApiError, toApiError } from '../errors';

/** Danish spelling variants made equal, fx "Rugårdsvej" and "rugaardsvej". */
const normalise = (text: string) =>
  text.toLowerCase().replace(/å/g, 'aa').replace(/ø/g, 'oe').replace(/æ/g, 'ae');

/**
 * Fx "Vestergade 10, 5000 Odense". Null unless it is the Danish street the user
 * typed: the geocoder always answers something, even to a town or to nonsense.
 */
export function addressLabel(
  query: string,
  { street, isoCountryCode, postalCode, city }: Location.LocationGeocodedAddress,
): string | null {
  if (isoCountryCode !== 'DK' || !street) return null;
  if (!normalise(query).includes(normalise(street))) return null;
  // the position can land on the neighbour, so keep the number the user typed
  // (up to three digits: four is a postal code)
  const number = query.match(/\b\d{1,3}[a-z]?\b/i)?.[0].toUpperCase();
  const town = [postalCode, city].filter(Boolean).join(' ');
  return [[street, number].filter(Boolean).join(' '), town].filter(Boolean).join(', ');
}

/**
 * Looks the address up with the phone's own geocoder: no key and no server of
 * ours. It gives the best match only, so there is at most one suggestion.
 */
export const backendAddresses: AddressesApi = {
  async suggest(text): Promise<AddressSuggestion[]> {
    const query = text.trim();
    if (!query) return [];

    try {
      // Android only geocodes for apps that may use the location
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        throw new ApiError('unknown', 'Allow location access to search for an address.');
      }

      const [match] = await Location.geocodeAsync(`${query}, Danmark`);
      if (!match) return [];
      const { latitude, longitude } = match;
      // the geocoder answers with a position only, so ask what is there: the
      // user must see which town was found before picking it
      const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
      const label = address ? addressLabel(query, address) : null;
      if (!label) return [];
      return [
        {
          id: `${latitude},${longitude}`,
          label,
          coordinates: { lat: latitude, lon: longitude },
        },
      ];
    } catch (cause) {
      throw toApiError(cause, 'Could not look up addresses.');
    }
  },
};
