'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * HOC that translates string props via i18next using the string itself as the key.
 * Non-string props are passed through unchanged.
 */
export function withTranslation<P extends object>(WrappedComponent: React.ComponentType<P>) {
  function WithTranslation(props: P) {
    const { t } = useTranslation();

    const translatedProps = Object.fromEntries(
      Object.entries(props as Record<string, unknown>).map(([key, value]) => [
        key,
        typeof value === 'string' ? t(value) : value,
      ])
    ) as P;

    return <WrappedComponent {...translatedProps} />;
  }

  const wrappedName = WrappedComponent.displayName || WrappedComponent.name || 'Component';
  WithTranslation.displayName = `withTranslation(${wrappedName})`;

  return WithTranslation;
}
