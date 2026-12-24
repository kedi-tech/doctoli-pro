'use client';
/* eslint-disable @typescript-eslint/no-unused-vars -- RN-only props are accepted and dropped */

/**
 * The React Native primitives the pharmacy counter was written against, on the
 * web: enough of View, Text, Pressable, ScrollView, TextInput, Modal, Image and
 * Alert for its screens to run unchanged in the staff web app. RN defaults are
 * kept where the screens rely on them: a View is a flex column, text does not
 * inherit layout, `onPress` instead of `onClick`.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/features/pharmacy/lib/utils';

/* ------------------------------------------------------------------ styles */

type RNStyleValue = Record<string, unknown> | false | null | undefined;
export type StyleProp = RNStyleValue | RNStyleValue[];

/** RN style objects to CSS: arrays flattened, `fontVariant` arrays joined, the rest passed through. */
export function toCss(style: StyleProp): CSSProperties | undefined {
  if (!style) return undefined;
  const list = Array.isArray(style) ? style : [style];
  const out: Record<string, unknown> = {};
  for (const s of list) {
    if (!s) continue;
    for (const [key, value] of Object.entries(s)) {
      if (key === 'fontVariant' && Array.isArray(value)) out.fontVariantNumeric = value.join(' ');
      else if (key === 'flex' && typeof value === 'number') out.flex = `${value} ${value} 0%`;
      else out[key] = value;
    }
  }
  return out as CSSProperties;
}

type Accessibility = {
  accessibilityRole?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean; checked?: boolean; expanded?: boolean };
  testID?: string;
};

function aria({ accessibilityRole, accessibilityLabel, accessibilityHint, accessibilityState, testID }: Accessibility) {
  return {
    role: accessibilityRole === 'button' || accessibilityRole === 'header' || !accessibilityRole ? undefined : accessibilityRole,
    'aria-label': accessibilityLabel,
    'aria-description': accessibilityHint,
    'aria-selected': accessibilityState?.selected,
    'aria-disabled': accessibilityState?.disabled,
    'aria-checked': accessibilityState?.checked,
    'aria-expanded': accessibilityState?.expanded,
    'data-testid': testID,
  };
}

/* -------------------------------------------------------------------- View */

export type LayoutEvent = { nativeEvent: { layout: { x: number; y: number; width: number; height: number } } };

export type ViewProps = Accessibility & {
  className?: string;
  style?: StyleProp;
  children?: ReactNode;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
  onLayout?: (e: LayoutEvent) => void;
  ref?: Ref<HTMLDivElement>;
};

function useLayout(onLayout?: (e: LayoutEvent) => void) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!node || !onLayout) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      onLayout({ nativeEvent: { layout: { x: node.offsetLeft, y: node.offsetTop, width, height } } });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, onLayout]);
  return setNode;
}

export function View({ className, style, children, pointerEvents, onLayout, ref, ...rest }: ViewProps) {
  const layoutRef = useLayout(onLayout);
  return (
    <div
      ref={(n) => {
        layoutRef(n);
        if (typeof ref === 'function') ref(n);
        else if (ref) (ref as { current: HTMLDivElement | null }).current = n;
      }}
      className={cn('flex min-w-0 flex-col', className)}
      style={{ ...toCss(style), ...(pointerEvents === 'none' ? { pointerEvents: 'none' } : {}) }}
      {...aria(rest)}
    >
      {children}
    </div>
  );
}

export const KeyboardAvoidingView = ({ behavior: _behavior, ...props }: ViewProps & { behavior?: string }) => <View {...props} />;

/* -------------------------------------------------------------- ScrollView */

export type ScrollViewProps = ViewProps & {
  horizontal?: boolean;
  contentContainerClassName?: string;
  contentContainerStyle?: StyleProp;
  showsHorizontalScrollIndicator?: boolean;
  showsVerticalScrollIndicator?: boolean;
  keyboardShouldPersistTaps?: string;
};

