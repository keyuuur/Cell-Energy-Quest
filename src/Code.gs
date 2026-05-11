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

const MAX_RESPONSE_COUNT = 30;
const MAX_RESPONSE_STRING_LENGTH = 500;
const MAX_DETAILS_JSON_LENGTH = 12000;
const DANGEROUS_SHEET_PREFIX = /^[=+\-@]/;

const SERVER_GRADEBOOK = {
  organelle_command: {
    expectedResponses: 10,
    prompts: {
      oc_001: { correctCategory: 'chloroplast' },
      oc_002: { correctCategory: 'mitochondria' },
      oc_003: { correctCategory: 'chloroplast' },
      oc_004: { correctCategory: 'mitochondria' },
      oc_005: { correctCategory: 'chloroplast' },
      oc_006: { correctCategory: 'mitochondria' },
      oc_008: { correctCategory: 'chloroplast' },
      oc_009: { correctCategory: 'mitochondria' },
      oc_010: { correctCategory: 'chloroplast' },
      oc_011: { correctCategory: 'mitochondria' },
      oc_012: { correctCategory: 'mitochondria' }
    },
    allowedAnswers: ['chloroplast', 'mitochondria']
  },
  reactant_factory: {
    expectedResponses: 7,
    prompts: {
      rf_photo_001: {
        type: 'build',
        inputs: ['carbon_dioxide', 'water', 'sunlight'],
        organelle: 'chloroplast',
        outputs: ['glucose', 'oxygen']
      },
      rf_photo_002: {
        type: 'build',
        inputs: ['carbon_dioxide', 'water', 'sunlight'],
        organelle: 'chloroplast',
        outputs: ['glucose', 'oxygen']
      },
      rf_photo_003: {
        type: 'build',
        inputs: ['carbon_dioxide', 'water', 'sunlight'],
        organelle: 'chloroplast',
        outputs: ['glucose', 'oxygen']
      },
      rf_resp_001: {
        type: 'build',
        inputs: ['glucose', 'oxygen'],
        organelle: 'mitochondria',
        outputs: ['carbon_dioxide', 'water', 'atp']
      },
      rf_resp_002: {
        type: 'build',
        inputs: ['glucose', 'oxygen'],
        organelle: 'mitochondria',
        outputs: ['carbon_dioxide', 'water', 'atp']
      },
      rf_link_001: {
        type: 'connection',
        cards: ['glucose', 'oxygen']
      },
      rf_link_002: {
        type: 'connection',
        cards: ['carbon_dioxide', 'water']
      }
    },
    allowedCards: ['carbon_dioxide', 'water', 'sunlight', 'glucose', 'oxygen', 'atp', 'chloroplast', 'mitochondria']
  },
  mitochondria_power: {
    expectedResponses: 5,
    prompts: {
      mp_001: { correctSupply: 'glucose_oxygen', correctResult: 'atp_bundle' },
      mp_002: { correctSupply: 'glucose_oxygen', correctResult: 'atp_bundle' },
      mp_003: { correctSupply: 'glucose_oxygen', correctResult: 'atp_bundle' },
      mp_004: { correctSupply: 'glucose_oxygen', correctResult: 'atp_bundle' },
      mp_005: { correctSupply: 'glucose_oxygen', correctResult: 'atp_bundle' }
    },
    allowedAnswers: [
      'glucose_oxygen',
      'co2_water',
      'chloroplast_only',
      'water_only',
      'sunlight_glucose',
      'atp_only',
      'glucose_water',
      'oxygen_sunlight',
      'co2_glucose',
      'sunlight_water',
      'oxygen_only',
      'atp_bundle',
      'glucose_bundle',
      'sunlight_bundle',
      'chlorophyll_bundle',
      'oxygen_bundle',
      'leaf_bundle',
      'chloroplast_bundle'
    ]
  },
  glucose_journey: {
    expectedResponses: 5,
    prompts: {
      gj_001: {
        type: 'single',
        points: 2,
        answers: ['Photosynthesis made the glucose in a chloroplast.'],
        allowed: [
          'Photosynthesis made the glucose in a chloroplast.',
          'Mitochondria built the glucose during respiration.',
          'The nucleus released glucose directly as ATP.'
        ]
      },
      gj_002: {
        type: 'multi',
        points: 2,
        answers: ['A carbohydrate', 'Matter', 'A molecule that stores chemical energy'],
        allowed: ['A carbohydrate', 'Matter', 'A molecule that stores chemical energy', 'Only energy and not matter']
      },
      gj_003: {
        type: 'multi',
        points: 2,
        answers: [
          'The plant can use it in cellular respiration.',
          'The plant can store it or use it for growth.',
          'An animal can eat the plant and get the glucose or carbohydrate.'
        ],
        allowed: [
          'The plant can use it in cellular respiration.',
          'The plant can store it or use it for growth.',
          'An animal can eat the plant and get the glucose or carbohydrate.',
          'It can only leave the plant as ATP.'
        ]
      },
      gj_004: {
        type: 'single',
        points: 2,
        answers: ['Mitochondria use glucose and oxygen to help make ATP.'],
        allowed: [
          'Mitochondria use glucose and oxygen to help make ATP.',
          'Chloroplasts use ATP to make more sunlight.',
          'The cell membrane turns glucose into chlorophyll.'
        ]
      },
      gj_005: {
        type: 'single',
        points: 2,
        answers: ['The products of one process can become inputs for the other.'],
        allowed: [
          'The products of one process can become inputs for the other.',
          'Photosynthesis and respiration are unrelated.',
          'Only animals use these molecules.'
        ]
      }
    }
  }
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
  requireAuthenticatedEmail_();
  ensureHeaders_();
  const template = HtmlService.createTemplateFromFile('Index');
  template.appTitle = APP_TITLE;
  return template
    .evaluate()
    .setTitle(APP_TITLE);
}

