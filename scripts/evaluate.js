/**
 * evaluate.js - Runs the deterministic rules engine against tests/evalSet.json
 * and prints confusion matrix, precision, recall, false positives, and missed scams.
 *
 * Run with: npm run eval
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyze } from '../src/rules.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const evalPath = path.resolve(__dirname, '../tests/evalSet.json');
const dataset = JSON.parse(fs.readFileSync(evalPath, 'utf8'));

const LABELS = ['fraud', 'unsure', 'none'];
const matrix = {
  fraud: { fraud: 0, unsure: 0, none: 0 },
  unsure: { fraud: 0, unsure: 0, none: 0 },
  none: { fraud: 0, unsure: 0, none: 0 },
};

const missedScams = [];
const falsePositivesFraud = [];
const normalFlaggedUnsure = [];

for (const item of dataset) {
  const result = analyze(item.transcript);
  const actual = item.label;
  const predicted = result.verdict;

  matrix[actual][predicted] += 1;

  if (actual === 'fraud' && predicted !== 'fraud') {
    missedScams.push({
      id: item.id,
      predicted,
      groupsHit: result.groupsHit,
      termsHit: result.termsHit,
      transcript: item.transcript,
    });
  }

  if (actual === 'none' && predicted === 'fraud') {
    falsePositivesFraud.push({
      id: item.id,
      predicted,
      groupsHit: result.groupsHit,
      termsHit: result.termsHit,
      transcript: item.transcript,
    });
  } else if (actual === 'none' && predicted === 'unsure') {
    normalFlaggedUnsure.push({
      id: item.id,
      predicted,
      groupsHit: result.groupsHit,
      termsHit: result.termsHit,
      transcript: item.transcript,
    });
  }
}

const totalScams = dataset.filter(d => d.label === 'fraud').length;
const totalNormal = dataset.filter(d => d.label === 'none').length;
const totalAmbiguous = dataset.filter(d => d.label === 'unsure').length;

const tpFraud = matrix.fraud.fraud;
const predictedFraudTotal = matrix.fraud.fraud + matrix.unsure.fraud + matrix.none.fraud;
const scamRecall = totalScams > 0 ? tpFraud / totalScams : 0;
const scamPrecision = predictedFraudTotal > 0 ? tpFraud / predictedFraudTotal : 0;
const scamF1 = (scamPrecision + scamRecall) > 0
  ? (2 * scamPrecision * scamRecall) / (scamPrecision + scamRecall)
  : 0;
const normalAsFraudRate = totalNormal > 0 ? matrix.none.fraud / totalNormal : 0;
const exactAccuracy = (matrix.fraud.fraud + matrix.unsure.unsure + matrix.none.none) / dataset.length;

console.log('=== Pehle Poochho Rules Evaluation (60-sample set) ===\n');
console.log(`Dataset: ${dataset.length} total (${totalScams} scam, ${totalNormal} normal, ${totalAmbiguous} ambiguous)\n`);

console.log('Confusion Matrix (rows = actual, cols = predicted):');
console.log('              | fraud | unsure | none');
console.log('--------------+-------+--------+-----');
for (const actual of LABELS) {
  const row = matrix[actual];
  console.log(
    `${actual.padEnd(13)} | ${String(row.fraud).padStart(5)} | ${String(row.unsure).padStart(6)} | ${String(row.none).padStart(4)}`
  );
}

console.log('\nMetrics:');
console.log(`- Scam Recall (fraud -> fraud):      ${(scamRecall * 100).toFixed(1)}% (${tpFraud}/${totalScams})`);
console.log(`- Scam Precision (among pred fraud): ${(scamPrecision * 100).toFixed(1)}% (${tpFraud}/${predictedFraudTotal})`);
console.log(`- Scam F1 Score:                     ${(scamF1 * 100).toFixed(1)}%`);
console.log(`- Normal flagged as fraud (FP rate): ${(normalAsFraudRate * 100).toFixed(1)}% (${matrix.none.fraud}/${totalNormal})`);
console.log(`- Exact 3-class accuracy:            ${(exactAccuracy * 100).toFixed(1)}%`);

console.log(`\nFalse-positive normal calls flagged as fraud (${falsePositivesFraud.length}):`);
if (falsePositivesFraud.length === 0) {
  console.log('  (none)');
} else {
  for (const fp of falsePositivesFraud) {
    console.log(`  - [${fp.id}] groups=${JSON.stringify(fp.groupsHit)} terms=${JSON.stringify(fp.termsHit)}`);
    console.log(`    "${fp.transcript}"`);
  }
}

console.log(`\nNormal calls flagged as unsure (${normalFlaggedUnsure.length}):`);
if (normalFlaggedUnsure.length === 0) {
  console.log('  (none)');
} else {
  for (const fp of normalFlaggedUnsure) {
    console.log(`  - [${fp.id}] groups=${JSON.stringify(fp.groupsHit)} terms=${JSON.stringify(fp.termsHit)}`);
    console.log(`    "${fp.transcript}"`);
  }
}

console.log(`\nMissed scams (${missedScams.length}):`);
if (missedScams.length === 0) {
  console.log('  (none)');
} else {
  for (const m of missedScams) {
    console.log(`  - [${m.id}] predicted=${m.predicted} groups=${JSON.stringify(m.groupsHit)} terms=${JSON.stringify(m.termsHit)}`);
    console.log(`    "${m.transcript}"`);
  }
}
