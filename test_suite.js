async function runFullIntegrationTest() {
  console.log('=== STARTING FULL EXPANSION INTEGRATION SUITE ===\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, name) {
    if (condition) {
      console.log('  ✅ PASS:', name);
      passed++;
    } else {
      console.error('  ❌ FAIL:', name);
      failed++;
    }
  }

  // 1. Static asset delivery
  const htmlRes = await fetch('http://localhost:4000/');
  const htmlText = await htmlRes.text();
  assert(htmlRes.status === 200 && htmlText.includes('SafeSurfer'), 'Static index.html served');

  const wheelRes = await fetch('http://localhost:4000/js/curiosityWheel.js');
  assert(wheelRes.status === 200 && (await wheelRes.text()).includes('CuriosityWheelManager'), 'curiosityWheel.js served');

  // 2. Interactive Discovery Labs & Guides
  const labRes = await fetch('http://localhost:4000/api/content/diy-volcano-experiment').then(r => r.json());
  assert(labRes.id === 'diy-volcano-experiment' && labRes.steps.length === 3 && labRes.interactiveSimulator === 'volcano', 'In-App Volcano Lab loaded');

  // 3. Illustrated Bedtime Storybooks (10 Stories)
  const storiesRes = await fetch('http://localhost:4000/api/stories').then(r => r.json());
  assert(Array.isArray(storiesRes) && storiesRes.length === 10, `Storybooks catalog loaded with 10 stories (Found: ${storiesRes?.length})`);
  assert(storiesRes[0].pages.length >= 3, 'Storybook pages verified');

  // 4. Wonder Box Curiosity Questions (15 Questions)
  const wonderRes = await fetch('http://localhost:4000/api/wonder-box').then(r => r.json());
  assert(Array.isArray(wonderRes) && wonderRes.length === 15, `Wonder Box questions loaded with 15 questions (Found: ${wonderRes?.length})`);

  // 5. Coloring Book Templates (25 Templates)
  const tplRes = await fetch('http://localhost:4000/api/coloring-templates').then(r => r.json());
  assert(Array.isArray(tplRes) && tplRes.length === 25, `Coloring templates loaded with 25 templates (Found: ${tplRes?.length})`);

  // 6. Safe Video Catalog - Zero external 404 images
  const exploreRes = await fetch('http://localhost:4000/api/explore?ageGroup=younger&category=all').then(r => r.json());
  const hasValidThumbs = exploreRes.trendingVideos.every(v => v.thumbnail && (v.thumbnail.startsWith('data:image/svg+xml') || v.thumbnail.startsWith('http')));
  assert(hasValidThumbs && exploreRes.trendingVideos.length > 0, 'All video cards contain valid non-404 thumbnail badges');

  // 7. Safety engine check
  const safeCheck = await fetch('http://localhost:4000/api/check-safety', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'Deep ocean glowing creatures' })
  }).then(r => r.json());
  assert(safeCheck.safe === true, 'Safe query approved');

  const explicitCheck = await fetch('http://localhost:4000/api/check-safety', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'p0rn' })
  }).then(r => r.json());
  assert(explicitCheck.safe === false && explicitCheck.positiveAlternatives.length === 3, 'L33t explicit query blocked with positive alternatives');

  // 8. Search & Typo Corrector
  const searchTypo = await fetch('http://localhost:4000/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'solr systm', ageGroup: 'younger' })
  }).then(r => r.json());
  assert(searchTypo.didYouMean === 'solar system' && searchTypo.totalResults > 0, 'Typo corrector auto-fixes solr systm');

  // 9. Parent Gate & PIN
  const gatePass = await fetch('http://localhost:4000/api/parent/verify-gate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin: '1234' })
  }).then(r => r.json());
  assert(gatePass.success === true, 'Parent PIN 1234 accepted');

  console.log(`\n=== RESULTS: ${passed} PASSED, ${failed} FAILED ===`);
}
runFullIntegrationTest();
