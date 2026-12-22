/* ___ SearchCard component ___________________________
    The white card on the home screen, kept to three
    rows after the user tests found the old card an
    information overload: where, when and car type,
    then "Search cars". Driver age is asked at the
    booking, with the other personal details. Returning
    somewhere else is one tap away. All values come
    from the SearchContext, so they stay chosen all
    the way to the booking.
   ____________________________________________________*/

import { CalendarDays, CarFront, MapPin, Search } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { DateRangePicker } from '../../../../components/DateRangePicker/DateRangePicker';
import { FilterPanel } from '../../../../components/FilterPanel/FilterPanel';
import { InfoField } from '../../../../components/InfoField/InfoField';
import { LocationPicker } from '../../../../components/LocationPicker/LocationPicker';
import { PrimaryButton } from '../../../../components/PrimaryButton/PrimaryButton';
import { useSearch } from '../../../../context/SearchContext';
import { useFilterOptions } from '../../../../hooks/useFilterOptions';
import { colors } from '../../../../theme';
import { originLabel } from '../../../../utils/deviceLocation';
import { EMPTY_SELECTION } from '../../../../utils/searchFilters';
import { daysBetween, formatDay } from '../../../../utils/searchInput';
import { styles } from './SearchCard.styles';

type Props = {
  onSearch: () => void;
};

// Which sheet is open - null when none is
type Sheet = 'pickup' | 'dropoff' | 'dates' | 'carType' | null;

export function SearchCard({ onSearch }: Props) {
  const form = useSearch();
  const { options } = useFilterOptions();
  const [sheet, setSheet] = useState<Sheet>(null);
  // shown after "Search cars" is pressed with no pick-up location
  const [missingPickup, setMissingPickup] = useState(false);

  const { period } = form;
  const days = Math.max(daysBetween(period.pickupDate, period.returnDate), 1);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setSheet('pickup')}
        accessibilityRole="button"
        accessibilityLabel="Pick-up location"
      >
        <InfoField
          label="Pick-up"
          value={form.pickup ? originLabel(form.pickup) : ''}
          placeholder="Where do you want to pick up?"
          icon={<MapPin size={20} color={colors.primary} />}
        />
      </Pressable>
      {missingPickup && !form.pickup ? (
        <Text style={styles.fieldError}>Choose where you want to pick up the car.</Text>
      ) : null}

      {!form.sameLocation ? (
        <Pressable
          onPress={() => setSheet('dropoff')}
          accessibilityRole="button"
          accessibilityLabel="Return location"
        >
          <InfoField
            label="Return"
            value={form.dropoff ? originLabel(form.dropoff) : ''}
            placeholder="Where do you return the car?"
            icon={<MapPin size={20} color={colors.ink} />}
          />
        </Pressable>
      ) : null}
      <Pressable onPress={form.toggleSameLocation} accessibilityRole="button" style={styles.link}>
        <Text style={styles.linkText}>
          {form.sameLocation ? '+ Return somewhere else' : 'Return to the same place'}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => setSheet('dates')}
        accessibilityRole="button"
        accessibilityLabel="Rental dates"
      >
        <InfoField
          label="When"
          value={`${formatDay(period.pickupDate)} – ${formatDay(period.returnDate)}`}
          subValue={`${period.pickupTime} – ${period.returnTime} · ${days} ${days === 1 ? 'day' : 'days'}`}
          icon={<CalendarDays size={20} color={colors.primary} />}
        />
      </Pressable>

      <Pressable
        onPress={() => setSheet('carType')}
        disabled={!options}
        accessibilityRole="button"
        accessibilityLabel="Car type"
      >
        <InfoField
          label="Car type"
          value={form.carTypes.length ? form.carTypes.join(', ') : 'Any car'}
          icon={<CarFront size={20} color={colors.primary} />}
        />
      </Pressable>

      <PrimaryButton
        title="Search cars"
        onPress={() => {
          if (!form.pickup) setMissingPickup(true);
          else onSearch();
        }}
        icon={<Search size={19} color={colors.surface} strokeWidth={2.2} />}
      />

      <LocationPicker
        visible={sheet === 'pickup' || sheet === 'dropoff'}
        title={sheet === 'dropoff' ? 'Return location' : 'Pick-up location'}
        selected={sheet === 'dropoff' ? form.dropoff : form.pickup}
        onSelect={(origin) => {
          if (sheet === 'dropoff') form.setDropoff(origin);
          else form.setPickup(origin);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />

      <DateRangePicker
        visible={sheet === 'dates'}
        period={period}
        onConfirm={(next) => {
          form.setPeriod(next);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />

      {sheet === 'carType' && options ? (
        <FilterPanel
          options={options}
          only="carTypes"
          applied={{ ...EMPTY_SELECTION, carTypes: form.carTypes }}
          onApply={(selection) => {
            form.setCarTypes(selection.carTypes);
            setSheet(null);
          }}
          onClose={() => setSheet(null)}
        />
      ) : null}
    </View>
  );
}
