import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = process.env.PORT || 3001;
const dataFile = path.join(__dirname, 'users.json');

function readUsers() {
  try {
    if (!fs.existsSync(dataFile)) {
      const seedUsers = [
        { id: 1, email: 'customer@example.com', password: 'customer123', full_name: 'Customer Demo', role: 'user', user_type: 'customer' },
        { id: 2, email: 'provider@example.com', password: 'provider123', full_name: 'Provider Demo', role: 'user', user_type: 'provider' },
        { id: 3, email: 'admin@example.com', password: 'admin123', full_name: 'Admin Demo', role: 'admin', user_type: 'customer' },
      ];
      fs.writeFileSync(dataFile, JSON.stringify(seedUsers, null, 2));
      return seedUsers;
    }
    return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  } catch {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(dataFile, JSON.stringify(users, null, 2));
}

function mapUser(user) {
  return {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    user_type: user.user_type,
  };
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-User-Email',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'POST' && url.pathname === '/api/auth/register') {
    try {
      const { email, password, full_name } = await readBody(req);
      if (!email || !password) {
        return sendJson(res, 400, { error: 'Email and password are required.' });
      }

      const users = readUsers();
      if (users.some((user) => user.email === email)) {
        return sendJson(res, 409, { error: 'An account with this email already exists.' });
      }

      const user = {
        id: Date.now(),
        email,
        password,
        full_name: full_name || email.split('@')[0],
        role: 'user',
        user_type: null,
      };
      users.push(user);
      writeUsers(users);
      return sendJson(res, 200, { id: user.id, email: user.email, full_name: user.full_name });
    } catch (error) {
      return sendJson(res, 400, { error: 'Invalid JSON body.' });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/login') {
    try {
      const { email, password } = await readBody(req);
      if (!email || !password) {
        return sendJson(res, 400, { error: 'Email and password are required.' });
      }

      const users = readUsers();
      const user = users.find((entry) => entry.email === email && entry.password === password);
      if (!user) {
        return sendJson(res, 401, { error: 'Invalid email or password.' });
      }

      return sendJson(res, 200, mapUser(user));
    } catch (error) {
      return sendJson(res, 400, { error: 'Invalid JSON body.' });
    }
  }

  if (req.method === 'GET' && url.pathname === '/api/auth/me') {
    const email = req.headers['x-user-email'];
    if (!email) {
      return sendJson(res, 401, { error: 'Not authenticated' });
    }

    const users = readUsers();
    const user = users.find((entry) => entry.email === email);
    if (!user) {
      return sendJson(res, 401, { error: 'Not authenticated' });
    }

    return sendJson(res, 200, mapUser(user));
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/update-role') {
    try {
      const { email, user_type } = await readBody(req);
      if (!email || !user_type) {
        return sendJson(res, 400, { error: 'Email and role are required.' });
      }

      const users = readUsers();
      const user = users.find((entry) => entry.email === email);
      if (!user) {
        return sendJson(res, 404, { error: 'User not found.' });
      }

      user.user_type = user_type;
      writeUsers(users);
      return sendJson(res, 200, { ok: true });
    } catch (error) {
      return sendJson(res, 400, { error: 'Invalid JSON body.' });
    }
  }

  // Cloudinary sign endpoint: returns timestamp, api_key, signature, cloud_name
  if (req.method === 'POST' && url.pathname === '/api/uploads/cloudinary-sign') {
    try {
      const body = await readBody(req);
      const folder = body?.folder || '';
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME || '';
      const apiKey = process.env.CLOUDINARY_API_KEY || '';
      const apiSecret = process.env.CLOUDINARY_API_SECRET || '';
      if (!cloudName || !apiKey || !apiSecret) {
        return sendJson(res, 500, { error: 'Cloudinary not configured on server.' });
      }

      const timestamp = Math.floor(Date.now() / 1000);
      // build string to sign
      let toSign = `timestamp=${timestamp}`;
      if (folder) toSign += `&folder=${folder}`;
      const crypto = await import('crypto');
      const signature = crypto.createHash('sha1').update(toSign + apiSecret).digest('hex');

      return sendJson(res, 200, { cloud_name: cloudName, api_key: apiKey, timestamp, signature, folder });
    } catch (err) {
      return sendJson(res, 400, { error: 'Invalid JSON body.' });
    }
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`STYLO server listening on http://0.0.0.0:${port}`);
});

