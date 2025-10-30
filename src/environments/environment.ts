export const environment = {
  production: false,
  api: {
    baseUrl: 'http://localhost:3000/api',
    mockEnabled: true, // ← Переключайте здесь: true = mock, false = реальный API
    timeout: 10000
  }
};
