import { createApp } from './app.js';

const PORT = process.argv[2] || process.env.API_PORT || 5505;
const app = createApp();

app.listen(PORT, () => {
  console.log(`Server running at http://127.0.0.1:${PORT}/api`);
});