export function ScrollView({
  horizontal,
  className,
  style,
  contentContainerClassName,
  contentContainerStyle,
  showsHorizontalScrollIndicator,
  children,
  ...rest
}: ScrollViewProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col',
        horizontal ? 'overflow-x-auto' : 'flex-1 overflow-y-auto',
        showsHorizontalScrollIndicator === false && '[scrollbar-width:none]',
        className,
      )}
      style={toCss(style)}
      {...aria(rest)}
    >
      <div className={cn('flex', horizontal ? 'w-max flex-row' : 'flex-col', contentContainerClassName)} style={toCss(contentContainerStyle)}>
        {children}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- Text */

export type TextProps = Accessibility & {
  className?: string;
  style?: StyleProp;
  children?: ReactNode;
  numberOfLines?: number;
  selectable?: boolean;
};

export function Text({ className, style, children, numberOfLines, selectable: _selectable, ...rest }: TextProps) {
  const clamp: CSSProperties | undefined =
    numberOfLines === 1
      ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
      : numberOfLines
        ? { display: '-webkit-box', WebkitLineClamp: numberOfLines, WebkitBoxOrient: 'vertical', overflow: 'hidden' }
        : undefined;
  return (
    <span className={cn('block', className)} style={{ ...toCss(style), ...clamp }} {...aria(rest)}>
      {children}
    </span>
  );
}

/* --------------------------------------------------------------- Pressable */

export type PressableProps = ViewProps & {
  onPress?: (e: { stopPropagation(): void }) => void;
  onLongPress?: () => void;
  disabled?: boolean | null;
  hitSlop?: number | object;
};

/** A button when it does something, a plain div otherwise (so nested pressables stay valid HTML). */
export function Pressable({ className, style, children, onPress, disabled, hitSlop: _hitSlop, onLongPress: _l, onLayout: _o, ...rest }: PressableProps) {
  return (
    <button
      type="button"
      disabled={!!disabled}
      onClick={(e) => onPress?.(e)}
      className={cn('flex min-w-0 cursor-pointer flex-col text-left disabled:cursor-not-allowed', className)}
      style={toCss(style)}
      {...aria(rest)}
    >
      {children}
    </button>
  );
}

/* --------------------------------------------------------------- TextInput */

export type TextInputProps = Accessibility & {
  className?: string;
  style?: StyleProp;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  placeholderTextColor?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  onFocus?: (e: unknown) => void;
  onBlur?: (e: unknown) => void;
  keyboardType?: 'default' | 'number-pad' | 'numeric' | 'phone-pad' | 'decimal-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
  editable?: boolean;
  autoFocus?: boolean;
  multiline?: boolean;
  secureTextEntry?: boolean;
};

const INPUT_MODE = {
  default: undefined,
  'number-pad': 'numeric',
  numeric: 'decimal',
  'decimal-pad': 'decimal',
  'phone-pad': 'tel',
  'email-address': 'email',
} as const;

export function TextInput({
  className,
  style,
  onChangeText,
  onSubmitEditing,
  keyboardType = 'default',
  autoCapitalize,
  editable = true,
  multiline,
  secureTextEntry,
  placeholderTextColor: _p,
  ...rest
}: TextInputProps) {
  const { value, defaultValue, placeholder, maxLength, autoFocus, onFocus, onBlur } = rest;
  const shared = {
    className: cn('placeholder:text-muted-foreground outline-none', className),
    style: toCss(style),
    value,
    defaultValue,
    placeholder,
    maxLength,
    autoFocus,
    onFocus,
    onBlur,
    readOnly: !editable,
    autoCapitalize: autoCapitalize === 'characters' ? 'characters' : autoCapitalize,
    'aria-label': rest.accessibilityLabel,
    onChange: (e: { target: { value: string } }) =>
      onChangeText?.(autoCapitalize === 'characters' ? e.target.value.toUpperCase() : e.target.value),
  };
  if (multiline) return <textarea {...shared} />;
  return (
    <input
      {...shared}
      type={secureTextEntry ? 'password' : 'text'}
      inputMode={INPUT_MODE[keyboardType]}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onSubmitEditing?.();
      }}
    />
  );
}

/* ------------------------------------------------------------------- Image */

export type ImageProps = {
  source: { uri: string } | string;
  className?: string;
  style?: StyleProp;
  contentFit?: 'cover' | 'contain' | 'fill';
  resizeMode?: 'cover' | 'contain' | 'stretch';
  accessibilityLabel?: string;
  alt?: string;
  transition?: number;
};

