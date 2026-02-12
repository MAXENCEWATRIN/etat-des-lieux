import axios from 'axios';

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
}

function createApiError(message: string, statusCode?: number, code?: string): ApiError {
  const error = new Error(message) as ApiError;
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Une erreur inattendue est survenue';
}

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// When sending FormData, remove the default Content-Type header
// so that Axios auto-sets multipart/form-data with the correct boundary
apiClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const data = error.response.data;
      const message = data?.message || 'Une erreur est survenue';
      const statusCode = error.response.status;
      const code = data?.code;
      return Promise.reject(createApiError(message, statusCode, code));
    }
    if (error.request) {
      return Promise.reject(
        createApiError('Erreur reseau - verifiez votre connexion', undefined, 'NETWORK_ERROR'),
      );
    }
    return Promise.reject(error);
  }
);
