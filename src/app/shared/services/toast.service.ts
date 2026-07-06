import { Injectable, signal } from '@angular/core';
import { Subject, switchMap, timer } from 'rxjs';

export interface Toast {
  message: string;
  type: 'success' | 'error';
  visible: boolean;
}
@Injectable({
  providedIn: 'root',
})
export class ToastService {
  toast = signal<Toast>({
    message: '',
    type: 'success',
    visible: false,
  });

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }
  private show(message: string, type: 'success' | 'error'): void {
    this.toast.set({
      message,
      type,
      visible: true,
    });

    this.toastTrigger$.next();
  }

  private toastTrigger$ = new Subject<void>();

  constructor() {
    this.toastTrigger$.pipe(switchMap(() => timer(3000))).subscribe(() => {
      this.hide();
    });
  }

  private hide(): void {
    this.toast.update((toast) => ({
      ...toast,
      visible: false,
    }));
  }
}
