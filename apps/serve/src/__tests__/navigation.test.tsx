import { afterEach, describe, expect, it } from '@jest/globals';
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

/** The real route files, relative to the Jest root directory (`apps/serve`). */
const APP_DIR = './src/app';

async function renderApp(initialUrl = '/') {
  return renderRouter(APP_DIR, { initialUrl });
}

describe('public routes', () => {
  it('shows the welcome screen at the root with the tagline and the three entry points', async () => {
    const app = await renderApp('/');
    expect(app.getPathname()).toBe('/');
    expect(screen.getByTestId('welcome-screen')).toBeOnTheScreen();
    expect(screen.getByRole('image', { name: 'SERVE' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Translating Intent to Impact' })).toBeOnTheScreen();
    expect(
      screen.getByText('Find meaningful ways to contribute to communities.'),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sign Up' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Explore opportunities' })).toBeOnTheScreen();
  });

  it('does not offer the development preview, and mentions no channel-specific onboarding', async () => {
    await renderApp('/');
    expect(screen.queryByText(/preview signed-in layout/i)).not.toBeOnTheScreen();
    expect(screen.queryByText(/whatsapp/i)).not.toBeOnTheScreen();
  });

  it('Sign Up opens the sign-up entry screen', async () => {
    const app = await renderApp('/');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign Up' }));
    expect(app.getPathname()).toBe('/sign-up');
    expect(screen.getByTestId('sign-up-screen')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Become a Servean' })).toBeOnTheScreen();
  });

  it('Sign In opens the sign-in entry screen', async () => {
    const app = await renderApp('/');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
    expect(app.getPathname()).toBe('/sign-in');
    expect(screen.getByTestId('sign-in-screen')).toBeOnTheScreen();
  });

  it('Explore opportunities opens the guest list', async () => {
    const app = await renderApp('/');
    await fireEvent.press(screen.getByRole('button', { name: 'Explore opportunities' }));
    expect(app.getPathname()).toBe('/explore');
    expect(screen.getByTestId('explore-screen')).toBeOnTheScreen();
  });
});

describe('sign-in and sign-up entry screens', () => {
  it.each(['/sign-in', '/sign-up'])(
    '%s says live sign-in is not integrated and collects nothing',
    async (url) => {
      await renderApp(url);
      expect(screen.getByText('Not available yet')).toBeOnTheScreen();
      expect(screen.getByText('Sign-in is not connected yet')).toBeOnTheScreen();
      const continueButton = screen.getByRole('button', { name: 'Continue with SERVE account' });
      expect(continueButton).toBeDisabled();
      // No credential, phone or code fields, and no simulated success.
      expect(
        screen.queryByLabelText(/password|mobile|phone|otp|code|email/i),
      ).not.toBeOnTheScreen();
      expect(screen.queryByText(/whatsapp/i)).not.toBeOnTheScreen();
    },
  );

  it('lets a visitor switch between sign-up and sign-in, and go back', async () => {
    const app = await renderApp('/sign-up');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
    expect(app.getPathname()).toBe('/sign-in');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign Up' }));
    expect(app.getPathname()).toBe('/sign-up');
  });

  it('Go back returns to the previous screen', async () => {
    const app = await renderApp('/');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Go back' }));
    expect(app.getPathname()).toBe('/');
  });
});

describe('guest exploration', () => {
  it('shows clearly labelled sample opportunities', async () => {
    await renderApp('/explore');
    expect(screen.getByText('Sample data')).toBeOnTheScreen();
    expect(screen.getByText(/not real and are not available to join/i)).toBeOnTheScreen();
    expect(screen.getAllByText('Sample')).toHaveLength(4);
    expect(screen.getByText('Teach English — Grade 6')).toBeOnTheScreen();
  });

  it('filters the sample list by search text and shows an empty state', async () => {
    await renderApp('/explore');
    const search = screen.getByLabelText('Search opportunities');
    await fireEvent.changeText(search, 'tree');
    expect(screen.getByText('Tree Plantation Drive')).toBeOnTheScreen();
    expect(screen.queryByText('Teach English — Grade 6')).not.toBeOnTheScreen();
    await fireEvent.changeText(search, 'zzz-no-match');
    expect(screen.getByText('No matching opportunities')).toBeOnTheScreen();
  });

  it('opens a sample opportunity and only links to sign-up and sign-in from it', async () => {
    const app = await renderApp('/explore');
    await fireEvent.press(
      screen.getByRole('button', { name: 'View details for Teach English — Grade 6' }),
    );
    expect(app.getPathname()).toBe('/explore/sample-1');
    expect(screen.getByTestId('opportunity-detail-screen')).toBeOnTheScreen();
    expect(screen.getByText('Sample data')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Register to nominate' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sign in to nominate' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Register to nominate' }));
    expect(app.getPathname()).toBe('/sign-up');
  });

  it('handles an unknown sample id without crashing', async () => {
    await renderApp('/explore/does-not-exist');
    expect(screen.getByTestId('opportunity-not-found')).toBeOnTheScreen();
  });

  it('Become a Servean opens sign-up', async () => {
    const app = await renderApp('/explore');
    await fireEvent.press(screen.getByRole('button', { name: 'Become a Servean' }));
    expect(app.getPathname()).toBe('/sign-up');
  });
});

describe('unknown routes', () => {
  it('shows a not-found screen with a way back', async () => {
    const app = await renderApp('/this/route/does/not/exist');
    expect(screen.getByTestId('not-found-screen')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Go to the welcome screen' }));
    expect(app.getPathname()).toBe('/');
  });
});

describe('protected routes without a session', () => {
  it.each([
    '/home',
    '/discover',
    '/sessions',
    '/deliver',
    '/more',
    '/profile',
    '/notifications',
    '/assistant',
    '/coming-soon/claims',
  ])('%s redirects to the welcome screen', async (url) => {
    const app = await renderApp(url);
    expect(app.getPathname()).toBe('/');
    expect(screen.getByTestId('welcome-screen')).toBeOnTheScreen();
    expect(screen.queryByText('Coming soon')).not.toBeOnTheScreen();
  });

  it('sends a visitor who navigates there from a public screen back to welcome', async () => {
    const app = await renderApp('/explore');
    await act(() => router.navigate('/home'));
    expect(app.getPathname()).toBe('/');
    expect(screen.getByTestId('welcome-screen')).toBeOnTheScreen();
  });
});

describe('development preview of the signed-in layout', () => {
  const original = process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW;
  afterEach(() => {
    if (original === undefined) delete process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW;
    else process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = original;
  });

  it('stays closed when the flag is false', async () => {
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'false';
    const app = await renderApp('/home');
    expect(app.getPathname()).toBe('/');
    expect(screen.queryByTestId('dev-preview-banner')).not.toBeOnTheScreen();
  });

  it('opens the tabs with a visible banner when enabled', async () => {
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'true';
    const app = await renderApp('/');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Preview signed-in layout (development only)' }),
    );
    expect(app.getPathname()).toBe('/home');
    expect(screen.getByTestId('dev-preview-banner')).toBeOnTheScreen();
    expect(screen.getByText(/you are not signed in/i)).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Hello, Servean!' })).toBeOnTheScreen();
    expect(screen.getByText('This area will be available in a future release.')).toBeOnTheScreen();
  });

  it('shows the five prototype tabs and the three header actions', async () => {
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'true';
    const app = await renderApp('/home');
    // React Navigation renders each tab as a button that reports whether it is selected.
    const tab = (name: string) => screen.getByRole('button', { name });
    for (const name of ['Home', 'Discover', 'Sessions', 'Deliver', 'More']) {
      expect(tab(name)).toBeOnTheScreen();
    }
    expect(tab('Home')).toBeSelected();
    expect(tab('Deliver')).not.toBeSelected();
    for (const name of ['Assistant', 'Notifications', 'Profile']) {
      expect(screen.getByRole('button', { name })).toBeOnTheScreen();
    }
    await fireEvent.press(tab('Deliver'));
    expect(app.getPathname()).toBe('/deliver');
    expect(tab('Deliver')).toBeSelected();
    expect(screen.getByRole('header', { name: 'My Volunteering' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Profile' }));
    expect(app.getPathname()).toBe('/profile');
  });

  it('lists the More destinations as placeholders', async () => {
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'true';
    const app = await renderApp('/more');
    await fireEvent.press(screen.getByRole('button', { name: /My Claims/ }));
    expect(app.getPathname()).toBe('/coming-soon/claims');
    expect(screen.getByRole('header', { name: 'My Claims' })).toBeOnTheScreen();
  });
});
