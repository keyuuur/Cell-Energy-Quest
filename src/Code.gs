const APP_TITLE = 'Cell Energy Quest';
const SHEET_NAMES = {
  progress: 'StudentProgress',
  attempts: 'AttemptLog',
  config: 'Config'
};

const CHAPTER_ORDER = [
  'organelle_command',
  'reactant_factory',
  'mitochondria_power',
  'glucose_journey'
];

const TOTAL_POSSIBLE_SCORE = CHAPTER_ORDER.length * 10;

const CHAPTER_META = {
  organelle_command: { name: 'Organelle Command', best: 'organelle_best', latest: 'organelle_latest', attempts: 'organelle_attempts' },
  reactant_factory: { name: 'Reactant Factory', best: 'reactant_factory_best', latest: 'reactant_factory_latest', attempts: 'reactant_factory_attempts' },
  mitochondria_power: { name: 'Mitochondria Power Plant', best: 'mitochondria_power_best', latest: 'mitochondria_power_latest', attempts: 'mitochondria_power_attempts' },
  glucose_journey: { name: 'Glucose Journey', best: 'glucose_journey_best', latest: 'glucose_journey_latest', attempts: 'glucose_journey_attempts' }
};

const LEGACY_CHAPTER_FIELDS = {
  best: ['misconception_best'],
  latest: ['misconception_latest'],
  attempts: ['misconception_attempts']
};

const CHAPTER_RAW_POSSIBLE = {
  organelle_command: 10,
  reactant_factory: 24,
  mitochondria_power: 10,
  glucose_journey: 10
};

const STUDENT_PROGRESS_HEADERS = [
  'created_at',
  'last_updated_at',
  'student_first_name',
  'student_last_name',
  'student_full_name',
  'student_key',
  'current_chapter',
  'quest_completed',
  'organelle_best',
  'reactant_factory_best',
  'mitochondria_power_best',
  'glucose_journey_best',
  'misconception_best',
  'best_total_score',
  'best_percent_score',
  'organelle_latest',
  'reactant_factory_latest',
  'mitochondria_power_latest',
  'glucose_journey_latest',
  'misconception_latest',
  'latest_total_score',
  'latest_percent_score',
  'organelle_attempts',
  'reactant_factory_attempts',
  'mitochondria_power_attempts',
  'glucose_journey_attempts',
  'misconception_attempts',
  'unlocked_chapters_json',
  'completed_chapters_json',
  'flags_json'
];

const ATTEMPT_LOG_HEADERS = [
  'timestamp',
  'student_key',
  'student_full_name',
  'chapter_id',
  'chapter_name',
  'attempt_number',
  'chapter_score',
  'chapter_raw_score',
  'chapter_raw_possible',
  'passed_threshold',
  'was_best_score',
  'best_score_after_attempt',
  'total_score_after_attempt',
  'percent_after_attempt',
  'details_json'
];

