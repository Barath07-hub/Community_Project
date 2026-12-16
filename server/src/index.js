import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db, initDatabase, getDbMode } from './config/db.js';
import authRoutes from './routes/auth.js';
import vendorRoutes from './routes/vendors.js';
import adminRoutes from './routes/admin.js';
import announcementRoutes from './routes/announcements.js';
import supportRoutes from './routes/support.js';
import notificationRoutes from './routes/notifications.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then server/.env if present
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true, limit: '8mb' }));

// Ensure database initialization finishes before handling API requests (required in serverless cold starts)
const dbReadyPromise = initDatabase();
app.use('/api', async (req, res, next) => {
  try {
    await dbReadyPromise;
    next();
  } catch (err) {
    next(err);
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'VendorConnect API',
    dbMode: getDbMode(),
    timestamp: new Date().toISOString(),
  });
});

// Government schemes (sample demo info)
app.get('/api/schemes', async (req, res) => {
  const schemes = await db.getSchemes();
  res.json({
    disclaimer:
      'Demonstration Information Only: The schemes and guidelines listed here are sample educational summaries. Registering on VendorConnect does not automatically verify government eligibility or submit an official government application.',
    disclaimerKn:
      'ಪ್ರದರ್ಶನ ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ: ಇಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾದ ಯೋಜನೆಗಳು ಮತ್ತು ಮಾರ್ಗಸೂಚಿಗಳು ಮಾದರಿ ಶೈಕ್ಷಣಿಕ ಸಾರಾಂಶಗಳಾಗಿವೆ. ವೆಂಡರ್‌ಕನೆಕ್ಟ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸುವುದರಿಂದ ಸರ್ಕಾರಿ ಅರ್ಹತೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಪರಿಶೀಲಿಸಲ್ಪಡುವುದಿಲ್ಲ ಅಥವಾ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಲ್ಪಡುವುದಿಲ್ಲ.',
    schemes,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/notifications', notificationRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve built React frontend locally when client/dist exists (skipped in Vercel services mode)
const clientDist = path.join(__dirname, '../../client/dist');
if (!process.env.VERCEL && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    return res.sendFile(path.join(clientDist, 'index.html'));
  });
}

if (!process.env.VERCEL) {
  dbReadyPromise.then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] VendorConnect API listening on http://localhost:${PORT}`);
    });
  });
}

export default app;
