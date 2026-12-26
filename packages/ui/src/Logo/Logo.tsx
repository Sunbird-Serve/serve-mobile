import { theme } from '@serve/theme';
import Svg, { Path } from 'react-native-svg';
import { logoHeight, logoPaths, logoViewBox, logoWidth } from './logoData';

export interface LogoProps {
  /** Rendered height. Width follows the logo's aspect ratio. Defaults to the header logo height. */
  height?: number;
  accessibilityLabel?: string;
  testID?: string;
}

/** The official SERVE logo, drawn natively as a vector (no image file, no WebView). */
export function Logo({
  height = theme.layout.headerLogoHeight,
  accessibilityLabel = 'SERVE',
  testID,
}: LogoProps) {
  const width = (height * logoWidth) / logoHeight;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={logoViewBox}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      {logoPaths.map((path) => (
        <Path key={path.fill} d={path.d} fill={path.fill} fillRule={path.fillRule} />
      ))}
    </Svg>
  );
}
