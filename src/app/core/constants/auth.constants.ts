export const AUTH_CONSTANTS = {
  STORAGE_KEYS: {
    SESSION: 'session',
  },
  ROUTES: {
    LOGIN: '/login',
    PROJECT: '/project',
    SIGN_UP: '/sign-up',
    FORGOT_PASSWORD: '/forgot-password',
  },
  ERROR_MESSAGES: {
    INVALID_CREDENTIALS: 'Email or password is incorrect.',
    GENERIC_ERROR: 'Something went wrong. Please try again.',
    PASSWORD_RESET_FAILED: 'Failed to send password reset link.',
  },
  SUCCESS_MESSAGES: {
    PASSWORD_RESET_LINK_SENT:
      'If an account exists with this email, we’ve sent a password reset link.',
  },
} as const;

// git switch -c feature/breadcrumb

// git branch

// git add .

// git commit -m "feat: create reusable header breadcrumb component

// git push -u origin feature/breadcrumb

// git checkout main

// git pull origin main
