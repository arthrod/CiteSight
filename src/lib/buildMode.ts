/**
 * Build mode utilities for dual deployment strategy
 *
 * self-hosted: Minimal UI, validation tool as homepage
 * marketing: Full landing page with promotional content
 */

export type BuildMode = 'self-hosted' | 'marketing';

/**
 * Get the current build mode from environment variables
 * Defaults to 'self-hosted' if not specified
 */
export function getBuildMode(): BuildMode {
  const mode = import.meta.env.VITE_BUILD_MODE;
  if (mode === 'marketing') {
    return 'marketing';
  }
  return 'self-hosted';
}

/**
 * Check if running in self-hosted mode
 */
export function isSelfHosted(): boolean {
  return getBuildMode() === 'self-hosted';
}

/**
 * Check if running in marketing mode
 */
export function isMarketing(): boolean {
  return getBuildMode() === 'marketing';
}

/**
 * Get the application version from package.json
 */
export function getAppVersion(): string {
  return import.meta.env.VITE_APP_VERSION || '0.1.0';
}
