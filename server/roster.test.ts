import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from './auth.js';
import {
  normalizeStudentCode,
  OFFICIAL_STUDENTS_ROSTER,
} from './officialRoster.js';

test('Official roster contains exactly 38 unique students HS01 through HS38', () => {
  assert.equal(OFFICIAL_STUDENTS_ROSTER.length, 38);
  const codes = new Set(OFFICIAL_STUDENTS_ROSTER.map((s) => s.studentCode));
  assert.equal(codes.size, 38);
  assert.equal(OFFICIAL_STUDENTS_ROSTER[0].studentCode, 'HS01');
  assert.equal(OFFICIAL_STUDENTS_ROSTER[0].fullName, 'Trần Ngọc Gia An');
  assert.equal(OFFICIAL_STUDENTS_ROSTER[37].studentCode, 'HS38');
  assert.equal(OFFICIAL_STUDENTS_ROSTER[37].fullName, 'Vũ Triệu Minh Tú');
});

test('Leading-zero 4-digit string passwords are preserved verbatim and hashed accurately', () => {
  const leadingZeroCases: Array<[string, string, string]> = [
    ['HS16', 'Nguyễn Hà My', '0189'],
    ['HS24', 'Nguyễn Trần Hương Thảo', '0968'],
    ['HS26', 'Nguyễn Lê Minh Toàn', '0668'],
    ['HS34', 'Trần Kỉnh Lân', '0107'],
  ];

  for (const stu of OFFICIAL_STUDENTS_ROSTER) {
    assert.equal(typeof stu.password, 'string');
    assert.equal(stu.password.length, 4);
  }

  for (const [code, name, pin] of leadingZeroCases) {
    const found = OFFICIAL_STUDENTS_ROSTER.find((s) => s.studentCode === code);
    assert.ok(found, `Missing ${code}`);
    assert.equal(found.fullName, name);
    assert.equal(found.password, pin);

    const hashed = hashPassword(found.password);
    assert.equal(verifyPassword(pin, hashed), true);
    assert.equal(verifyPassword(pin.slice(1), hashed), false);
  }
});

test('normalizeStudentCode trims whitespace and is case-insensitive', () => {
  assert.equal(normalizeStudentCode('hs01'), 'HS01');
  assert.equal(normalizeStudentCode('  Hs16  '), 'HS16');
  assert.equal(normalizeStudentCode('\ths34\n'), 'HS34');
  assert.equal(normalizeStudentCode('HS38'), 'HS38');
});
