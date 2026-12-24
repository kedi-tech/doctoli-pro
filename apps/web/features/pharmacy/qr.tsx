'use client';

import { QRCodeSVG } from 'qrcode.react';

/** react-native-qrcode-svg's props, rendered with qrcode.react. */
export default function QRCode({ value, size = 148 }: { value: string; size?: number }) {
  return <QRCodeSVG value={value} size={size} level="M" />;
}
