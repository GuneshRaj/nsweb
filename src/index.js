const express = require('express');
const path = require('path');
const createNSWebMiddleware = require('./middleware/nswebMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files (CSS, JS, images)
app.use('/css', express.static(path.join(__dirname, '../public/css')));
app.use('/js', express.static(path.join(__dirname, '../public/js')));

// Apply NSWeb middleware
app.use(createNSWebMiddleware({
  viewsDir: path.join(__dirname, '../views')
}));

// Fallback 404 handler
app.use((req, res) => {
  res.status(404).send(`
    <html>
      <head><title>404 Not Found</title></head>
      <body>
        <h1>404 - Page Not Found</h1>
        <p>The page "${req.path}" could not be found.</p>
        <p><a href="/">Go to Home</a></p>
      </body>
    </html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log('╔════════════════════════════════════════╗');
  console.log('║         NSWeb Framework v1.0           ║');
  console.log('║  NativeScript-style Web Development    ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log('');
  console.log('Available pages:');
  console.log(`   • http://localhost:${PORT}/        (home)`);
  console.log(`   • http://localhost:${PORT}/home`);
  console.log(`   • http://localhost:${PORT}/listStudent`);
  console.log('');
});
