import { InjectionToken, Provider } from '@angular/core';

export interface ApiConfig {
  /** Base of every API call, without a trailing slash. */
  apiUrl: string;
}

export const API_CONFIG = new InjectionToken<ApiConfig>('API_CONFIG');

export const provideApiConfig = (config: ApiConfig): Provider => ({ provide: API_CONFIG, useValue: config });
