import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import App from '../App';
import { fixtureBookings } from '../src/api/fixtures';
import { FIXTURE_CARS } from '../src/api/fixtures/data';
import { addDays, formatDay } from '../src/utils/searchInput';

jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: { addEventListener: jest.fn(() => jest.fn()) },
}));

const mockLogin = jest.fn();
const mockGuest = jest.fn();
const mockSignUp = jest.fn();

// Only auth is stubbed. The car and booking queries run against the real
// fixture implementation whatever DATA_SOURCE says, so these tests exercise the
// actual API layer without needing the server.
jest.mock('../src/api', () => {
  const actual = jest.requireActual('../src/api');
  const fixtures = jest.requireActual('../src/api/fixtures');
  return {
    ...actual,
    api: {
      ...actual.api,
      cars: fixtures.fixtureCars,
      locations: fixtures.fixtureLocations,
      bookings: fixtures.fixtureBookings,
      auth: {
        ...actual.api.auth,
        // read lazily: this factory runs before `mockLogin` is initialised
        login: (identity: string, password: string) => mockLogin(identity, password),
        guest: (name: string, email: string) => mockGuest(name, email),
        signUp: (name: string, email: string, password: string) =>
          mockSignUp(name, email, password),
        restoreGuest: async () => null,
      },
    },
  };
});

const TEST_USER = { id: 'user-1', name: 'admin', email: 'admin@testuser.com' };

/** the cheapest car */
const FIRST_OFFER = [...FIXTURE_CARS].sort((a, b) => a.pricePerDay - b.pricePerDay)[0];

async function logIn() {
  await fireEvent.changeText(screen.getByPlaceholderText('you@example.com'), TEST_USER.email);
  await fireEvent.changeText(screen.getByPlaceholderText('Password'), '12345678');
  await fireEvent.press(screen.getByText('Log in'));
}

beforeEach(() => {
  mockLogin.mockReset();
  mockLogin.mockResolvedValue(TEST_USER);
  mockGuest.mockReset();
  mockGuest.mockResolvedValue(TEST_USER);
  mockSignUp.mockReset();
  mockSignUp.mockResolvedValue(TEST_USER);
});

describe('login screen', () => {
  it('stays put and shows an error when the credentials are refused', async () => {
    const { ApiError } = jest.requireActual('../src/api');
    mockLogin.mockRejectedValue(new ApiError('unauthorized', 'Wrong email or password.', 400));
    await render(<App />);

    await logIn();

    expect(await screen.findByText('Wrong email or password.')).toBeTruthy();
    // still on the login screen
    expect(screen.getByText('Find a car – no account needed')).toBeTruthy();
  });

  it('goes to the tabs on a successful login', async () => {
    await render(<App />);

    await logIn();

    expect(await screen.findByText('Search cars')).toBeTruthy();
  });
});

describe('guarded tabs', () => {
  it('gates Bookings and Account behind login for a guest', async () => {
    await render(<App />);
    await fireEvent.press(screen.getByText('Find a car – no account needed'));

    await waitFor(() => expect(screen.getByText('Search cars')).toBeTruthy());

    await fireEvent.press(screen.getByText('My Rentals'));
    expect(await screen.findByText('Your trips will show up here')).toBeTruthy();

    await fireEvent.press(screen.getByText('Profile'));
    expect(await screen.findByText('Book freely as a guest')).toBeTruthy();
  });
});

describe('profile', () => {
  it('shows the user, opens their details and logs out', async () => {
    await render(<App />);
    await logIn();
    await waitFor(() => expect(screen.getByText('Search cars')).toBeTruthy());

    await fireEvent.press(screen.getByText('Profile'));

    expect(await screen.findByText(TEST_USER.email)).toBeTruthy();
    // no bookings yet, once they have loaded: upcoming, completed and the My rentals row
    await waitFor(() => expect(screen.getAllByText('0')).toHaveLength(3));
    expect(screen.queryByText('Account ID')).toBeNull();

    await fireEvent.press(screen.getByText('Personal details'));
    expect(screen.getByText('Account ID')).toBeTruthy();
    expect(screen.getByText(TEST_USER.id)).toBeTruthy();

    await fireEvent.press(screen.getByText('Log out'));
    expect(await screen.findByText('Book freely as a guest')).toBeTruthy();
  });
});

// runs after 'profile', which expects no bookings yet: the fixture store is shared
describe('my rentals', () => {
  it('shows an empty state, then a booking as an upcoming card', async () => {
    await render(<App />);
    await logIn();
    await waitFor(() => expect(screen.getByText('Search cars')).toBeTruthy());

    await fireEvent.press(screen.getByText('My Rentals'));
    expect(await screen.findByText('No upcoming rentals')).toBeTruthy();

    await fixtureBookings.create({
      carId: FIRST_OFFER.id,
      startDate: addDays(new Date(), 3),
      endDate: addDays(new Date(), 5),
      fullName: 'Admin',
      phone: '12345678',
    });
    // the list refetches when the tab is focused again
    await fireEvent.press(screen.getByText('Profile'));
    await fireEvent.press(screen.getByText('My Rentals'));

    expect(await screen.findByText('Confirmed · in 3 days')).toBeTruthy();
    expect(screen.getByText(FIRST_OFFER.name)).toBeTruthy();
    expect(screen.getByLabelText(`Directions to ${FIRST_OFFER.location}`)).toBeTruthy();

    await fireEvent.press(screen.getByText('View car'));
    expect(await screen.findByLabelText(`${FIRST_OFFER.pricePerDay} kr per day`)).toBeTruthy();
  });
});

