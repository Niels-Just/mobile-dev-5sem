import { ADDRESS_AUTOCOMPLETE_URL } from '../config';
import type { AddressesApi, AddressSuggestion } from '../contract';
import { ApiError, toApiError } from '../errors';

const MAX_SUGGESTIONS = 8;
// Denmark as west,south,east,north. It also covers a bit of Sweden and Germany,
// so results are filtered on country code as well.
const DENMARK = '8,54.5,15.3,57.8';

/** The parts of a Photon result (a GeoJSON feature) the app reads. */
export type PhotonFeature = {
  geometry: { coordinates: [lon: number, lat: number] };
  properties: {
    osm_type: string;
    osm_id: number;
    type: string;
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    city?: string;
    countrycode?: string;
  };
};

/** Streets become "keep typing" suggestions; addresses carry coordinates (lon first, then lat). */
export function toAddressSuggestion(feature: PhotonFeature): AddressSuggestion | null {
  const { osm_type, osm_id, type, name, street, housenumber, postcode, city, countrycode } =
    feature.properties;
  if (countrycode !== 'DK') return null;
  const town = [postcode, city].filter(Boolean).join(' ');

  if (type === 'street' && name) {
    return {
      kind: 'street',
      label: town ? `${name}, ${town}` : name,
      // the town goes along, or the next search finds the same street elsewhere;
      // Photon also understands a house number typed after it
      completion: town ? `${name}, ${town} ` : `${name} `,
    };
  }
  if (!street || !housenumber) return null;
  const [lon, lat] = feature.geometry.coordinates;
  const address = `${street} ${housenumber}`;
  return {
    kind: 'address',
    id: `${osm_type}${osm_id}`,
    label: town ? `${address}, ${town}` : address,
    coordinates: { lat, lon },
  };
}

export const backendAddresses: AddressesApi = {
  async suggest(text) {
    const query = text.trim();
    if (!query) return [];

    const params = new URLSearchParams({
      q: query,
      limit: String(MAX_SUGGESTIONS),
      bbox: DENMARK,
    });
    params.append('layer', 'house');
    params.append('layer', 'street');

    try {
      const response = await fetch(`${ADDRESS_AUTOCOMPLETE_URL}?${params}`);
      if (!response.ok) {
        throw new ApiError('unknown', 'Could not look up addresses.', response.status);
      }
      const { features } = (await response.json()) as { features: PhotonFeature[] };
      const suggestions = features
        .map(toAddressSuggestion)
        .filter((suggestion): suggestion is AddressSuggestion => suggestion !== null);
      // OpenStreetMap splits a long street into parts with the same label
      return [...new Map(suggestions.map((s) => [s.label, s])).values()];
    } catch (cause) {
      throw toApiError(cause, 'Could not look up addresses.');
    }
  },
};