function doGet() {
  ensureHeaders_();
  const template = HtmlService.createTemplateFromFile('Index');
  template.appTitle = APP_TITLE;
  return template
    .evaluate()
    .setTitle(APP_TITLE)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include_(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getAppBootstrapData() {
  ensureHeaders_();
  return {
    appTitle: APP_TITLE,
    chapterOrder: CHAPTER_ORDER.slice(),
    timestamp: new Date().toISOString()
  };
}

function getStudentProgress(firstName, lastName) {
  ensureHeaders_();
  const normalized = sanitizeStudent_(firstName, lastName);
  const sheet = getSheet_(SHEET_NAMES.progress);
  const rowNumber = findStudentRow_(sheet, normalized.key);
  if (!rowNumber) {
    return null;
  }

  const row = getRowObject_(sheet, rowNumber, STUDENT_PROGRESS_HEADERS);
  return mapRowToProgress_(row);
}

function getOrCreateStudentProgress(firstName, lastName) {
  ensureHeaders_();
  const normalized = sanitizeStudent_(firstName, lastName);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_(SHEET_NAMES.progress);
    let rowNumber = findStudentRow_(sheet, normalized.key);

    if (!rowNumber) {
      const defaults = createDefaultRow_(normalized);
      sheet.appendRow(STUDENT_PROGRESS_HEADERS.map(function(header) {
        return defaults[header];
      }));
      rowNumber = sheet.getLastRow();
    }

    const row = getRowObject_(sheet, rowNumber, STUDENT_PROGRESS_HEADERS);
    return mapRowToProgress_(row);
  } finally {
    lock.releaseLock();
  }
}

function saveChapterAttempt(payload) {
  ensureHeaders_();
  validateChapterPayload_(payload);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const student = sanitizeStudent_(
      payload.student.firstName,
      payload.student.lastName
    );
    const chapterId = payload.chapter.id;
    const chapterMeta = CHAPTER_META[chapterId];
    const sanitizedAttempt = sanitizeChapterAttempt_(payload);
    const chapterScore = sanitizedAttempt.score;
    const rawScore = sanitizedAttempt.rawScore;
    const rawPossible = sanitizedAttempt.rawPossible;
    const passedThreshold = chapterScore >= 5;

    const progressSheet = getSheet_(SHEET_NAMES.progress);
    let rowNumber = findStudentRow_(progressSheet, student.key);
    if (!rowNumber) {
      const defaults = createDefaultRow_(student);
      progressSheet.appendRow(STUDENT_PROGRESS_HEADERS.map(function(header) {
        return defaults[header];
      }));
      rowNumber = progressSheet.getLastRow();
    }

    const row = getRowObject_(progressSheet, rowNumber, STUDENT_PROGRESS_HEADERS);
    const bestScores = extractScores_(row, 'best');
    const latestScores = extractScores_(row, 'latest');
    const attempts = extractAttempts_(row);
    const completedChapters = parseJsonArray_(row.completed_chapters_json);
    const flags = parseJsonObject_(row.flags_json);

    attempts[chapterId] = (attempts[chapterId] || 0) + 1;
    latestScores[chapterId] = chapterScore;

    const previousBest = bestScores[chapterId] || 0;
    const isBest = chapterScore > previousBest;
    if (isBest) {
      bestScores[chapterId] = chapterScore;
    }

    if (completedChapters.indexOf(chapterId) === -1) {
      completedChapters.push(chapterId);
    }

    const unlockedChapters = getUnlockedChapters_(bestScores);
    const questCompleted = isQuestComplete_(bestScores);
    const bestTotalScore = calculateTotalFromMap_(bestScores);
    const latestTotalScore = calculateTotalFromMap_(latestScores);
    const bestPercentScore = Math.round((bestTotalScore / TOTAL_POSSIBLE_SCORE) * 100);
    const latestPercentScore = Math.round((latestTotalScore / TOTAL_POSSIBLE_SCORE) * 100);
    const currentChapter = questCompleted
      ? 'final_score'
      : getCurrentChapter_(bestScores, unlockedChapters);

    const timestamp = new Date().toISOString();
    const updatedRow = buildProgressRow_({
      existingRow: row,
      timestamp: timestamp,
      student: student,
      currentChapter: currentChapter,
      questCompleted: questCompleted,
      bestScores: bestScores,
      latestScores: latestScores,
      attempts: attempts,
      bestTotalScore: bestTotalScore,
      bestPercentScore: bestPercentScore,
      latestTotalScore: latestTotalScore,
      latestPercentScore: latestPercentScore,
      unlockedChapters: unlockedChapters,
      completedChapters: completedChapters,
      flags: flags
    });

    updateRow_(progressSheet, rowNumber, STUDENT_PROGRESS_HEADERS, updatedRow);

    appendAttemptLog_({
      timestamp: timestamp,
      student_key: student.key,
      student_full_name: student.fullName,
      chapter_id: chapterId,
      chapter_name: chapterMeta.name,
      attempt_number: attempts[chapterId],
      chapter_score: chapterScore,
      chapter_raw_score: rawScore,
      chapter_raw_possible: rawPossible,
      passed_threshold: passedThreshold,
      was_best_score: isBest,
      best_score_after_attempt: bestScores[chapterId] || 0,
      total_score_after_attempt: bestTotalScore,
      percent_after_attempt: bestPercentScore,
      details_json: JSON.stringify({
        chapter: payload.chapter,
        responses: payload.responses || [],
        clientTimestamp: payload.clientTimestamp || null
      })
    });

    return {
      ok: true,
      progress: mapRowToProgress_(updatedRow),
      saveSummary: {
        chapterId: chapterId,
        chapterName: chapterMeta.name,
        latestScore: chapterScore,
        bestScore: bestScores[chapterId] || 0,
        passedThreshold: passedThreshold,
        wasBestScore: isBest
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function resetStudentQuest(firstName, lastName) {
  ensureHeaders_();
  const student = sanitizeStudent_(firstName, lastName);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_(SHEET_NAMES.progress);
    const rowNumber = findStudentRow_(sheet, student.key);
    if (!rowNumber) {
      const defaults = createDefaultRow_(student);
      sheet.appendRow(STUDENT_PROGRESS_HEADERS.map(function(header) {
        return defaults[header];
      }));
      return mapRowToProgress_(defaults);
    }

    const defaults = createDefaultRow_(student);
    updateRow_(sheet, rowNumber, STUDENT_PROGRESS_HEADERS, defaults);
    return mapRowToProgress_(defaults);
  } finally {
    lock.releaseLock();
  }
}

function ensureHeaders_() {
  const spreadsheet = getSpreadsheet_();
  ensureSheetWithHeaders_(spreadsheet, SHEET_NAMES.progress, STUDENT_PROGRESS_HEADERS);
  ensureSheetWithHeaders_(spreadsheet, SHEET_NAMES.attempts, ATTEMPT_LOG_HEADERS);
  ensureSheetWithHeaders_(spreadsheet, SHEET_NAMES.config, ['key', 'value']);
}

function getSheet_(sheetName) {
  const spreadsheet = getSpreadsheet_();
  const sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Missing sheet: ' + sheetName);
  }
  return sheet;
}

function getSpreadsheet_() {
  const properties = PropertiesService.getScriptProperties();
  const spreadsheetId = properties.getProperty('CELL_ENERGY_QUEST_SPREADSHEET_ID');
  if (spreadsheetId) {
    return SpreadsheetApp.openById(spreadsheetId);
  }

  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    return active;
  }

  const created = SpreadsheetApp.create('Cell Energy Quest Data');
  properties.setProperty('CELL_ENERGY_QUEST_SPREADSHEET_ID', created.getId());
  return created;
}

function ensureSheetWithHeaders_(spreadsheet, sheetName, headers) {
  let sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
  }

  const existingHeaders = sheet.getLastRow() > 0
    ? sheet.getRange(1, 1, 1, headers.length).getValues()[0]
    : [];
  const needsHeaders = headers.some(function(header, index) {
    return existingHeaders[index] !== header;
  });

  if (sheet.getLastRow() === 0 || needsHeaders) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
}

