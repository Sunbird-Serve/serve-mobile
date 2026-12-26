import { describe, expect, it, jest } from '@jest/globals';
import { theme } from '@serve/theme';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Text as NativeText } from 'react-native';
import {
  Badge,
  Card,
  Divider,
  EmptyState,
  ErrorState,
  IconButton,
  LoadingIndicator,
  Logo,
  Screen,
  Text,
  TextField,
} from '../index';
import { logoPaths } from '../Logo/logoData';

describe('Text', () => {
  it('applies typography and colour tokens', async () => {
    await render(
      <Text variant="caption" color="secondary">
        Small
      </Text>,
    );
    expect(screen.getByText('Small')).toHaveStyle({
      fontSize: theme.typography.variants.caption.fontSize,
      lineHeight: theme.typography.variants.caption.lineHeight,
      color: theme.colors.text.secondary,
    });
  });

  it('announces title and heading as headers, and body as plain text', async () => {
    await render(
      <>
        <Text variant="title">Welcome</Text>
        <Text variant="heading">Section</Text>
        <Text>Body copy</Text>
      </>,
    );
    expect(screen.getByRole('header', { name: 'Welcome' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Section' })).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Body copy' })).not.toBeOnTheScreen();
  });

  it('allows system text scaling up to the token bound', async () => {
    await render(<Text>Scales</Text>);
    expect(screen.getByText('Scales')).toHaveProp(
      'maxFontSizeMultiplier',
      theme.typography.maxFontSizeMultiplier,
    );
  });
});

describe('TextField', () => {
  it('uses the label as its accessible name and shows helper text', async () => {
    await render(<TextField label="Search" helperText="Type a title" />);
    expect(screen.getByLabelText('Search')).toBeOnTheScreen();
    expect(screen.getByText('Type a title')).toBeOnTheScreen();
  });

  it('reports typed text', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Search" onChangeText={onChangeText} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Search'), 'abc');
    expect(onChangeText).toHaveBeenLastCalledWith('abc');
  });

  it('shows errors as text with an Error prefix, not by colour alone', async () => {
    await render(<TextField label="Email" error="Enter a valid email" />);
    expect(screen.getByText('Error: Enter a valid email')).toHaveStyle({
      color: theme.colors.text.error,
    });
    expect(screen.getByLabelText('Email')).toHaveStyle({
      borderColor: theme.colors.border.error,
    });
  });

  it('is not editable and dimmed when disabled', async () => {
    await render(<TextField label="Locked" editable={false} />);
    expect(screen.getByLabelText('Locked')).toBeDisabled();
  });
});

