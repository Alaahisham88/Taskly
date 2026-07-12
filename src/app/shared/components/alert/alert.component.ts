import { Component, computed, input } from '@angular/core';

export type AlertType = 'success' | 'error' | 'warning' | 'info';

export interface AlertMessage {
  type: AlertType;
  text: string;
}

export const ALERT_CONFIG = {
  success: {
    classes: 'bg-success-container text-check-success',
    icon: 'icon-solidSelcted',
  },
  error: {
    classes: 'bg-warning-container text-error',
    icon: 'icon-solidError',
  },
  warning: {
    classes: 'bg-warning-bg text-warning',
    icon: 'icon-error',
  },
  info: {
    classes: 'bg-info-container text-info',
    icon: 'icon-details',
  },
} as const;

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [],
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.scss',
})
export class AlertComponent {
  type = input.required<AlertType>();

  message = input.required<string>();

  style = computed(() => ALERT_CONFIG[this.type()]);
}