function sanitizeStudent_(firstName, lastName) {
  const cleanFirst = String(firstName || '').trim().replace(/\s+/g, ' ');
  const cleanLast = String(lastName || '').trim().replace(/\s+/g, ' ');
  if (!cleanFirst || !cleanLast) {
    throw new Error('First and last name are required.');
  }

  return {
    firstName: toDisplayName_(cleanFirst),
    lastName: toDisplayName_(cleanLast),
    fullName: toDisplayName_(cleanFirst) + ' ' + toDisplayName_(cleanLast),
    key: normalizeName_(cleanFirst, cleanLast)
  };
}

function toDisplayName_(value) {
  return value
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(function(part) {
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(' ');
}

function normalizeName_(firstName, lastName) {
  return (String(firstName || '').trim() + ' ' + String(lastName || '').trim())
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function findStudentRow_(sheet, studentKey) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return null;
  }

  const keyColumn = STUDENT_PROGRESS_HEADERS.indexOf('student_key') + 1;
  const values = sheet.getRange(2, keyColumn, lastRow - 1, 1).getValues();
  for (var index = 0; index < values.length; index += 1) {
    if (values[index][0] === studentKey) {
      return index + 2;
    }
  }

  return null;
}

function getRowObject_(sheet, rowNumber, headers) {
  const values = sheet.getRange(rowNumber, 1, 1, headers.length).getValues()[0];
  const row = {};
  headers.forEach(function(header, index) {
    row[header] = values[index];
  });
  return row;
}

function updateRow_(sheet, rowNumber, headers, rowObject) {
  const rowValues = headers.map(function(header) {
    return rowObject[header];
  });
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([rowValues]);
}

function createDefaultRow_(student) {
  const timestamp = new Date().toISOString();
  return {
    created_at: timestamp,
    last_updated_at: timestamp,
    student_first_name: student.firstName,
    student_last_name: student.lastName,
    student_full_name: student.fullName,
    student_key: student.key,
    current_chapter: 'mission_briefing',
    quest_completed: false,
    organelle_best: 0,
    reactant_factory_best: 0,
    mitochondria_power_best: 0,
    glucose_journey_best: 0,
    misconception_best: 0,
    best_total_score: 0,
    best_percent_score: 0,
    organelle_latest: 0,
    reactant_factory_latest: 0,
    mitochondria_power_latest: 0,
    glucose_journey_latest: 0,
    misconception_latest: 0,
    latest_total_score: 0,
    latest_percent_score: 0,
    organelle_attempts: 0,
    reactant_factory_attempts: 0,
    mitochondria_power_attempts: 0,
    glucose_journey_attempts: 0,
    misconception_attempts: 0,
    unlocked_chapters_json: JSON.stringify([CHAPTER_ORDER[0]]),
    completed_chapters_json: JSON.stringify([]),
    flags_json: JSON.stringify({})
  };
}

function buildProgressRow_(options) {
  const row = {
    created_at: options.existingRow.created_at || options.timestamp,
    last_updated_at: options.timestamp,
    student_first_name: options.student.firstName,
    student_last_name: options.student.lastName,
    student_full_name: options.student.fullName,
    student_key: options.student.key,
    current_chapter: options.currentChapter,
    quest_completed: options.questCompleted,
    best_total_score: options.bestTotalScore,
    best_percent_score: options.bestPercentScore,
    latest_total_score: options.latestTotalScore,
    latest_percent_score: options.latestPercentScore,
    unlocked_chapters_json: JSON.stringify(options.unlockedChapters),
    completed_chapters_json: JSON.stringify(options.completedChapters),
    flags_json: JSON.stringify(options.flags)
  };

  CHAPTER_ORDER.forEach(function(chapterId) {
    const meta = CHAPTER_META[chapterId];
    row[meta.best] = options.bestScores[chapterId] || 0;
    row[meta.latest] = options.latestScores[chapterId] || 0;
    row[meta.attempts] = options.attempts[chapterId] || 0;
  });

  LEGACY_CHAPTER_FIELDS.best.forEach(function(field) {
    row[field] = 0;
  });
  LEGACY_CHAPTER_FIELDS.latest.forEach(function(field) {
    row[field] = 0;
  });
  LEGACY_CHAPTER_FIELDS.attempts.forEach(function(field) {
    row[field] = 0;
  });

  return row;
}

function mapRowToProgress_(row) {
  const bestScores = extractScores_(row, 'best');
  const latestScores = extractScores_(row, 'latest');
  const attempts = extractAttempts_(row);
  const unlockedChapters = parseJsonArray_(row.unlocked_chapters_json);
  const completedChapters = parseJsonArray_(row.completed_chapters_json);

  return {
    student: {
      firstName: row.student_first_name,
      lastName: row.student_last_name,
      fullName: row.student_full_name,
      key: row.student_key
    },
    progress: {
      currentChapter: row.current_chapter || 'mission_briefing',
      questCompleted: normalizeBoolean_(row.quest_completed),
      unlockedChapters: unlockedChapters.length ? unlockedChapters : [CHAPTER_ORDER[0]],
      completedChapters: completedChapters,
      bestScores: bestScores,
      latestScores: latestScores,
      attempts: attempts,
      bestTotalScore: Number(row.best_total_score) || 0,
      bestPercentScore: Number(row.best_percent_score) || 0,
      latestTotalScore: Number(row.latest_total_score) || 0,
      latestPercentScore: Number(row.latest_percent_score) || 0,
      flags: parseJsonObject_(row.flags_json)
    }
  };
}

function extractScores_(row, scoreType) {
  return CHAPTER_ORDER.reduce(function(scores, chapterId) {
    const field = scoreType === 'best'
      ? CHAPTER_META[chapterId].best
      : CHAPTER_META[chapterId].latest;
    scores[chapterId] = Number(row[field]) || 0;
    return scores;
  }, {});
}

function extractAttempts_(row) {
  return CHAPTER_ORDER.reduce(function(attempts, chapterId) {
    attempts[chapterId] = Number(row[CHAPTER_META[chapterId].attempts]) || 0;
    return attempts;
  }, {});
}

function getUnlockedChapters_(bestScores) {
  const unlocked = [];
  for (var index = 0; index < CHAPTER_ORDER.length; index += 1) {
    const chapterId = CHAPTER_ORDER[index];
    unlocked.push(chapterId);
    if ((bestScores[chapterId] || 0) < 5) {
      break;
    }
  }
  return unlocked;
}

function isQuestComplete_(bestScores) {
  return CHAPTER_ORDER.every(function(chapterId) {
    return (bestScores[chapterId] || 0) >= 5;
  });
}

function getCurrentChapter_(bestScores, unlockedChapters) {
  for (var index = 0; index < CHAPTER_ORDER.length; index += 1) {
    var chapterId = CHAPTER_ORDER[index];
    if (unlockedChapters.indexOf(chapterId) === -1) {
      continue;
    }
    if ((bestScores[chapterId] || 0) < 5) {
      return chapterId;
    }
  }

  return unlockedChapters[unlockedChapters.length - 1] || CHAPTER_ORDER[0];
}

function calculateTotalFromMap_(scores) {
  return CHAPTER_ORDER.reduce(function(sum, chapterId) {
    return sum + (Number(scores[chapterId]) || 0);
  }, 0);
}

function appendAttemptLog_(record) {
  const sheet = getSheet_(SHEET_NAMES.attempts);
  sheet.appendRow(ATTEMPT_LOG_HEADERS.map(function(header) {
    return record[header];
  }));
}

function parseJsonArray_(value) {
  try {
    var parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function parseJsonObject_(value) {
  try {
    var parsed = JSON.parse(value || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    return {};
  }
}

function normalizeBoolean_(value) {
  return value === true || value === 'TRUE' || value === 'true';
}

function validateChapterPayload_(payload) {
  if (!payload || !payload.student || !payload.chapter) {
    throw new Error('Malformed save payload.');
  }
  if (!CHAPTER_META[payload.chapter.id]) {
    throw new Error('Invalid chapter ID: ' + payload.chapter.id);
  }
}

function sanitizeChapterAttempt_(payload) {
  const chapterId = payload.chapter.id;
  const isTeacherSkip = Boolean(
    payload.responses &&
    payload.responses[0] &&
    payload.responses[0].skippedForTesting
  );
  const expectedRawPossible = isTeacherSkip ? 10 : CHAPTER_RAW_POSSIBLE[chapterId];
  const rawPossible = clampNumber_(
    Number(payload.chapter.rawPossible),
    0,
    expectedRawPossible
  );
  const rawScore = clampNumber_(
    Number(payload.chapter.rawScore),
    0,
    rawPossible || expectedRawPossible
  );
  const score = isTeacherSkip
    ? 10
    : Math.round((rawScore / (rawPossible || expectedRawPossible)) * 10);

  return {
    score: clampNumber_(score, 0, 10),
    rawScore: rawScore,
    rawPossible: rawPossible || expectedRawPossible
  };
}

function clampNumber_(value, min, max) {
  const numericValue = Number(value);
  if (!isFinite(numericValue)) {
    return min;
  }
  return Math.max(min, Math.min(max, numericValue));
}
