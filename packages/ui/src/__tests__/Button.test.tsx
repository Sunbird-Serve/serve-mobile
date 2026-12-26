import { describe, expect, it, jest } from '@jest/globals';
import { theme } from '@serve/theme';
import { render, screen, userEvent } from '@testing-library/react-native';
import { Button } from '../index';

describe('Button', () => {
  it('is exposed to assistive technology as a button named by its label', async () => {
    await render(<Button label="Sign Up" onPress={() => {}} />);
    const button = screen.getByRole('button', { name: 'Sign Up' });
    expect(button).toBeOnTheScreen();
    expect(button).toBeEnabled();
  });

  it('uses a custom accessibility label when given', async () => {
    await render(
      <Button label="Go" accessibilityLabel="Go to the welcome screen" onPress={() => {}} />,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName('Go to the welcome screen');
  });

  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await render(<Button label="Sign In" onPress={onPress} />);
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: 'Sign In' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled, and reports the disabled state', async () => {
    const onPress = jest.fn();
    await render(<Button label="Continue" disabled onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Continue' });
    expect(button).toBeDisabled();
    const user = userEvent.setup();
    await user.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows a spinner, reports busy and ignores presses while loading', async () => {
    const onPress = jest.fn();
    await render(<Button label="Saving" loading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(screen.getByTestId('button-spinner')).toBeOnTheScreen();
    expect(button).toBeBusy();
    expect(button).toBeDisabled();
    const user = userEvent.setup();
    await user.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('does not show a spinner when not loading', async () => {
    await render(<Button label="Idle" onPress={() => {}} />);
    expect(screen.queryByTestId('button-spinner')).not.toBeOnTheScreen();
    expect(screen.getByRole('button')).not.toBeBusy();
  });

  it('styles variants from design tokens', async () => {
    await render(
      <>
        <Button label="Primary" variant="primary" />
        <Button label="Secondary" variant="secondary" />
        <Button label="Text" variant="text" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveStyle({
      backgroundColor: theme.colors.action.primary.background,
    });
    expect(screen.getByRole('button', { name: 'Secondary' })).toHaveStyle({
      backgroundColor: theme.colors.action.secondary.background,
      borderColor: theme.colors.action.secondary.border,
    });
    expect(screen.getByRole('button', { name: 'Text' })).toHaveStyle({
      backgroundColor: 'transparent',
    });
  });

  it('meets the minimum touch target and radius tokens', async () => {
    await render(<Button label="Target" />);
    expect(screen.getByRole('button')).toHaveStyle({
      minHeight: theme.layout.minTouchTarget,
      borderRadius: theme.radii.md,
    });
  });

  it('dims when disabled using the disabled opacity token', async () => {
    await render(<Button label="Dim" disabled />);
    expect(screen.getByRole('button')).toHaveStyle({ opacity: theme.states.disabledOpacity });
  });
});
