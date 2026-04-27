const DRIVE_FOLDER_ID = "11VycfyloCHc8ZQuEw5xe9H2kmA_iUcfo";
const SPREADSHEET_ID = "1UEvr7HRLAWOw4ezHYnRwJXjTR-aC5NweneH34Z5t99Y";
const SHEET_NAME = "payment_uploads";

function doGet(e) {
  const action = String(
    (e && e.parameter && e.parameter.action) || "health",
  ).trim();
  const callback = String(
    (e && e.parameter && e.parameter.callback) || "",
  ).trim();

  if (action === "status") {
    const clientToken = String(
      (e && e.parameter && e.parameter.clientToken) || "",
    ).trim();
    const registrationId = String(
      (e && e.parameter && e.parameter.registrationId) || "",
    ).trim();
    return jsonResponse(getStatus_(clientToken, registrationId), callback);
  }

  return jsonResponse(getHealthStatus_(), callback);
}

function doPost(e) {
  try {
    const payload = parsePayload_(e);
    const registrationId = String(payload.registrationId || "").trim();
    const participant = payload.participant || {};
    const fullName = String(participant.fullName || "").trim();
    const email = String(participant.email || "").trim();
    const phone = String(participant.phone || "").trim();
    const submittedAt = String(payload.submittedAt || new Date().toISOString());
    const clientToken = String(payload.clientToken || "").trim();

    const file = payload.file || {};
    const fileName = String(file.name || "").trim();
    const fileType = String(file.type || "application/octet-stream").trim();
    const base64 = String(file.base64 || "").trim();

    if (!registrationId) {
      return jsonResponse({ ok: false, error: "registrationId wajib diisi." });
    }
    if (!fileName || !base64) {
      return jsonResponse({
        ok: false,
        error: "File bukti pembayaran tidak valid.",
      });
    }

    const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const timestamp = Utilities.formatDate(
      new Date(),
      "Asia/Jakarta",
      "yyyyMMdd-HHmmss",
    );
    const ext = getExtension_(fileName);
    const safeEmail = sanitizeEmail_(email);
    const safePhone = sanitizePhone_(phone);
    const tokenTag = sanitizeToken_(clientToken);
    const finalFileName = tokenTag
      ? `${timestamp}_${safeEmail}_${safePhone}_${registrationId}_${tokenTag}.${ext}`
      : `${timestamp}_${safeEmail}_${safePhone}_${registrationId}.${ext}`;

    const blob = Utilities.newBlob(
      Utilities.base64Decode(base64),
      fileType,
      finalFileName,
    );
    const createdFile = folder.createFile(blob);

    const sheet = getOrCreateSheet_();
    sheet.appendRow([
      new Date(),
      registrationId,
      fullName,
      email,
      phone,
      createdFile.getName(),
      createdFile.getId(),
      createdFile.getUrl(),
      submittedAt,
      clientToken,
    ]);

    return jsonResponse({
      ok: true,
      fileId: createdFile.getId(),
      fileName: createdFile.getName(),
      webViewLink: createdFile.getUrl(),
      webContentLink: createdFile.getDownloadUrl(),
      clientToken,
    });
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: String(error && error.message ? error.message : error),
    });
  }
}

function parsePayload_(e) {
  const rawBody = (e && e.postData && e.postData.contents) || "";
  if (rawBody) {
    try {
      return JSON.parse(rawBody);
    } catch (_err) {}
  }

  const payloadParam = e && e.parameter ? e.parameter.payload : "";
  if (payloadParam) {
    try {
      return JSON.parse(payloadParam);
    } catch (_err) {}
  }

  return (e && e.parameter) || {};
}

function getOrCreateSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    sheet.appendRow([
      "timestamp",
      "registrationId",
      "fullName",
      "email",
      "phone",
      "fileName",
      "fileId",
      "fileUrl",
      "submittedAt",
      "clientToken",
    ]);
  } else {
    ensureClientTokenColumn_(sheet);
  }

  return sheet;
}

function ensureClientTokenColumn_(sheet) {
  const lastColumn = sheet.getLastColumn();
  if (lastColumn < 1) return;
  const headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  if (headers.indexOf("clientToken") === -1) {
    sheet.getRange(1, lastColumn + 1).setValue("clientToken");
  }
}

