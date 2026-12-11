process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_verification_only_123456';

const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');

const Admin = require('../models/Admin');
const Event = require('../models/Event');
const Participant = require('../models/Participant');
const Analytics = require('../models/Analytics');
const VisitSession = require('../models/VisitSession');
const { sanitizeValue } = require('../middleware/sanitize');
const { validateParticipantPayload } = require('./validators');

// Lightweight in-memory Mongoose store adapter when MONGODB_URI is not set,
// allowing full Express HTTP route/controller/auth/validation testing offline.
function installInMemoryModelHarness() {
  const store = {
    admins: [],
    events: [],
    participants: [],
    analytics: [],
    sessions: []
  };

  const makeId = () => new mongoose.Types.ObjectId();

  const wrapDoc = (doc, saveFn) => ({
    ...doc,
    toObject: () => ({ ...doc }),
    save: async function () {
      return saveFn(this);
    }
  });

  // Event
  Event.findOne = async (q) => {
    const found = store.events.find((e) => (!q?.key || e.key === q.key));
    if (!found) return null;
    return wrapDoc(found, async (self) => {
      Object.assign(found, self);
      return self;
    });
  };
  Event.create = async (data) => {
    const doc = new Event(data).toObject();
    doc._id = makeId();
    store.events.push(doc);
    return wrapDoc(doc, async (self) => {
      Object.assign(doc, self);
      return self;
    });
  };

  // Admin
  Admin.countDocuments = async () => store.admins.length;
  Admin.findOne = (q) => ({
    select: async () => {
      const found = store.admins.find((a) => a.email === q.email);
      if (!found) return null;
      return {
        ...found,
        comparePassword: (pw) => Admin.prototype.comparePassword.call(found, pw)
      };
    }
  });
  Admin.findById = (id) => ({
    select: async () => store.admins.find((a) => String(a._id) === String(id)) || null
  });
  Admin.create = async (data) => {
    const doc = { _id: makeId(), role: 'admin', ...data, createdAt: new Date() };
    store.admins.push(doc);
    return doc;
  };

  // Participant
  Participant.findOne = (q) => ({
    lean: async () => {
      return (
        store.participants.find((p) => {
          if (q.mobile && p.mobile !== q.mobile) return false;
          if (q._id?.$ne && String(p._id) === String(q._id.$ne)) return false;
          return true;
        }) || null
      );
    }
  });
  Participant.create = async (data) => {
    const model = new Participant(data);
    const err = model.validateSync();
    if (err) throw err;
    const doc = { ...model.toObject(), createdAt: new Date(), updatedAt: new Date() };
    store.participants.push(doc);
    return doc;
  };
  Participant.countDocuments = async (filter = {}) => {
    return store.participants.filter((p) => {
      if (filter.gender && p.gender !== filter.gender) return false;
      if (filter.createdAt?.$gte && p.createdAt < filter.createdAt.$gte) return false;
      return true;
    }).length;
  };
  Participant.find = (filter = {}) => {
    let list = store.participants.filter((p) => {
      if (filter.gender && p.gender !== filter.gender) return false;
      if (filter.$or) {
        const matched = filter.$or.some((cond) => {
          const [k, regex] = Object.entries(cond)[0];
          return regex.test(p[k] || '');
        });
        if (!matched) return false;
      }
      return true;
    });
    const chain = {
      sort: () => chain,
      skip: (n) => {
        list = list.slice(n);
        return chain;
      },
      limit: (n) => {
        list = list.slice(0, n);
        return chain;
      },
      select: () => chain,
      lean: async () => list
    };
    return chain;
  };
  Participant.findById = async (id) => {
    const found = store.participants.find((p) => String(p._id) === String(id));
    if (!found) return null;
    return wrapDoc(found, async (self) => {
      Object.assign(found, self);
      found.updatedAt = new Date();
      return self;
    });
  };
  Participant.findByIdAndDelete = async (id) => {
    const idx = store.participants.findIndex((p) => String(p._id) === String(id));
    if (idx === -1) return null;
    return store.participants.splice(idx, 1)[0];
  };
  Participant.aggregate = async (pipeline) => {
    const stage = pipeline[0];
    if (stage?.$group?._id === '$gender') {
      const map = {};
      store.participants.forEach((p) => {
        map[p.gender] = (map[p.gender] || 0) + 1;
      });
      return Object.entries(map).map(([_id, count]) => ({ _id, count }));
    }
    return [];
  };

  // Analytics & VisitSession
  Analytics.findOne = async () => {
    const found = store.analytics[0];
    if (!found) return null;
    return wrapDoc(found, async (self) => {
      Object.assign(found, self);
      return self;
    });
  };
  Analytics.create = async (data) => {
    const doc = new Analytics(data).toObject();
    store.analytics.push(doc);
    return wrapDoc(doc, async (self) => {
      Object.assign(doc, self);
      return self;
    });
  };
  VisitSession.findOne = async (q) => {
    const found = store.sessions.find((s) => s.sessionKey === q.sessionKey);
    if (!found) return null;
    return wrapDoc(found, async (self) => {
      Object.assign(found, self);
      return self;
    });
  };
  VisitSession.create = async (data) => {
    const doc = { ...data, _id: makeId(), createdAt: new Date() };
    store.sessions.push(doc);
    return wrapDoc(doc, async (self) => {
      Object.assign(doc, self);
      return self;
    });
  };

  return store;
}

