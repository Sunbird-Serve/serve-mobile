/**
 * Regression tests for the corrections from the physical-device review.
 */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { theme } from '@serve/theme';
import { render, screen as rntl, within } from '@testing-library/react-native';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { DevPreviewBanner } from '@/components/DevPreviewBanner';
import { sampleOpportunities } from '@/dev-fixtures/sample-opportunities';

const APP_DIR = './src/app';
const STATUS_BAR = 24;
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: STATUS_BAR, right: 0, bottom: 34, left: 0 },
};

describe('header safe areas', () => {
  it('applies the top inset once, on the header container', async () => {
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <AppHeader mode="public" />
      </SafeAreaProvider>,
    );
    expect(rntl.getByTestId('app-header')).toHaveStyle({ paddingTop: STATUS_BAR });
    // The logo row itself has no top padding, so the inset is not applied twice.
    expect(rntl.getByTestId('app-header-row')).not.toHaveStyle({ paddingTop: STATUS_BAR });
  });

  it('places the preview banner inside the header, below the status bar inset', async () => {
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <AppHeader mode="signed-in" banner={<DevPreviewBanner />} />
      </SafeAreaProvider>,
    );
    const header = rntl.getByTestId('app-header');
    expect(header).toHaveStyle({ paddingTop: STATUS_BAR });
    expect(within(header).getByTestId('dev-preview-banner')).toBeOnTheScreen();
    // Order inside the header: inset padding, then the banner, then the logo row.
    const [first, second] = header.children as unknown as { props: { testID?: string } }[];
    expect(first.props.testID).toBe('dev-preview-banner');
    expect(second).toBeDefined();
  });

  it('uses the enlarged header logo while keeping the logo aspect ratio', async () => {
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <AppHeader mode="public" />
      </SafeAreaProvider>,
    );
    const logo = rntl.getByTestId('app-header-logo');
    expect(theme.layout.headerLogoHeight).toBe(52);
    expect(logo).toHaveProp('height', 52);
    expect(logo).toHaveProp('width', (52 * 740) / 1064);
  });
});

describe('signed-in preview layout', () => {
  const original = process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW;
  afterEach(() => {
    if (original === undefined) delete process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW;
    else process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = original;
  });

  it('renders the banner within the header, not above the navigator', async () => {
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'true';
    await renderRouter(APP_DIR, { initialUrl: '/home' });
    const header = screen.getByTestId('app-header');
    expect(within(header).getByTestId('dev-preview-banner')).toBeOnTheScreen();
    expect(screen.getAllByTestId('dev-preview-banner')).toHaveLength(1);
  });

  it('shows a right chevron on every navigable More card', async () => {
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'true';
    await renderRouter(APP_DIR, { initialUrl: '/more' });
    for (const id of [
      'profile',
      'claims',
      'credential-wallet',
      'consents',
      'community',
      'saved-opportunities',
      'settings',
    ]) {
      const card = screen.getByTestId(`more-${id}`);
      expect(
        within(card).getByTestId(`more-${id}-chevron`, { includeHiddenElements: true }),
      ).toBeTruthy();
    }
    // The chevron is decorative, so the card is announced only by its text.
    expect(
      screen.getByRole('button', { name: 'My Claims. Declarations and attestations' }),
    ).toBeOnTheScreen();
  });
});

describe('sample opportunities cannot start a real nomination', () => {
  let fetchSpy: jest.Mock;
  beforeEach(() => {
    fetchSpy = jest.fn(() => Promise.reject(new Error('network is not allowed in this test')));
    (globalThis as { fetch: unknown }).fetch = fetchSpy;
  });

  it.each(sampleOpportunities.map((opportunity) => [opportunity.id]))(
    'sample %s only leads to the sign-in entry screens, which cannot submit anything',
    async (id) => {
      const app = await renderRouter(APP_DIR, { initialUrl: `/explore/${id}` });
      expect(
        screen.getByText(/this is a sample, so you cannot nominate for it/i),
      ).toBeOnTheScreen();
      expect(screen.queryByRole('button', { name: /^nominate$|submit/i })).not.toBeOnTheScreen();

      await fireEvent.press(screen.getByRole('button', { name: 'Register to nominate' }));
      expect(app.getPathname()).toBe('/sign-up');
      // No opportunity is carried into sign-up, so nothing can be nominated later.
      expect(app.getSearchParams()).toEqual({});
      expect(screen.getByRole('button', { name: 'Continue with SERVE account' })).toBeDisabled();

      expect(fetchSpy).not.toHaveBeenCalled();
    },
  );
});