function getHealthStatus_() {
  try {
    const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = getOrCreateSheet_();

    return {
      ok: true,
      service: "neratix-upload",
      folderId: folder.getId(),
      spreadsheetId: spreadsheet.getId(),
      sheetName: sheet.getName(),
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error && error.message ? error.message : error),
      timestamp: new Date().toISOString(),
    };
  }
}

function getStatus_(clientToken, registrationId) {
  if (!clientToken && !registrationId) {
    return {
      ok: false,
      found: false,
      error: "clientToken atau registrationId wajib diisi.",
    };
  }

  try {
    const sheet = getOrCreateSheet_();
    const lastRow = sheet.getLastRow();
    const lastColumn = sheet.getLastColumn();
    if (lastRow < 2 || lastColumn < 1) {
      return { ok: true, found: false };
    }

    const headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
    const idxClientToken = headers.indexOf("clientToken");
    const idxRegistrationId = headers.indexOf("registrationId");
    const idxFileName = headers.indexOf("fileName");
    const idxFileId = headers.indexOf("fileId");
    const idxFileUrl = headers.indexOf("fileUrl");

    const values = sheet.getRange(2, 1, lastRow - 1, lastColumn).getValues();

    for (var i = values.length - 1; i >= 0; i--) {
      var row = values[i];
      var rowClientToken =
        idxClientToken >= 0 ? String(row[idxClientToken] || "") : "";
      var rowRegistrationId =
        idxRegistrationId >= 0 ? String(row[idxRegistrationId] || "") : "";
      var tokenMatch = clientToken && rowClientToken === clientToken;
      var registrationMatch =
        registrationId && rowRegistrationId === registrationId;
      if (!tokenMatch && !registrationMatch) continue;

      return {
        ok: true,
        found: true,
        registrationId: rowRegistrationId,
        fileName: idxFileName >= 0 ? String(row[idxFileName] || "") : "",
        fileId: idxFileId >= 0 ? String(row[idxFileId] || "") : "",
        fileUrl: idxFileUrl >= 0 ? String(row[idxFileUrl] || "") : "",
        source: "sheet",
      };
    }
  } catch (error) {
    // Lanjut cek Drive jika pembacaan Sheet bermasalah.
  }

  var driveFound = findFileInDrive_(clientToken, registrationId);
  if (driveFound) {
    return {
      ok: true,
      found: true,
      registrationId: registrationId || "",
      fileName: driveFound.fileName,
      fileId: driveFound.fileId,
      fileUrl: driveFound.fileUrl,
      source: "drive",
    };
  }

  return { ok: true, found: false };
}

function getExtension_(fileName) {
  if (!fileName.includes(".")) return "jpg";
  return String(fileName.split(".").pop() || "jpg").toLowerCase();
}

function sanitizeEmail_(email) {
  if (!email) return "noemail";
  return email.replace(/[^a-zA-Z0-9@._-]/g, "_");
}

function sanitizePhone_(phone) {
  if (!phone) return "nophone";
  return phone.replace(/[^0-9+]/g, "");
}

function sanitizeToken_(token) {
  if (!token) return "";
  return String(token)
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 24);
}

function findFileInDrive_(clientToken, registrationId) {
  try {
    var folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    var files = folder.getFiles();
    var tokenNeedle = sanitizeToken_(clientToken);
    var regNeedle = String(registrationId || "");

    while (files.hasNext()) {
      var file = files.next();
      var name = String(file.getName() || "");
      var tokenMatch = tokenNeedle && name.indexOf(tokenNeedle) !== -1;
      var regMatch = regNeedle && name.indexOf(regNeedle) !== -1;
      if (!tokenMatch && !regMatch) continue;

      return {
        fileId: file.getId(),
        fileName: name,
        fileUrl: file.getUrl(),
      };
    }
  } catch (_error) {}

  return null;
}

function jsonResponse(obj, callback) {
  const safeCallback = String(callback || "").trim();
  if (safeCallback && /^[a-zA-Z_$][0-9a-zA-Z_$\.]*$/.test(safeCallback)) {
    return ContentService.createTextOutput(
      safeCallback + "(" + JSON.stringify(obj) + ");",
    ).setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
