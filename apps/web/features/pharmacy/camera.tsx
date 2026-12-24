'use client';

/**
 * expo-camera's CameraView/useCameraPermissions for QR scanning, on the web
 * (getUserMedia + @zxing/browser, loaded only when a scanner opens).
 * Browsers allow the camera on HTTPS or localhost only.
 */

import type { IScannerControls } from '@zxing/browser';
import { useCallback, useEffect, useRef, useState } from 'react';

import { toCss, type StyleProp } from '@/features/pharmacy/rn';

type Permission = { granted: boolean; canAskAgain: boolean };

export function useCameraPermissions(): [Permission | null, () => Promise<Permission>] {
  const [permission, setPermission] = useState<Permission | null>(null);
  const request = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      stream.getTracks().forEach((t) => t.stop());
      const next = { granted: true, canAskAgain: true };
      setPermission(next);
      return next;
    } catch {
      const next = { granted: false, canAskAgain: false };
      setPermission(next);
      return next;
    }
  }, []);
  return [permission, request];
}

export function CameraView({
  style,
  onBarcodeScanned,
}: {
  style?: StyleProp;
  facing?: 'back' | 'front';
  barcodeScannerSettings?: { barcodeTypes: string[] };
  onBarcodeScanned?: (result: { data: string }) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const callback = useRef(onBarcodeScanned);
  useEffect(() => {
    callback.current = onBarcodeScanned;
  }, [onBarcodeScanned]);

  useEffect(() => {
    let controls: IScannerControls | undefined;
    let stopped = false;
    void (async () => {
      const { BrowserQRCodeReader } = await import('@zxing/browser');
      if (stopped || !video.current) return;
      controls = await new BrowserQRCodeReader().decodeFromConstraints(
        { video: { facingMode: 'environment' } },
        video.current,
        (result) => {
          if (result) callback.current?.({ data: result.getText() });
        },
      );
      if (stopped) controls.stop();
    })();
    return () => {
      stopped = true;
      controls?.stop();
    };
  }, []);

  return <video ref={video} muted playsInline className="h-full w-full bg-black object-cover" style={toCss(style)} />;
}