function include_(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getAppBootstrapData() {
  const email = requireAuthenticatedEmail_();
  ensureHeaders_();
  return {
    appTitle: APP_TITLE,
    chapterOrder: CHAPTER_ORDER.slice(),
    studentEmail: email,
    timestamp: new Date().toISOString()
  };
}

function getStudentProgress(firstName, lastName) {
  ensureHeaders_();
  const studentKey = requireAuthenticatedEmail_();
  const sheet = getSheet_(SHEET_NAMES.progress);
  const rowNumber = findStudentRow_(sheet, studentKey);
  if (!rowNumber) {
    return null;
  }

  const row = getRowObject_(sheet, rowNumber, STUDENT_PROGRESS_HEADERS);
  return mapRowToProgress_(row);
}

function getOrCreateStudentProgress(firstName, lastName) {
  ensureHeaders_();
  const normalized = getAuthenticatedStudent_(firstName, lastName);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_(SHEET_NAMES.progress);
    let rowNumber = findStudentRow_(sheet, normalized.key);

    if (!rowNumber) {
      const defaults = createDefaultRow_(normalized);
      sheet.appendRow(rowValuesFromHeaders_(STUDENT_PROGRESS_HEADERS, defaults));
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
    const student = getAuthenticatedStudent_(
      payload.student.firstName,
      payload.student.lastName
    );
    const chapterId = payload.chapter.id;
    const chapterMeta = CHAPTER_META[chapterId];
    const sanitizedAttempt = gradeChapterAttempt_(payload);
    const chapterScore = sanitizedAttempt.score;
    const rawScore = sanitizedAttempt.rawScore;
    const rawPossible = sanitizedAttempt.rawPossible;
    const passedThreshold = chapterScore >= 5;

    const progressSheet = getSheet_(SHEET_NAMES.progress);
    let rowNumber = findStudentRow_(progressSheet, student.key);
    if (!rowNumber) {
      const defaults = createDefaultRow_(student);
      progressSheet.appendRow(rowValuesFromHeaders_(STUDENT_PROGRESS_HEADERS, defaults));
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
      details_json: createAttemptDetailsJson_(payload, sanitizedAttempt)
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
  throw new Error('Student progress resets are disabled for rollout. Ask the teacher to use an admin reset workflow if one is added later.');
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
  const spreadsheetId = String(properties.getProperty('CELL_ENERGY_QUEST_SPREADSHEET_ID') || '').trim();
  if (!spreadsheetId) {
    throw new Error('Missing required script property: CELL_ENERGY_QUEST_SPREADSHEET_ID.');
  }
  return SpreadsheetApp.openById(spreadsheetId);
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

function requireAuthenticatedEmail_() {
  const email = String(Session.getActiveUser().getEmail() || '')
    .trim()
    .toLowerCase();
  if (!email || email.indexOf('@') === -1 || email.length > 254) {
    throw new Error('Please open Cell Energy Quest while signed in with your school Google account.');
  }
  return email;
}

function getAuthenticatedStudent_(firstName, lastName) {
  const email = requireAuthenticatedEmail_();
  const displayStudent = sanitizeStudent_(firstName, lastName);
  return {
    firstName: displayStudent.firstName,
    lastName: displayStudent.lastName,
    fullName: displayStudent.fullName,
    key: email,
    email: email
  };
}

function sanitizeStudent_(firstName, lastName) {
  const cleanFirst = sanitizeShortString_(firstName, 'First name').trim().replace(/\s+/g, ' ');
  const cleanLast = sanitizeShortString_(lastName, 'Last name').trim().replace(/\s+/g, ' ');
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
  const rowValues = rowValuesFromHeaders_(headers, rowObject);
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([rowValues]);
}

function rowValuesFromHeaders_(headers, rowObject) {
  return headers.map(function(header) {
    return sanitizeSheetValue_(rowObject[header]);
  });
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
  sheet.appendRow(rowValuesFromHeaders_(ATTEMPT_LOG_HEADERS, record));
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
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Malformed save payload.');
  }
  if (!payload.student || typeof payload.student !== 'object' || Array.isArray(payload.student)) {
    throw new Error('Malformed student payload.');
  }
  sanitizeStudent_(payload.student.firstName, payload.student.lastName);
  if (!payload.chapter || typeof payload.chapter !== 'object' || Array.isArray(payload.chapter)) {
    throw new Error('Malformed chapter payload.');
  }

  const chapterId = sanitizeShortString_(payload.chapter.id, 'Chapter ID');
  if (!CHAPTER_META[chapterId]) {
    throw new Error('Invalid chapter ID: ' + chapterId);
  }
  if (!Array.isArray(payload.responses)) {
    throw new Error('Responses must be an array.');
  }
  const expectedResponses = SERVER_GRADEBOOK[chapterId].expectedResponses;
  if (payload.responses.length > Math.min(MAX_RESPONSE_COUNT, expectedResponses)) {
    throw new Error('Too many responses for chapter: ' + chapterId);
  }
  if (payload.clientTimestamp !== undefined && payload.clientTimestamp !== null) {
    sanitizeShortString_(payload.clientTimestamp, 'Client timestamp');
  }
}

function sanitizeChapterAttempt_(payload) {
  return gradeChapterAttempt_(payload);
}

function gradeChapterAttempt_(payload) {
  const chapterId = sanitizeShortString_(payload.chapter.id, 'Chapter ID');
  const responses = sanitizeResponsesForChapter_(chapterId, payload.responses);
  const rawPossible = CHAPTER_RAW_POSSIBLE[chapterId];
  let rawScore = 0;

  if (chapterId === 'organelle_command') {
    rawScore = gradeOrganelleCommand_(responses);
  } else if (chapterId === 'reactant_factory') {
    rawScore = gradeReactantFactory_(responses);
  } else if (chapterId === 'mitochondria_power') {
    rawScore = gradeMitochondriaPower_(responses);
  } else if (chapterId === 'glucose_journey') {
    rawScore = gradeGlucoseJourney_(responses);
  }

  return {
    score: Math.round((rawScore / rawPossible) * 10),
    rawScore: rawScore,
    rawPossible: rawPossible,
    responses: responses
  };
}

function sanitizeResponsesForChapter_(chapterId, responses) {
  const gradebook = SERVER_GRADEBOOK[chapterId];
  if (!gradebook) {
    throw new Error('Invalid chapter ID: ' + chapterId);
  }
  if (!Array.isArray(responses)) {
    throw new Error('Responses must be an array.');
  }
  if (responses.length > Math.min(MAX_RESPONSE_COUNT, gradebook.expectedResponses)) {
    throw new Error('Too many responses for chapter: ' + chapterId);
  }

  const seen = {};
  return responses.map(function(response) {
    if (!response || typeof response !== 'object' || Array.isArray(response)) {
      throw new Error('Each response must be an object.');
    }
    const promptId = sanitizeShortString_(response.promptId, 'Prompt ID');
    if (!gradebook.prompts[promptId]) {
      throw new Error('Unknown prompt ID for ' + chapterId + ': ' + promptId);
    }
    if (seen[promptId]) {
      throw new Error('Duplicate response for prompt ID: ' + promptId);
    }
    seen[promptId] = true;

    return {
      promptId: promptId,
      studentAnswer: sanitizeStudentAnswer_(chapterId, promptId, response.studentAnswer)
    };
  });
}

function sanitizeStudentAnswer_(chapterId, promptId, answer) {
  const gradebook = SERVER_GRADEBOOK[chapterId];
  const prompt = gradebook.prompts[promptId];

  if (chapterId === 'organelle_command') {
    return sanitizeEnumString_(answer, gradebook.allowedAnswers, 'Organelle choice');
  }

  if (chapterId === 'reactant_factory') {
    if (prompt.type === 'connection') {
      const selectedCards = Array.isArray(answer)
        ? answer
        : answer && Array.isArray(answer.selectedCards)
          ? answer.selectedCards
          : null;
      return sanitizeCardArray_(selectedCards, gradebook.allowedCards, 'Connection cards', 4);
    }

    if (!answer || typeof answer !== 'object' || Array.isArray(answer)) {
      throw new Error('Reaction answer must be an object.');
    }
    return {
      inputs: sanitizeCardArray_(answer.inputs, gradebook.allowedCards, 'Reaction inputs', 5),
      organelle: sanitizeEnumString_(answer.organelle, ['chloroplast', 'mitochondria'], 'Reaction organelle'),
      outputs: sanitizeCardArray_(answer.outputs, gradebook.allowedCards, 'Reaction outputs', 5)
    };
  }

  if (chapterId === 'mitochondria_power') {
    if (!answer || typeof answer !== 'object' || Array.isArray(answer)) {
      throw new Error('Mitochondria answer must be an object.');
    }
    return {
      supply: sanitizeEnumString_(answer.supply, gradebook.allowedAnswers, 'Mitochondria supply'),
      result: sanitizeEnumString_(answer.result, gradebook.allowedAnswers, 'Mitochondria result')
    };
  }

  if (chapterId === 'glucose_journey') {
    const allowed = prompt.allowed;
    if (prompt.type === 'multi') {
      return sanitizeCardArray_(answer, allowed, 'Glucose journey choices', allowed.length);
    }
    return sanitizeEnumString_(answer, allowed, 'Glucose journey choice');
  }

  throw new Error('Unsupported chapter ID: ' + chapterId);
}

function gradeOrganelleCommand_(responses) {
  return responses.reduce(function(score, response) {
    const prompt = SERVER_GRADEBOOK.organelle_command.prompts[response.promptId];
    return score + (response.studentAnswer === prompt.correctCategory ? 1 : 0);
  }, 0);
}

function gradeReactantFactory_(responses) {
  const responseMap = mapResponsesByPrompt_(responses);
  return Object.keys(SERVER_GRADEBOOK.reactant_factory.prompts).reduce(function(score, promptId) {
    const prompt = SERVER_GRADEBOOK.reactant_factory.prompts[promptId];
    const response = responseMap[promptId];
    if (!response) {
      return score;
    }

    if (prompt.type === 'connection') {
      const selectedCards = response.studentAnswer;
      const cardsCorrect = sameMembers_(selectedCards, prompt.cards);
      const noExtras = selectedCards.length === prompt.cards.length;
      return score + (cardsCorrect ? 1 : 0) + (noExtras ? 1 : 0);
    }

    const answer = response.studentAnswer;
    const inputCorrect = sameMembers_(answer.inputs, prompt.inputs);
    const organelleCorrect = answer.organelle === prompt.organelle;
    const outputCorrect = sameMembers_(answer.outputs, prompt.outputs);
    const noExtras = answer.inputs.length === prompt.inputs.length && answer.outputs.length === prompt.outputs.length;
    return score + (inputCorrect ? 1 : 0) + (organelleCorrect ? 1 : 0) + (outputCorrect ? 1 : 0) + (noExtras ? 1 : 0);
  }, 0);
}

function gradeMitochondriaPower_(responses) {
  return responses.reduce(function(score, response) {
    const prompt = SERVER_GRADEBOOK.mitochondria_power.prompts[response.promptId];
    return score
      + (response.studentAnswer.supply === prompt.correctSupply ? 1 : 0)
      + (response.studentAnswer.result === prompt.correctResult ? 1 : 0);
  }, 0);
}

function gradeGlucoseJourney_(responses) {
  return responses.reduce(function(score, response) {
    const prompt = SERVER_GRADEBOOK.glucose_journey.prompts[response.promptId];
    const answer = response.studentAnswer;
    if (prompt.type === 'single') {
      return score + (answer === prompt.answers[0] ? prompt.points : 0);
    }

    const incorrectSelections = answer.filter(function(item) {
      return prompt.answers.indexOf(item) === -1;
    });
    const correctSelections = answer.filter(function(item) {
      return prompt.answers.indexOf(item) !== -1;
    });
    if (!incorrectSelections.length && correctSelections.length === prompt.answers.length) {
      return score + prompt.points;
    }
    if (!incorrectSelections.length && correctSelections.length >= 2) {
      return score + 1;
    }
    return score;
  }, 0);
}

function mapResponsesByPrompt_(responses) {
  return responses.reduce(function(map, response) {
    map[response.promptId] = response;
    return map;
  }, {});
}

function sameMembers_(selected, expected) {
  if (!Array.isArray(selected) || !Array.isArray(expected) || selected.length !== expected.length) {
    return false;
  }
  const sortedSelected = selected.slice().sort();
  const sortedExpected = expected.slice().sort();
  return sortedSelected.every(function(value, index) {
    return value === sortedExpected[index];
  });
}

function sanitizeEnumString_(value, allowedValues, fieldName) {
  const cleanValue = sanitizeShortString_(value, fieldName);
  if (allowedValues.indexOf(cleanValue) === -1) {
    throw new Error('Invalid ' + fieldName + ': ' + cleanValue);
  }
  return cleanValue;
}

function sanitizeCardArray_(values, allowedValues, fieldName, maxItems) {
  if (!Array.isArray(values)) {
    throw new Error(fieldName + ' must be an array.');
  }
  if (values.length > maxItems) {
    throw new Error(fieldName + ' has too many values.');
  }
  return values.map(function(value) {
    return sanitizeEnumString_(value, allowedValues, fieldName);
  });
}

function sanitizeShortString_(value, fieldName) {
  const cleanValue = String(value === undefined || value === null ? '' : value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim();
  if (cleanValue.length > MAX_RESPONSE_STRING_LENGTH) {
    throw new Error(fieldName + ' is too long.');
  }
  return cleanValue;
}

function sanitizeSheetValue_(value) {
  if (typeof value !== 'string') {
    return value;
  }
  const cleanValue = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ');
  return DANGEROUS_SHEET_PREFIX.test(cleanValue.trimStart())
    ? "'" + cleanValue
    : cleanValue;
}

function createAttemptDetailsJson_(payload, sanitizedAttempt) {
  const details = JSON.stringify({
    chapterId: sanitizeShortString_(payload.chapter.id, 'Chapter ID'),
    responses: sanitizedAttempt.responses,
    clientTimestamp: payload.clientTimestamp
      ? sanitizeShortString_(payload.clientTimestamp, 'Client timestamp')
      : null,
    serverGrading: {
      rawScore: sanitizedAttempt.rawScore,
      rawPossible: sanitizedAttempt.rawPossible,
      score: sanitizedAttempt.score
    }
  });

  if (details.length > MAX_DETAILS_JSON_LENGTH) {
    throw new Error('Attempt details are too large.');
  }
  return details;
}

function clampNumber_(value, min, max) {
  const numericValue = Number(value);
  if (!isFinite(numericValue)) {
    return min;
  }
  return Math.max(min, Math.min(max, numericValue));
}