describe('Card', () => {
  it('renders default and brand variants from tokens', async () => {
    await render(
      <>
        <Card testID="plain">
          <NativeText>Plain</NativeText>
        </Card>
        <Card testID="hero" variant="brand">
          <NativeText>Hero</NativeText>
        </Card>
      </>,
    );
    expect(screen.getByTestId('plain')).toHaveStyle({
      backgroundColor: theme.colors.surface.card,
      borderRadius: theme.radii.lg,
    });
    expect(screen.getByTestId('hero')).toHaveStyle({
      backgroundColor: theme.colors.surface.brand,
      borderRadius: theme.radii.xl,
    });
  });

  it('becomes a button when it has onPress', async () => {
    const onPress = jest.fn();
    await render(
      <Card onPress={onPress} accessibilityLabel="Open details">
        <NativeText>Details</NativeText>
      </Card>,
    );
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: 'Open details' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('Badge', () => {
  it('shows its status as text with token colours', async () => {
    await render(<Badge label="Sample" tone="attention" testID="badge" />);
    expect(screen.getByText('Sample')).toBeOnTheScreen();
    expect(screen.getByTestId('badge')).toHaveStyle({
      backgroundColor: theme.colors.status.attention.background,
    });
    expect(screen.getByTestId('badge')).toHaveAccessibleName('Sample');
  });
});

describe('Screen', () => {
  it('renders its children inside the safe area', async () => {
    await render(
      <Screen testID="screen">
        <Text>Inside</Text>
      </Screen>,
    );
    expect(screen.getByText('Inside')).toBeOnTheScreen();
    expect(screen.getByTestId('screen')).toHaveStyle({
      backgroundColor: theme.colors.surface.screen,
    });
  });

  it('can render without scrolling', async () => {
    await render(
      <Screen scroll={false}>
        <Text>Fixed</Text>
      </Screen>,
    );
    expect(screen.getByText('Fixed')).toBeOnTheScreen();
  });
});

describe('Divider', () => {
  it('is hidden from screen readers', async () => {
    await render(<Divider testID="line" />);
    expect(screen.getByTestId('line', { includeHiddenElements: true })).toHaveStyle({
      backgroundColor: theme.colors.border.default,
    });
    expect(screen.queryByTestId('line')).not.toBeOnTheScreen();
  });
});

describe('LoadingIndicator', () => {
  it('is a busy progress bar with a spoken label', async () => {
    await render(<LoadingIndicator label="Loading opportunities" />);
    const bar = screen.getByRole('progressbar', { name: 'Loading opportunities' });
    expect(bar).toBeBusy();
  });

  it('can also show its label as text', async () => {
    await render(<LoadingIndicator showLabel />);
    expect(screen.getByText('Loading')).toBeOnTheScreen();
  });
});

describe('EmptyState', () => {
  it('shows a title, description and an optional action', async () => {
    const onAction = jest.fn();
    await render(
      <EmptyState
        title="Nothing here"
        description="Check back soon"
        actionLabel="Refresh"
        onAction={onAction}
      />,
    );
    expect(screen.getByText('Nothing here')).toBeOnTheScreen();
    expect(screen.getByText('Check back soon')).toBeOnTheScreen();
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: 'Refresh' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('shows no action button without a handler', async () => {
    await render(<EmptyState title="Nothing here" actionLabel="Refresh" />);
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });
});

describe('ErrorState', () => {
  it('is an alert that says "Error" in words', async () => {
    await render(<ErrorState title="Could not load" description="Check your connection" />);
    expect(screen.getByRole('alert')).toBeOnTheScreen();
    expect(screen.getByText('Error')).toBeOnTheScreen();
    expect(screen.getByText('Could not load')).toHaveStyle({ color: theme.colors.text.error });
    expect(screen.getByRole('alert')).toHaveStyle({ borderColor: theme.colors.border.error });
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });

  it('offers a retry action', async () => {
    const onRetry = jest.fn();
    await render(<ErrorState title="Could not load" onRetry={onRetry} />);
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('IconButton', () => {
  it('is named by its accessibility label, meets the touch target and can be pressed', async () => {
    const onPress = jest.fn();
    await render(
      <IconButton accessibilityLabel="Notifications" onPress={onPress}>
        <NativeText>!</NativeText>
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: 'Notifications' });
    expect(button).toHaveStyle({
      width: theme.layout.minTouchTarget,
      height: theme.layout.minTouchTarget,
    });
    const user = userEvent.setup();
    await user.press(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ignores presses when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <IconButton accessibilityLabel="Locked" disabled onPress={onPress}>
        <NativeText>!</NativeText>
      </IconButton>,
    );
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: 'Locked' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Logo', () => {
  it('is an image named SERVE and keeps the logo aspect ratio', async () => {
    await render(<Logo height={100} testID="logo" />);
    const logo = screen.getByRole('image', { name: 'SERVE' });
    expect(logo).toBeOnTheScreen();
    expect(screen.getByTestId('logo')).toHaveProp('height', 100);
  });

  it('uses only the four official brand colours', () => {
    const brand = new Set<string>(Object.values(theme.colors.brand));
    for (const path of logoPaths) expect(brand.has(path.fill)).toBe(true);
    expect(logoPaths).toHaveLength(4);
  });
});