const request = (port, method, path, body = null, token = null, extraHeaders = {}) =>
  new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...extraHeaders
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, headers: res.headers, body: raw });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });

const run = async () => {
  // Unit checks for sanitization & validation
  const sanitized = sanitizeValue({
    fullName: '  <script>alert(1)</script>Riya ',
    $gt: 'malicious',
    'nested.key': 'malicious'
  });
  assert.strictEqual(sanitized.fullName, 'Riya');
  assert.strictEqual(sanitized.$gt, undefined);
  assert.strictEqual(sanitized['nested.key'], undefined);

  const defaultEvt = new Event().toObject();
  assert.strictEqual(defaultEvt.categories.length, 0);
  const badMobile = validateParticipantPayload(
    { fullName: 'Test', gender: 'Female', mobile: '12345', termsAccepted: true },
    defaultEvt
  );
  assert.strictEqual(badMobile.isValid, false);
  assert.ok(badMobile.errors.mobile);

  // Install offline harness & seed admin
  installInMemoryModelHarness();
  const passwordHash = await Admin.hashPassword('StrongTestPassword123!');
  await Admin.create({
    name: 'Test Admin',
    email: 'admin@test.org',
    passwordHash
  });

  const app = require('../app');
  const server = app.listen(0);
  const { port } = server.address();

  try {
    // 1. Health
    const health = await request(port, 'GET', '/api/health');
    assert.strictEqual(health.status, 200);

    // 2. Public Event
    const evtRes = await request(port, 'GET', '/api/event');
    assert.strictEqual(evtRes.status, 200);
    assert.strictEqual(evtRes.body.event.eventName, 'MARATHON');
    assert.strictEqual(evtRes.body.event.displayDate, '20 DEC');
    assert.strictEqual(evtRes.body.event.displayTime, '5:30 AM');
    assert.strictEqual(evtRes.body.event.categories.length, 0);

    // 3. Analytics visit deduplication
    const v1 = await request(port, 'POST', '/api/analytics/visit', {
      type: 'site',
      sessionId: 'sess-123'
    });
    assert.strictEqual(v1.body.counted, true);
    const v2 = await request(port, 'POST', '/api/analytics/visit', {
      type: 'site',
      sessionId: 'sess-123'
    });
    assert.strictEqual(v2.body.counted, false);
    const vReg = await request(port, 'POST', '/api/analytics/visit', {
      type: 'registration',
      sessionId: 'sess-123'
    });
    assert.strictEqual(vReg.body.counted, true);

    // 4. CORS preflight & registration check across local/prod origins
    const preflight3000 = await request(
      port,
      'OPTIONS',
      '/api/participants/register',
      null,
      null,
      { Origin: 'http://localhost:3000', 'Access-Control-Request-Method': 'POST' }
    );
    assert.strictEqual(preflight3000.status, 204);
    assert.strictEqual(
      preflight3000.headers['access-control-allow-origin'],
      'http://localhost:3000'
    );

    const preflight5000 = await request(
      port,
      'OPTIONS',
      '/api/participants/register',
      null,
      null,
      { Origin: 'http://localhost:5000', 'Access-Control-Request-Method': 'POST' }
    );
    assert.strictEqual(preflight5000.status, 204);
    assert.strictEqual(
      preflight5000.headers['access-control-allow-origin'],
      'http://localhost:5000'
    );

    const preflightProd = await request(
      port,
      'OPTIONS',
      '/api/participants/register',
      null,
      null,
      {
        Origin: 'https://weserveas-onehopesforall.onrender.com',
        'Access-Control-Request-Method': 'POST'
      }
    );
    assert.strictEqual(preflightProd.status, 204);
    assert.strictEqual(
      preflightProd.headers['access-control-allow-origin'],
      'https://weserveas-onehopesforall.onrender.com'
    );

    // 4b. Registration & strictly NO numbering check
    const goodReg = await request(port, 'POST', '/api/participants/register', {
      fullName: 'Aarav Sharma',
      fatherName: 'Rajesh Sharma',
      dateOfBirth: '1999-05-15',
      gender: 'Male',
      mobile: '9876543210',
      email: 'aarav@example.com',
      address: 'Sector 14, Near HAU Gate',
      city: 'Hisar',
      state: 'Haryana',
      pinCode: '125001',
      emergencyContact: '9876543211',
      termsAccepted: true
    });
    assert.strictEqual(goodReg.status, 201);
    assert.strictEqual(
      goodReg.body.message,
      'Your registration has been submitted successfully!'
    );
    assert.strictEqual(goodReg.body.registration.registrationNumber, undefined);
    assert.strictEqual(goodReg.body.registration.participantNumber, undefined);
    assert.strictEqual(goodReg.body.registration.serialNumber, undefined);
    assert.strictEqual(goodReg.body.registration._id, undefined);

    // 5. Duplicate mobile prevention
    const dupReg = await request(port, 'POST', '/api/participants/register', {
      fullName: 'Aarav Duplicate',
      fatherName: 'Rajesh Sharma',
      dateOfBirth: '1999-05-15',
      gender: 'Male',
      mobile: '9876543210',
      email: 'aarav@example.com',
      address: 'Sector 14',
      city: 'Hisar',
      state: 'Haryana',
      pinCode: '125001',
      emergencyContact: '9876543211',
      termsAccepted: true
    });
    assert.strictEqual(dupReg.status, 409);

    // 6. Unauthorized admin route rejected
    const unauth = await request(port, 'GET', '/api/admin/dashboard');
    assert.strictEqual(unauth.status, 401);

    // 7. Admin login & dashboard stats
    const loginRes = await request(port, 'POST', '/api/auth/login', {
      email: 'admin@test.org',
      password: 'StrongTestPassword123!'
    });
    assert.strictEqual(loginRes.status, 200);
    const token = loginRes.body.token;
    assert.ok(token);

    const dashRes = await request(port, 'GET', '/api/admin/dashboard', null, token);
    assert.strictEqual(dashRes.status, 200);
    assert.strictEqual(dashRes.body.stats.totalRegistrations, 1);
    assert.strictEqual(dashRes.body.stats.maleCount, 1);
    assert.strictEqual(dashRes.body.stats.visitorAnalytics.totalVisits, 1);
    assert.strictEqual(dashRes.body.stats.visitorAnalytics.registrationPageVisits, 1);
    assert.strictEqual(dashRes.body.stats.visitorAnalytics.successfulSubmissions, 1);

    // 8. Participants search/update/delete
    const listRes = await request(
      port,
      'GET',
      '/api/admin/participants?search=Aarav',
      null,
      token
    );
    assert.strictEqual(listRes.status, 200);
    assert.strictEqual(listRes.body.participants.length, 1);
    const id = listRes.body.participants[0]._id;

    const updRes = await request(
      port,
      'PUT',
      `/api/admin/participants/${id}`,
      {
        fullName: 'Aarav K. Sharma',
        fatherName: 'Rajesh Sharma',
        dateOfBirth: '1999-05-15',
        gender: 'Male',
        mobile: '9876543210',
        email: 'aarav@example.com',
        address: 'Sector 14',
        city: 'Hisar',
        state: 'Haryana',
        pinCode: '125001',
        emergencyContact: '9876543211'
      },
      token
    );
    assert.strictEqual(updRes.status, 200);
    assert.strictEqual(updRes.body.participant.fullName, 'Aarav K. Sharma');

    // 9. Event update
    const evtUpd = await request(
      port,
      'PUT',
      '/api/admin/event',
      {
        categories: [{ name: '5K Community Run', distance: '5 KM', description: 'Open for all' }],
        whatsappNumber: '919876543210'
      },
      token
    );
    assert.strictEqual(evtUpd.status, 200);

    const evtAfter = await request(port, 'GET', '/api/event');
    assert.strictEqual(evtAfter.body.event.categories.length, 1);
    assert.strictEqual(evtAfter.body.event.whatsappNumber, '919876543210');

    // 10. Delete
    const delRes = await request(port, 'DELETE', `/api/admin/participants/${id}`, null, token);
    assert.strictEqual(delRes.status, 200);

    // 11. Verify production SPA serving mode
    process.env.SERVE_FRONTEND = 'true';
    delete require.cache[require.resolve('../app')];
    const prodApp = require('../app');
    const prodServer = prodApp.listen(0);
    const prodPort = prodServer.address().port;
    const getText = (p) =>
      new Promise((resolve, reject) => {
        http
          .get({ hostname: '127.0.0.1', port: prodPort, path: p }, (res) => {
            let b = '';
            res.on('data', (c) => (b += c));
            res.on('end', () => resolve({ status: res.statusCode, body: b }));
          })
          .on('error', reject);
      });

    try {
      const [home, regPage, adminPage, missingApi, poster] = await Promise.all([
        getText('/'),
        getText('/register'),
        getText('/admin'),
        getText('/api/nonexistent'),
        getText('/uploads/official-poster.jpg')
      ]);
      assert.strictEqual(home.status, 200);
      assert.ok(home.body.includes('id="root"'));
      assert.strictEqual(regPage.status, 200);
      assert.ok(regPage.body.includes('id="root"'));
      assert.strictEqual(adminPage.status, 200);
      assert.ok(adminPage.body.includes('id="root"'));
      assert.strictEqual(missingApi.status, 404);
      assert.strictEqual(poster.status, 200);
    } finally {
      await new Promise((r) => prodServer.close(r));
    }

    console.log('ALL BACKEND API, PRODUCTION SPA & SECURITY VERIFICATION TESTS PASSED!');
  } finally {
    await new Promise((r) => server.close(r));
  }
};

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
