import { afterEach, describe, expect, it } from '@jest/globals';
import { isDevPreviewEnabled } from '@/config/devPreview';
import { canEnterSignedInArea, useSession } from '@/features/auth/session';

const globals = globalThis as unknown as { __DEV__: boolean };
const originalDev = globals.__DEV__;
const originalFlag = process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW;

afterEach(() => {
  globals.__DEV__ = originalDev;
  if (originalFlag === undefined) delete process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW;
  else process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = originalFlag;
});

describe('signed-in area boundary', () => {
  it('has no session by default, so the signed-in area is closed', () => {
    delete process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW;
    expect(useSession()).toEqual({ status: 'signed-out' });
    expect(canEnterSignedInArea(useSession())).toBe(false);
  });

  it('only a signed-in or dev-preview session may enter', () => {
    expect(canEnterSignedInArea({ status: 'signed-out' })).toBe(false);
    expect(canEnterSignedInArea({ status: 'signed-in' })).toBe(true);
    expect(canEnterSignedInArea({ status: 'dev-preview' })).toBe(true);
  });

  it('the preview needs both the development flag and the environment variable', () => {
    globals.__DEV__ = true;
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'true';
    expect(isDevPreviewEnabled()).toBe(true);
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'false';
    expect(isDevPreviewEnabled()).toBe(false);
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = '1';
    expect(isDevPreviewEnabled()).toBe(false);
  });

  it('the preview can never be enabled in a production build, whatever the environment says', () => {
    globals.__DEV__ = false;
    process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW = 'true';
    expect(isDevPreviewEnabled()).toBe(false);
    expect(useSession()).toEqual({ status: 'signed-out' });
  });
});
