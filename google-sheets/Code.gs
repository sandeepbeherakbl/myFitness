/**
 * FORM 90 — Google Sheets Sync Backend (Google Apps Script)
 *
 * Setup (takes ~2 minutes):
 * 1. Create a new Google Sheet (e.g. "FORM 90 Transformation").
 * 2. Open Extensions → Apps Script.
 * 3. Delete any sample code, paste this entire file, and press Save (Cmd/Ctrl + S).
 * 4. Optional: Set SYNC_TOKEN below to any private passphrase.
 * 5. Click Deploy → New deployment → Select type: "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone (or "Anyone with Google account" if only testing logged-in)
 * 6. Authorize permissions when prompted, then copy the Web App URL into FORM 90 → Plan Settings.
 */

const SYNC_TOKEN = ''; // Optional: add a private passphrase matching Plan Settings
const CHUNK_SIZE = 40000;

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function checkToken(token) {
  if (!SYNC_TOKEN) return true;
  return String(token || '') === SYNC_TOKEN;
}

function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (headers && headers.length) {
    sheet.clearContents();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange
      .setBackground('#171A20')
      .setFontColor('#E7CFA0')
      .setFontWeight('bold')
      .setHorizontalAlignment('left');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function writeTable(ss, name, headers, rows) {
  const sheet = getOrCreateSheet(ss, name, headers);
  if (rows && rows.length) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
  // Keep columns readable
  for (let c = 1; c <= headers.length; c++) {
    sheet.autoResizeColumn(c);
    if (sheet.getColumnWidth(c) > 360) {
      sheet.setColumnWidth(c, 360);
    }
  }
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = params.action || 'ping';
    if (!checkToken(params.token)) {
      return jsonResponse({ ok: false, error: 'Invalid sync token.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'ping') {
      return jsonResponse({
        ok: true,
        sheetName: ss.getName(),
        sheetUrl: ss.getUrl(),
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'pull') {
      const backupSheet = ss.getSheetByName('App_State_Backup');
      if (!backupSheet) {
        return jsonResponse({ ok: false, error: 'No backup found yet. Push from the app first.' });
      }
      const lastRow = backupSheet.getLastRow();
      if (lastRow < 2) {
        return jsonResponse({ ok: false, error: 'Backup sheet is empty.' });
      }
      const values = backupSheet.getRange(2, 1, lastRow - 1, 3).getValues();
      const updatedAt = values[0][0] || '';
      const rawJSON = values.map(function (r) { return String(r[2] || ''); }).join('');
      const state = JSON.parse(rawJSON);
      return jsonResponse({
        ok: true,
        updatedAt: updatedAt,
        sheetName: ss.getName(),
        state: state
      });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!checkToken(body.token)) {
      return jsonResponse({ ok: false, error: 'Invalid sync token.' });
    }

    const action = body.action || 'push';
    if (action !== 'push') {
      return jsonResponse({ ok: false, error: 'Unknown POST action: ' + action });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const tables = body.tables || {};
    const nowISO = new Date().toISOString();

    if (tables.dailyNutrition) {
      writeTable(ss, 'Daily_Nutrition', tables.dailyNutrition.headers, tables.dailyNutrition.rows);
    }
    if (tables.workoutLogs) {
      writeTable(ss, 'Workout_Logs', tables.workoutLogs.headers, tables.workoutLogs.rows);
    }
    if (tables.measurements) {
      writeTable(ss, 'Measurements', tables.measurements.headers, tables.measurements.rows);
    }
    if (tables.exercisePRs) {
      writeTable(ss, 'Exercise_PRs', tables.exercisePRs.headers, tables.exercisePRs.rows);
    }
    if (tables.dietPlan) {
      writeTable(ss, 'Diet_Plan', tables.dietPlan.headers, tables.dietPlan.rows);
    }
    if (tables.workoutPlan) {
      writeTable(ss, 'Workout_Plan', tables.workoutPlan.headers, tables.workoutPlan.rows);
    }

    // Store full lossless JSON state in safe chunks so every cell stays under 50,000 chars
    if (body.state) {
      const json = JSON.stringify(body.state);
      const chunks = [];
      for (let i = 0; i < json.length; i += CHUNK_SIZE) {
        chunks.push([nowISO, chunks.length + 1, json.slice(i, i + CHUNK_SIZE)]);
      }
      writeTable(ss, 'App_State_Backup', ['Updated_At', 'Chunk_Index', 'JSON_Chunk'], chunks);
    }

    return jsonResponse({
      ok: true,
      sheetName: ss.getName(),
      sheetUrl: ss.getUrl(),
      updatedAt: nowISO
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

