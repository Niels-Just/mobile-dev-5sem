/* ___ HomeScreen _____________________________________
    The front page of the app ("Where are you driving
    next?"): greeting, the search card and, for guests,
    CarBay's promise that no account is needed, with
    the optional account one tap away. Nothing more. User tests: the offers and recent searches
    under the search made the page feel overloaded,
    and testers picked an offer instead of searching.
   ____________________________________________________*/

import { useNavigation } from '@react-navigation/native';
import { ShieldCheck } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '../../components/Avatar/Avatar';
import { OnlineStatusHeader } from '../../components/OnlineStatusHeader';
import { useAuth } from '../../context/AuthContext';
import { useSearch } from '../../context/SearchContext';
import type { HomeStackNavigation } from '../../navigation/types';
import { colors } from '../../theme';
import { SearchCard } from './components/SearchCard/SearchCard';
import { styles } from './HomeScreen.styles';

export function HomeScreen() {
  const navigation = useNavigation<HomeStackNavigation<'Search'>>();
  const { user } = useAuth();
  const form = useSearch();

  // Guests have no name, so they get a generic greeting and no avatar
  const firstName = user?.name.split(' ')[0];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <OnlineStatusHeader />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{firstName ? `Hi ${firstName}` : 'Hi there'}</Text>
            <Text style={styles.title}>Where are you{'\n'}driving next?</Text>
          </View>
          {firstName ? <Avatar initial={firstName[0].toUpperCase()} /> : null}
        </View>

        <SearchCard
          onSearch={() => {
            if (!form.pickup) return;
            navigation.navigate('SearchResults', {
              origin: form.pickup,
              carTypes: form.carTypes,
            });
          }}
        />

        {user ? null : (
          <View style={styles.promise}>
            <View style={styles.promiseTop}>
              <ShieldCheck size={22} color={colors.primary} />
              <Text style={styles.promiseTitle}>No account. No hassle.</Text>
            </View>
            <Text style={styles.promiseText}>
              Find your car and book it as a guest. We only ask for your name, email and phone at
              the very end.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Login', { signUp: true })}
              accessibilityRole="button"
            >
              <Text style={styles.promiseLink}>
                Booking often? Save your details with a free account →
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