describe('optional account', () => {
  it('can be created from Home, and is never needed to book', async () => {
    await render(<App />);
    await fireEvent.press(screen.getByText('Find a car – no account needed'));
    expect(await screen.findByText('No account. No hassle.')).toBeTruthy();

    await fireEvent.press(
      screen.getByText('Booking often? Save your details with a free account →'),
    );
    await fireEvent.changeText(await screen.findByPlaceholderText('Your full name'), 'Iben Test');
    await fireEvent.changeText(screen.getByPlaceholderText('you@example.com'), 'iben@example.com');
    await fireEvent.changeText(screen.getByPlaceholderText('At least 8 characters'), '12345678');
    await fireEvent.press(screen.getByText('Create my free account'));

    expect(mockSignUp).toHaveBeenCalledWith('Iben Test', 'iben@example.com', '12345678');
    // logged in, so Home no longer pitches the account
    expect(await screen.findByText('Search cars')).toBeTruthy();
    expect(screen.queryByText('No account. No hassle.')).toBeNull();
  });
});

describe('booking as a guest', () => {
  async function openFirstOfferAsGuest() {
    await render(<App />);
    await fireEvent.press(screen.getByText('Find a car – no account needed'));
    // the cheapest car is in Odense
    await fireEvent.press(await screen.findByText('Where do you want to pick up?'));
    await fireEvent.press(await screen.findByText('Odense Station'));
    await fireEvent.press(screen.getByText('Search cars'));
    await fireEvent.press(await screen.findByText(FIRST_OFFER.name));
    expect(await screen.findByLabelText(`${FIRST_OFFER.pricePerDay} kr per day`)).toBeTruthy();
    await fireEvent.press(screen.getByText('Book'));
  }

  async function fillDetails() {
    await fireEvent.changeText(
      screen.getByPlaceholderText('As on your driving licence'),
      'Iben Test',
    );
    await fireEvent.changeText(screen.getByPlaceholderText('For your receipt'), 'iben@example.com');
    await fireEvent.changeText(
      screen.getByPlaceholderText('So the provider can reach you'),
      '12345678',
    );
    await fireEvent.changeText(screen.getByPlaceholderText('Age of the driver'), '25');
  }

  it('books without an account, with the dates from the search shown, not typed again', async () => {
    await openFirstOfferAsGuest();

    // no login on the way: straight to the booking, with the search's dates
    expect(await screen.findByText('Your booking')).toBeTruthy();
    expect(screen.getByText(FIRST_OFFER.name)).toBeTruthy();
    expect(screen.getByText(`${formatDay(addDays(new Date(), 1))}, 10:00`)).toBeTruthy();
    expect(screen.getByText(`${formatDay(addDays(new Date(), 4))}, 10:00`)).toBeTruthy();
    // the total, in the summary and next to the button
    expect(screen.getAllByText(`${FIRST_OFFER.pricePerDay * 3} kr`)).toHaveLength(2);

    // nothing can be booked before every detail is filled in
    expect(screen.getByRole('button', { name: '4 details left' })).toBeDisabled();

    await fillDetails();
    await fireEvent.press(screen.getByText('Confirm booking'));

    expect(mockGuest).toHaveBeenCalledWith('Iben Test', 'iben@example.com');
    expect(await screen.findByText('You are all set!')).toBeTruthy();
    expect(screen.getByText(`${FIRST_OFFER.pricePerDay * 3} kr`)).toBeTruthy();
  });

  it("asks for the driver's age at the booking and checks the provider's minimum", async () => {
    await openFirstOfferAsGuest();
    await fillDetails();
    // the Aygo's provider rents to drivers aged 21 or older
    expect(screen.getByText('Driver age · 21+')).toBeTruthy();
    await fireEvent.changeText(screen.getByPlaceholderText('Age of the driver'), '19');

    expect(screen.getByText('Sixt rents this car to drivers aged 21 or older.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();
  });

  it('stays on the booking and says why when the email cannot be used', async () => {
    const { ApiError } = jest.requireActual('../src/api');
    mockGuest.mockRejectedValue(new ApiError('invalid', 'Use a valid email.', 400));
    await openFirstOfferAsGuest();
    await fillDetails();

    await fireEvent.press(await screen.findByText('Confirm booking'));

    expect(await screen.findByText('Use a valid email.')).toBeTruthy();
    expect(screen.queryByText('You are all set!')).toBeNull();
  });
});