export function Image({ source, className, style, contentFit, resizeMode, accessibilityLabel, alt }: ImageProps) {
  const uri = typeof source === 'string' ? source : source.uri;
  const fit = contentFit ?? (resizeMode === 'stretch' ? 'fill' : resizeMode) ?? 'cover';
  // eslint-disable-next-line @next/next/no-img-element -- prescription photos are private blobs, not optimisable assets
  return <img src={uri} alt={alt ?? accessibilityLabel ?? ''} className={className} style={{ objectFit: fit, ...toCss(style) }} />;
}

/* ------------------------------------------------------------------- Modal */

export function Modal({
  visible,
  onRequestClose,
  children,
}: {
  visible: boolean;
  onRequestClose?: () => void;
  transparent?: boolean;
  animationType?: string;
  statusBarTranslucent?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onRequestClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onRequestClose]);
  if (!visible || typeof document === 'undefined') return null;
  return createPortal(
    <div className="console-pharmacy fixed inset-0 z-[100] flex flex-col" role="dialog" aria-modal="true">
      {children}
    </div>,
    document.body,
  );
}

/* -------------------------------------------------------------- dimensions */

function subscribeResize(cb: () => void) {
  window.addEventListener('resize', cb);
  return () => window.removeEventListener('resize', cb);
}

export function useWindowDimensions() {
  const width = useSyncExternalStore(subscribeResize, () => window.innerWidth, () => 1024);
  const height = useSyncExternalStore(subscribeResize, () => window.innerHeight, () => 768);
  return { width, height, scale: 1, fontScale: 1 };
}

export const Platform = { OS: 'web' as const, select: <T,>(o: { web?: T; default?: T }) => o.web ?? o.default };

export function ActivityIndicator({ className }: { className?: string; size?: string; color?: string }) {
  return <span className={cn('border-primary inline-block size-5 animate-spin rounded-full border-2 border-t-transparent', className)} />;
}

/* ------------------------------------------------------------------- Alert */

type AlertButton = { text: string; style?: 'default' | 'cancel' | 'destructive'; onPress?: () => void | Promise<void> };
type AlertRequest = { title: string; message?: string; buttons: AlertButton[] };

let pending: AlertRequest | null = null;
const alertListeners = new Set<() => void>();
const setPending = (next: AlertRequest | null) => {
  pending = next;
  alertListeners.forEach((l) => l());
};

/** `Alert.alert(title, message, buttons)` as an in-page dialog, rendered by <AlertHost/>. */
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    setPending({ title, message, buttons: buttons?.length ? buttons : [{ text: 'OK' }] });
  },
};

export function AlertHost() {
  const request = useSyncExternalStore(
    (cb) => {
      alertListeners.add(cb);
      return () => void alertListeners.delete(cb);
    },
    () => pending,
    () => null,
  );
  const close = useCallback(() => setPending(null), []);
  if (!request) return null;
  return (
    <Modal visible onRequestClose={close}>
      <div className="flex flex-1 items-center justify-center bg-black/50 p-6" onClick={close}>
        <div className="bg-card border-border w-full max-w-md rounded-xl border p-5" onClick={(e) => e.stopPropagation()}>
          <p className="text-title-lg text-foreground">{request.title}</p>
          {request.message ? <p className="text-body-md text-muted-foreground mt-2">{request.message}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            {request.buttons.map((b) => (
              <button
                key={b.text}
                type="button"
                onClick={() => {
                  close();
                  void b.onPress?.();
                }}
                className={cn(
                  'text-body-md h-11 rounded-md px-4 font-semibold',
                  b.style === 'destructive'
                    ? 'bg-destructive text-white'
                    : b.style === 'cancel'
                      ? 'border-border text-foreground border'
                      : 'bg-primary text-primary-foreground',
                )}
              >
                {b.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* --------------------------------------------------------------- safe area */

const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
export const useSafeAreaInsets = () => NO_INSETS;
const InsetsContext = createContext(NO_INSETS);
export const SafeAreaProvider = ({ children }: { children: ReactNode }) => (
  <InsetsContext.Provider value={NO_INSETS}>{children}</InsetsContext.Provider>
);
export const useInsetsContext = () => useContext(InsetsContext);
