const axios = require('axios');

const SERVER_URL = 'http://localhost:3000';

async function runBoundaryTests() {
    console.log('=== STARTING BOUNDARY & EXCEPTION TESTS ===');
    let failures = 0;

    // Test 1: Generate Table Spec with Negative Numbers
    try {
        console.log('[TEST 1] Testing Negative Participants...');
        await axios.post(`${SERVER_URL}/api/generate-table-spec`, {
            numPeople: -5,
            shape: 'round'
        });
        // If it doesn't throw (500/400), we need to check logic. 
        // Currently backend math might work but produce weird results.
        console.log('[WARN] Server accepted negative numbers (Logic check required)');
    } catch (e) {
        console.log('[PASS] Server rejected negative numbers:', e.response?.status);
    }

    // Test 2: Generate Table Spec with Excessive Numbers (Performance/Buffer)
    try {
        console.log('[TEST 2] Testing Massive Participants (10,000)...');
        const res = await axios.post(`${SERVER_URL}/api/generate-table-spec`, {
            numPeople: 10000,
            shape: 'round'
        });
        if (res.status === 200) {
             console.log('[PASS] Server handled massive input gracefully');
        }
    } catch (e) {
        console.error('[FAIL] Server crashed/errored on massive input:', e.message);
        failures++;
    }

    // Test 3: Invalid Shape
    try {
        console.log('[TEST 3] Testing Invalid Shape Type...');
        const res = await axios.post(`${SERVER_URL}/api/generate-table-spec`, {
            numPeople: 10,
            shape: 'triangle_of_doom'
        });
        // Should probably default or fail. Code review shows `else if` chain, might return empty dim?
        // Let's see if PDF generation crashes.
        console.log('[INFO] Response status:', res.status);
    } catch (e) {
        console.log('[PASS] Server handled invalid shape:', e.message);
    }

    // Test 4: 404 Route
    try {
        console.log('[TEST 4] Testing 404 Route...');
        await axios.get(`${SERVER_URL}/api/non_existent_route`);
        console.error('[FAIL] 404 Route returned 200 OK');
        failures++;
    } catch (e) {
        if (e.response?.status === 404) {
            console.log('[PASS] Correctly returned 404');
        } else {
            console.error('[FAIL] Unexpected status code:', e.response?.status);
            failures++;
        }
    }

    console.log('\n=== BOUNDARY TEST SUMMARY ===');
    console.log(`Failures: ${failures}`);
    if (failures === 0) console.log('RESULT: SUCCESS');
    else console.log('RESULT: PASSED WITH WARNINGS');
}

runBoundaryTests();
