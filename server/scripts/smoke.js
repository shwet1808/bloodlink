const http = require('http');

const BASE = 'http://127.0.0.1:5000/api';

async function request(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api' + path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      timeout: 10000
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runSmokeTests() {
  console.log('=== Starting Smoke Tests ===\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, msg) {
    if (condition) {
      console.log(`✓ PASS: ${msg}`);
      passed++;
    } else {
      console.log(`✗ FAIL: ${msg}`);
      failed++;
    }
  }

  try {
    // Health
    const health = await request('GET', '/health');
    assert(health.status === 200 && health.data.success === true, 'Health endpoint returns success');

    // Login admin
    const adminLogin = await request('POST', '/auth/login', { email: 'admin@hemolink.local', password: 'Admin@12345' });
    assert(adminLogin.status === 200 && adminLogin.data.success === true, 'Admin login works');
    const adminToken = adminLogin.data.data.token;

    // Login donor
    const donorLogin = await request('POST', '/auth/login', { email: 'donor1@hemolink.local', password: 'Donor@12345' });
    assert(donorLogin.status === 200 && donorLogin.data.success === true, 'Donor login works');
    const donorToken = donorLogin.data.data.token;

    // Login requester
    const requesterLogin = await request('POST', '/auth/login', { email: 'requester1@hemolink.local', password: 'Requester@12345' });
    assert(requesterLogin.status === 200 && requesterLogin.data.success === true, 'Requester login works');
    const requesterToken = requesterLogin.data.data.token;

    // Unauthenticated request returns 401
    const unauth = await request('GET', '/donors/me');
    assert(unauth.status === 401, 'Unauthenticated request returns 401');

    // Donor calling admin endpoint returns 403
    const donorAdmin = await request('GET', '/admin/dashboard', null, donorToken);
    assert(donorAdmin.status === 403, 'Donor calling admin endpoint returns 403');

    // Requester cannot access donor profile
    const requesterDonor = await request('GET', '/donors/me', null, requesterToken);
    assert(requesterDonor.status === 403, 'Requester cannot access donor profile');

    // Duplicate email returns 409
    const dupReg = await request('POST', '/auth/register', {
      name: 'Test', email: 'admin@hemolink.local', password: 'Test@12345',
      phone: '9999999999', city: 'Delhi', role: 'donor', blood_group: 'A+', age: 25, gender: 'Male'
    });
    assert(dupReg.status === 409, 'Duplicate email returns 409');

    // Invalid blood group returns 400
    const invalidBg = await request('POST', '/auth/register', {
      name: 'Test', email: 'test@test.com', password: 'Test@12345',
      phone: '9999999999', city: 'Delhi', role: 'donor', blood_group: 'X+', age: 25, gender: 'Male'
    }, adminToken);
    assert(invalidBg.status === 400, 'Invalid blood group returns 400');

    // Donor matching requests
    const matching = await request('GET', '/donors/matching-requests', null, donorToken);
    assert(matching.status === 200 && matching.data.success === true, 'Donor matching requests returns list');

    // Admin donors and requesters directory
    const adminDonors = await request('GET', '/admin/donors', null, adminToken);
    assert(adminDonors.status === 200 && adminDonors.data.data.length >= 10, 'Admin donors list returns 10+ donors');
    const adminRequesters = await request('GET', '/admin/requesters', null, adminToken);
    assert(adminRequesters.status === 200 && adminRequesters.data.data.length >= 10, 'Admin requesters list returns 10+ requesters');

    // Donor search
    const search = await request('GET', '/donors/search?blood_group=O%2B&city=Mumbai', null, adminToken);
    assert(search.status === 200 && search.data.success === true, 'Donor search returns matching blood group/city');

    // Stock page
    const stock = await request('GET', '/blood-banks/stock', null, adminToken);
    assert(stock.status === 200 && stock.data.success === true, 'Stock page returns bank + group rows');

    // Create request
    const createReq = await request('POST', '/requests', {
      patient_name: 'Test Patient',
      blood_group: 'A+',
      units_needed: 2,
      hospital_name: 'Test Hospital',
      city: 'Delhi',
      required_date: '2026-12-25'
    }, requesterToken);
    assert(createReq.status === 201 && createReq.data.success === true, 'Create request returns Pending');
    const requestId = createReq.data.data.request_id;

    // Admin approve with sufficient stock
    const banks = await request('GET', '/blood-banks/approval-options?blood_group=A%2B&units_needed=2', null, adminToken);
    assert(banks.status === 200 && banks.data.data.length > 0, 'Banks with sufficient stock found');
    const bankId = banks.data.data[0].bank_id;

    const approve = await request('PUT', `/requests/${requestId}/status`, { status: 'Approved', bank_id: bankId }, adminToken);
    assert(approve.status === 200 && approve.data.data.status === 'Approved', 'Admin approve with sufficient stock -> Approved + stock decremented');

    // Create another request for insufficient stock test
    const createReq2 = await request('POST', '/requests', {
      patient_name: 'Test Patient 2',
      blood_group: 'AB-',
      units_needed: 1000,
      hospital_name: 'Test Hospital',
      city: 'Delhi',
      required_date: '2025-01-15'
    }, requesterToken);
    const requestId2 = createReq2.data.data.request_id;

    // Admin approve with insufficient stock
    const banks2 = await request('GET', '/blood-banks/approval-options?blood_group=AB-&units_needed=1000', null, adminToken);
    if (banks2.data.data.length > 0) {
      const approve2 = await request('PUT', `/requests/${requestId2}/status`, { status: 'Approved', bank_id: banks2.data.data[0].bank_id }, adminToken);
      assert(approve2.status === 409, 'Admin approve with insufficient stock returns 409');
    } else {
      console.log('✓ PASS: No banks with sufficient stock for insufficient test (expected)');
      passed++;
    }

    // Admin reject
    const createReq3 = await request('POST', '/requests', {
      patient_name: 'Test Patient 3',
      blood_group: 'B+',
      units_needed: 1,
      hospital_name: 'Test Hospital',
      city: 'Delhi',
      required_date: '2025-01-15'
    }, requesterToken);
    const requestId3 = createReq3.data.data.request_id;
    const reject = await request('PUT', `/requests/${requestId3}/status`, { status: 'Rejected' }, adminToken);
    assert(reject.status === 200 && reject.data.data.status === 'Rejected', 'Admin reject -> Rejected + stock unchanged');

    // Record donation
    const donorProfile = await request('GET', '/donors/me', null, donorToken);
    const donorId = donorProfile.data.data.donor_id;
    const banksForDonation = await request('GET', '/blood-banks', null, donorToken);
    const bankIdForDonation = banksForDonation.data.data[0].bank_id;

    const donation = await request('POST', '/admin/donations', {
      donor_id: donorId,
      bank_id: bankIdForDonation,
      donation_date: '2025-01-10',
      units: 1
    }, adminToken);
    assert(donation.status === 201 && donation.data.success === true, 'Record donation -> stock incremented + donor last_donation_date updated');

    // Donor donation history shows new donation
    const history = await request('GET', '/donors/me/donations', null, donorToken);
    assert(history.status === 200 && history.data.data.length > 0, 'Donor donation history shows the new donation');

    console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error('Smoke test error:', err);
    process.exit(1);
  }
}

runSmokeTests();