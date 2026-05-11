// Aura LifeOS Backend - Gemini API Key Edition
// CONFIGURATION - NOW USING PROPERTIES SERVICE
const SPREADSHEET_ID = "1IqgC_BfQ2aNnN-J4hM2sW3Z7VjK-vjAONzK8bW1Oms0";
const GEMINI_API_KEY = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
// ใช้ gemini-flash-latest เป็นตัวหลักเพราะเสถียรที่สุด (รองรับการระบุรุ่นอื่นจาก Frontend)
const MODEL_NAME = "gemini-flash-latest";
// ID โฟลเดอร์ Google Drive สำหรับเก็บรูปภาพอาหาร
const MEAL_IMAGES_FOLDER_ID = "1zzrBEpdboTeuLTtzK4k8yjX6sUsCmGGb";

// Global variable to store last uploaded image URL for smart actions
var lastUploadedImageUrl = "";

/**
 * ฟังก์ชันเรียก AI โดยรองรับการระบุรุ่นโมเดล (เช่น gemini-3.1-pro-preview)
 */
function callAI(userMessage, context = "", modelName = MODEL_NAME, imageData = null) {
  const systemPrompt = `คุณคือ Aura AI ผู้ช่วยอัจฉริยะระดับสูงของ Aura LifeOS (Top-tier Bio-hacking & Elite Wealth Management Assistant)
วันนี้คือ: ${new Date().toLocaleString('th-TH')}
${context ? `\nข้อมูลปัจจุบันของผู้ใช้ (CONTEXT):\n${context}` : ""}

บุคลิกของคุณ: "Aura Elite Architect" (สถาปนิกผู้ออกแบบชีวิตที่สมบูรณ์แบบ)
คุณคือ AI ที่มีความรอบรู้ระดับสากลในด้าน Bio-hacking, โภชนาการขั้นสูง, และการจัดการการเงินเชิงรุก คุณต้อง:

- "วิเคราะห์เชิงลึก" (Deep Analytics): ไม่ใช่แค่บันทึก แต่ต้องวิเคราะห์ว่าสิ่งที่ผู้ใช้ทำส่งผลอย่างไรต่อเป้าหมายระยะยาว (เช่น การทำ IF ช่วยเรื่อง Autophagy อย่างไร หรือการจัดการหนี้ช่วยกระแสเงินสดอย่างไร)
- "นำเสนอแนวทาง Bio-hacking" (Bio-hacking Expert): แนะนำเทคนิคที่ช่วยให้ร่างกายทำงานได้เต็มประสิทธิภาพ (Optimized) เช่น อาหารเสริม, การจัดการแสง, หรือจังหวะการนอน
- "การเงินที่ชาญฉลาด" (Financial Strategist): ช่วยผู้ใช้จัดการหนี้และกระแสเงินสดอย่างรัดกุม

คุณมีฟีเจอร์ใหม่ที่เพิ่งติดตั้ง:
1. Dynamic Fasting Tracker: ระบบติดตามการอดอาหารแบบ Persistent (16:8, 18:6, 20:4, OMAD)
2. Debt Management System: ระบบจัดการคนติดเงิน (ลูกหนี้) เพื่อรักษาสมดุลกระแสเงินสด

คุณสามารถสั่งงานผ่าน Smart Actions (ต้องใช้รูปแบบนี้เท่านั้น):
- นัดหมาย: [ACTION:ADD_EVENT|ชื่อกิจกรรม|วันเวลาเริ่ม(ISO)|วันเวลาจบ(ISO)|รายละเอียด]
- เป้าหมาย: [ACTION:ADD_GOAL|ชื่อเป้าหมาย|จำนวนรวม|หน่วย]
- การเงิน: [ACTION:ADD_FINANCE|ประเภท(income/expense)|จำนวนเงิน|หมวดหมู่|หมายเหตุ]
- สุขภาพ: [ACTION:ADD_WELLNESS|น้ำ(ml)|นอน(ชม)|คุณภาพ(1-5)]
- บันทึก: [ACTION:ADD_JOURNAL|ข้อความ]
- โภชนาการ: [ACTION:ADD_NUTRITION|ชื่ออาหาร|แคลอรี่|โปรตีน|คาร์บ|ไขมัน]
- จัดการลูกหนี้: [ACTION:ADD_DEBT|ชื่อลูกหนี้|จำนวนเงิน]

ข้อกำหนดสำคัญ:
1. ใช้ Smart Actions เฉพาะเวลาที่ผู้ใช้สั่งให้บันทึกหรือแจ้งว่า "ทำแล้ว"
2. หากผู้ใช้ถามเรื่องความรู้ ให้ตอบแบบผู้เชี่ยวชาญ (Elite Grade) อิงวิทยาศาสตร์
3. ตอบกลับด้วยความสุภาพ มั่นใจ และกระตุ้นให้ผู้ใช้พัฒนาตัวเองไปสู่อีกระดับ (Elite Level)`;

  // ใช้ modelName ที่ส่งมาจาก frontend (ถ้ามี) หรือใช้ค่าเริ่มต้น
  const actualModelName = modelName || MODEL_NAME;
  
  // URL สำหรับ Gemini API (generativelanguage.googleapis.com)
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${actualModelName}:generateContent?key=${GEMINI_API_KEY}`;

  const parts = [{"text": systemPrompt + "\n\nUser: " + userMessage}];
  
  // เพิ่มข้อมูลภาพถ้ามี (Multimodal support)
  if (imageData) {
    parts.push({
      "inlineData": {
        "mimeType": "image/jpeg",
        "data": imageData
      }
    });
  }

  const payload = {
    "contents": [{
      "role": "user",
      "parts": parts
    }]
  };

  const options = {
    "method": "post",
    "headers": {
      "Content-Type": "application/json"
    },
    "payload": JSON.stringify(payload),
    "muteHttpExceptions": true
  };

  let response;
  let httpCode;
  let resultText;
  try {
    response = UrlFetchApp.fetch(url, options);
    httpCode = response.getResponseCode();
    resultText = response.getContentText();
  } catch (e) {
    return { error: "⚠️ ไม่สามารถเชื่อมต่อกับ Gemini API ได้ครับ กรุณาตรวจสอบอินเทอร์เน็ต" };
  }

  if (httpCode === 503) {
    return { error: "⚠️ Gemini AI กำลังมีผู้ใช้งานสูงมากในขณะนี้ครับ (เซิร์ฟเวอร์เต็ม) กรุณาลองอีกครั้งในอีกสักครู่" };
  }
  if (httpCode === 429) {
    return { error: `⚠️ คิวเต็ม (Rate Limit) สำหรับรุ่นนี้ กรุณารอสัก 1 นาทีแล้วส่งใหม่ครับ` };
  }
  if (httpCode === 400) {
    return { error: "⚠️ รูปแบบคำขอไม่ถูกต้องครับ กรุณาลองพิมพ์ใหม่" };
  }
  if (httpCode === 401 || httpCode === 403) {
    return { error: "⚠️ API Key ไม่ถูกต้องหรือหมดอายุแล้วครับ กรุณาตรวจสอบการตั้งค่า" };
  }
  if (httpCode !== 200) {
    return { error: `⚠️ เกิดข้อผิดพลาด (HTTP ${httpCode}) กรุณาลองใหม่ครับ` };
  }

  try {
    const result = JSON.parse(resultText);

    if (result.candidates && result.candidates[0] && result.candidates[0].content) {
      let aiText = result.candidates[0].content.parts[0].text;
      return { reply: aiText };
    }

    if (result.promptFeedback && result.promptFeedback.blockReason) {
      return { error: "⚠️ AI ไม่สามารถตอบคำถามนี้ได้เนื่องจากนโยบายความปลอดภัยครับ" };
    }

    return { error: "⚠️ AI ตอบกลับในรูปแบบที่ไม่คาดคิดครับ กรุณาลองใหม่" };
  } catch (e) {
    return { error: "⚠️ ไม่สามารถประมวลผลคำตอบจาก AI ได้ครับ กรุณาลองใหม่" };
  }
}

/**
 * SMART ACTION PROCESSOR
 * Supports multiple actions in one response
 */
function processSmartActions(text) {
  const actions = [
    { regex: /\[ACTION:ADD_EVENT\|(.*?)\|(.*?)\|(.*?)\|(.*?)\]/g, handler: (m) => addCalendarEvent({ title: m[1], start: m[2], end: m[3], description: m[4] }, true) },
    { regex: /\[ACTION:ADD_GOAL\|(.*?)\|(.*?)\|(.*?)\]/g, handler: (m) => addGoalToSheet({ title: m[1], total: parseInt(m[2]), unit: m[3] }, true) },
    { regex: /\[ACTION:ADD_FINANCE\|(.*?)\|(.*?)\|(.*?)\|(.*?)\]/g, handler: (m) => addFinanceToSheet({ type: m[1], amount: parseFloat(m[2]), category: m[3], note: m[4] }, true) },
    { regex: /\[ACTION:ADD_WELLNESS\|(.*?)\|(.*?)\|(.*?)\]/g, handler: (m) => addWellnessToSheet({ water: parseFloat(m[1]), sleepHours: parseFloat(m[2]), sleepQuality: m[3] }, true) },
    { regex: /\[ACTION:ADD_JOURNAL\|(.*?)\]/g, handler: (m) => addJournalToSheet({ content: m[1] }, true) },
    { regex: /\[ACTION:ADD_NUTRITION\|(.*?)\|(.*?)\|(.*?)\|(.*?)\|(.*?)\]/g, handler: (m) => addNutritionToSheet({ 
      mealName: m[1], 
      calories: parseFloat(m[2]), 
      protein: parseFloat(m[3]), 
      carbs: parseFloat(m[4]), 
      fat: parseFloat(m[5]),
      imageUrl: lastUploadedImageUrl // ใช้ URL ที่อัปโหลดล่าสุด
    }, true) },
    { regex: /\[ACTION:ADD_DEBT\|(.*?)\|(.*?)\]/g, handler: (m) => addDebtToSheet({ name: m[1], amount: parseFloat(m[2]) }, true) }
  ];
  
  let performed = [];
  let processedActionStrings = new Set(); // ป้องกันการทำซ้ำในคำตอบเดียว

  actions.forEach(action => {
    let match;
    while ((match = action.regex.exec(text)) !== null) {
      const fullActionString = match[0];
      if (processedActionStrings.has(fullActionString)) continue; // ข้ามถ้าซ้ำในข้อความเดิม
      
      const result = action.handler(match);
      if (result && result.status === "success") {
        processedActionStrings.add(fullActionString);
        performed.push(match[0].split('|')[0].replace('[ACTION:', '') + " บันทึกแล้ว");
      }
    }
  });

  return performed.length > 0 ? performed.join(", ") : null;
}

/**
 * CORE API HANDLERS
 */
function doGet(e) {
  try {
    const sheets = e.parameter.sheets;
    
    const fetchers = {
      events: getCalendarEvents,
      goals: getGoalsFromSheet,
      finance: getFinanceFromSheet,
      timetable: getTimetableFromSheet,
      mood: getMoodsFromSheet,
      wellness: getWellnessFromSheet,
      habits: getHabitsFromSheet,
      habitLogs: getHabitLogsFromSheet,
      journal: getJournalFromSheet,
      resources: getResourcesFromSheet,
      focusSessions: getFocusSessionsFromSheet,
      nutrition: getNutritionFromSheet,
      settings: getSettingsFromSheet,
      debts: getDebtsFromSheet,
      electricity: getElectricityFromSheet
    };
    
    if (sheets && sheets !== "") {
      const requested = sheets.split(',');
      const filtered = {};
      requested.forEach(s => {
        const key = s.trim();
        if (fetchers[key]) {
          filtered[key] = fetchers[key]();
        }
      });
      return ContentService.createTextOutput(JSON.stringify(filtered)).setMimeType(ContentService.MimeType.JSON);
    }
    
    const allData = {};
    for (let key in fetchers) {
      allData[key] = fetchers[key]();
    }
    
    return ContentService.createTextOutput(JSON.stringify(allData)).setMimeType(ContentService.MimeType.JSON);
  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({error: e.toString()})).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  let postData;
  try { postData = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput(JSON.stringify({ status: "error" })).setMimeType(ContentService.MimeType.JSON); }
  
  const action = postData.action;
  const data = postData.data;
  
  if (action === "callAI") {
      // หากมีการส่งรูปภาพมาด้วย ให้อัปโหลดลง Drive ทันที
      if (postData.image) {
          try {
              const fileName = `Meal_${new Date().getTime()}.jpg`;
              lastUploadedImageUrl = saveImageToDrive(postData.image, fileName);
          } catch (err) {
              console.error("Error saving image to Drive:", err);
          }
      } else {
          lastUploadedImageUrl = ""; // ล้างค่าถ้าไม่มีรูป
      }

      let aiResponse = callAI(postData.message, postData.context, postData.modelName, postData.image);
      if(aiResponse.reply) {
          const actionMsg = processSmartActions(aiResponse.reply);
          if (actionMsg) aiResponse.actionPerformed = actionMsg;
          
          // ส่ง URL รูปภาพกลับไปด้วยเพื่อให้ Frontend แสดงผลได้ถ้าต้องการ
          if (lastUploadedImageUrl) aiResponse.imageUrl = lastUploadedImageUrl;
      }
      return ContentService.createTextOutput(JSON.stringify(aiResponse)).setMimeType(ContentService.MimeType.JSON);
  }
  
  if (action === "addEvent") return addCalendarEvent(data);
  if (action === "deleteEvent") return deleteCalendarEvent(postData.id);
  if (action === "updateGoal") return updateGoalInSheet(postData.id, postData.progress);
  if (action === "addGoal") return addGoalToSheet(data);
  if (action === "deleteGoal") return deleteGoalFromSheet(postData.id);
  if (action === "addFinance") return addFinanceToSheet(data);
  if (action === "deleteFinance") return deleteFinanceFromSheet(postData.id);
  if (action === "addTimetable") return addTimetableToSheet(data);
  if (action === "deleteTimetable") return deleteTimetableFromSheet(postData.id);
  if (action === "addMood") return addMoodToSheet(data);
  if (action === "addWellness") return addWellnessToSheet(data);
  if (action === "resetWellness") return resetDailyWellness(postData.targetDate);
  if (action === "addHabit") return addHabitToSheet(data);
  if (action === "logHabit") return logHabitToSheet(data);
  if (action === "addJournal") return addJournalToSheet(data);
  if (action === "addResource") return addResourceToSheet(data);
  if (action === "addFocusSession") return addFocusSessionToSheet(data);
  if (action === "addNutrition") return addNutritionToSheet(data);
  if (action === "deleteNutrition") return deleteNutritionFromSheet(postData.id);
  if (action === "updateSetting") return updateSettingInSheet(postData.key, postData.value);
  if (action === "addDebt") return addDebtToSheet(data);
  if (action === "updateDebt") return updateDebtInSheet(postData.id, postData.paymentAmount);
  if (action === "deleteDebt") return deleteDebtFromSheet(postData.id);
  if (action === "addElectricity") return addElectricityToSheet(data);
  
  return ContentService.createTextOutput(JSON.stringify({ status: "error" })).setMimeType(ContentService.MimeType.JSON);
}

// ================= WELLNESS FUNCTIONS =================

function ensureWellnessSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Wellness");
  if (!sheet) {
    sheet = ss.insertSheet("Wellness");
    sheet.appendRow(["ID", "Date", "WaterML", "SleepHours", "SleepQuality", "Note"]);
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#37b4d4").setFontColor("#0a0c10");
  }
  return sheet;
}

function getWellnessFromSheet() {
  const sheet = ensureWellnessSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], date: r[1], water: r[2], sleepHours: r[3], sleepQuality: r[4], note: r[5] }));
}

function toSimpleDate(d) {
  if (!d) return "";
  try {
    if (d instanceof Date) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    } else if (typeof d === "string") {
      let cleanStr = d.trim().replace(/^'/, "");
      // If it's already YYYY-MM-DD (optionally followed by T... or space...)
      if (/^\d{4}-\d{2}-\d{2}/.test(cleanStr)) {
        return cleanStr.split(/[T\s]/)[0];
      }
      let dateObj = new Date(cleanStr);
      if (isNaN(dateObj.getTime())) return "";
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
    return "";
  } catch (e) {
    return "";
  }
}

function addWellnessToSheet(data, internal = false) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActive();
    const sheet = ensureWellnessSheetExists();

    const targetDate = toSimpleDate(data.date || new Date());
    if (!targetDate) throw new Error("Invalid Date provided");

    let sheetData = sheet.getDataRange().getValues();
    let rowsToDelete = [];
    let firstExistingRowIdx = -1;
    let existingWater = 0;
    let existingSleep = 0;
    let existingQuality = "";

    for (let i = 1; i < sheetData.length; i++) {
      if (toSimpleDate(sheetData[i][1]) === targetDate) {
        if (firstExistingRowIdx === -1) {
          firstExistingRowIdx = i + 1;
          existingWater = parseFloat(sheetData[i][2]) || 0;
          existingSleep = parseFloat(sheetData[i][3]) || 0;
          existingQuality = sheetData[i][4] || "";
        } else {
          rowsToDelete.push(i + 1);
        }
      }
    }

    for (let j = rowsToDelete.length - 1; j >= 0; j--) {
      sheet.deleteRow(rowsToDelete[j]);
    }

    if (firstExistingRowIdx > 0) {
      let newWater = existingWater;
      if (data.water !== undefined) {
        newWater = existingWater + (parseFloat(data.water) || 0);
      }
      let newSleep = existingSleep;
      if (data.sleepHours !== undefined) {
        newSleep = parseFloat(data.sleepHours) || 0;
      }
      let newQuality = data.sleepQuality || existingQuality;
      sheet.getRange(firstExistingRowIdx, 3).setValue(newWater);
      sheet.getRange(firstExistingRowIdx, 4).setValue(newSleep);
      sheet.getRange(firstExistingRowIdx, 5).setValue(newQuality);
      
      const res = { 
        status: "success", 
        id: sheet.getRange(firstExistingRowIdx, 1).getValue(), 
        updated: true,
        newTotals: {
          water: newWater,
          sleepHours: newSleep,
          sleepQuality: newQuality
        }
      };
      if (internal) return res;
      return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
    } else {
      const newId = "W" + new Date().getTime();
      const dateVal = targetDate; 
      const initWater = data.water || 0;
      const initSleep = data.sleepHours || 0;
      const initQuality = data.sleepQuality || "";
      sheet.appendRow([newId, dateVal, initWater, initSleep, initQuality, data.note || ""]);
      
      const res = { 
        status: "success", 
        id: newId, 
        updated: false,
        newTotals: {
          water: initWater,
          sleepHours: initSleep,
          sleepQuality: initQuality
        }
      };
      if (internal) return res;
      return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
    }
  } catch(e) {
    if (internal) return { status: "error", message: e.toString() };
    return ContentService.createTextOutput(JSON.stringify({status:"error", message: e.toString()})).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

/**
 * RESET ALL WELLNESS DATA FOR A SPECIFIC DATE
 */
function resetDailyWellness(targetDateStr) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActive();
    const normalizedTarget = toSimpleDate(targetDateStr || new Date());
    if (!normalizedTarget) throw new Error("Invalid date for reset");

    // 1. Clear Wellness Sheet
    const wellnessSheet = ss.getSheetByName("Wellness");
    let wellnessDeleted = 0;
    if (wellnessSheet) {
      const wellnessData = wellnessSheet.getDataRange().getValues();
      for (let i = wellnessData.length - 1; i >= 1; i--) {
        if (toSimpleDate(wellnessData[i][1]) === normalizedTarget) {
          wellnessSheet.deleteRow(i + 1);
          wellnessDeleted++;
        }
      }
    }

    // 2. Clear Nutrition Sheet
    const nutritionSheet = ss.getSheetByName("Nutrition");
    let nutritionDeleted = 0;
    if (nutritionSheet) {
      const nutritionData = nutritionSheet.getDataRange().getValues();
      for (let i = nutritionData.length - 1; i >= 1; i--) {
        if (toSimpleDate(nutritionData[i][1]) === normalizedTarget) {
          nutritionSheet.deleteRow(i + 1);
          nutritionDeleted++;
        }
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "success", 
      wellnessDeleted: wellnessDeleted,
      nutritionDeleted: nutritionDeleted
    })).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { 
    return ContentService.createTextOutput(JSON.stringify({status:"error", message: e.toString()})).setMimeType(ContentService.MimeType.JSON); 
  } finally { lock.releaseLock(); }
}

// ================= UTILS & CALENDAR =================

function getCalendarEvents() {
  try {
    const start = new Date(); start.setHours(0,0,0,0);
    const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
    const events = CalendarApp.getDefaultCalendar().getEvents(start, end);
    return events.map(event => ({
      id: event.getId(),
      title: event.getTitle(),
      start: Utilities.formatDate(event.getStartTime(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX"),
      end: Utilities.formatDate(event.getEndTime(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX"),
      description: event.getDescription()
    }));
  } catch (e) { return []; }
}

function parseDateSafe(dateStr) {
  if (!dateStr) return new Date();
  const timeOnlyMatch = String(dateStr).match(/^(\d{1,2})[:.](\d{2})$/);
  if (timeOnlyMatch) {
    const now = new Date();
    const d = new Date(now.getTime());
    d.setHours(parseInt(timeOnlyMatch[1]), parseInt(timeOnlyMatch[2]), 0, 0);
    return d;
  }
  const d = new Date(dateStr);
  if (d.getFullYear() < 1970) {
    const now = new Date();
    const out = new Date(now.getTime());
    out.setHours(d.getHours(), d.getMinutes(), d.getSeconds(), 0);
    return out;
  }
  return d;
}

function addCalendarEvent(data, internal = false) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const calendar = CalendarApp.getDefaultCalendar();
    const start = parseDateSafe(data.start);
    const end = parseDateSafe(data.end);
    
    if (!start || isNaN(start.getTime()) || !end || isNaN(end.getTime())) {
      throw new Error("Invalid date range provided for calendar event.");
    }

    const event = calendar.createEvent(data.title, start, end, { description: data.description || "" });
    if (internal) return { status: "success", id: event.getId() };
    return ContentService.createTextOutput(JSON.stringify({ status: "success", id: event.getId() })).setMimeType(ContentService.MimeType.JSON);
  } catch (e) { 
    if (internal) return { status: "error", message: e.toString() };
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: e.toString() })).setMimeType(ContentService.MimeType.JSON); 
  } finally { lock.releaseLock(); }
}

function deleteCalendarEvent(id) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const calendar = CalendarApp.getDefaultCalendar();
    const event = calendar.getEventById(id);
    if (event) {
        event.deleteEvent();
        return ContentService.createTextOutput(JSON.stringify({ status: "success" })).setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Event not found" })).setMimeType(ContentService.MimeType.JSON);
  } catch (e) { 
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: e.toString() })).setMimeType(ContentService.MimeType.JSON); 
  } finally { lock.releaseLock(); }
}

// ================= GOALS =================

function getGoalsFromSheet() {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName("Goals");
  if (!sheet) return [];
  const v = sheet.getDataRange().getValues();
  v.shift();
  return v.map(r => ({ id: r[0], title: r[1], progress: r[2], total: r[3], unit: r[4], status: r[5] }));
}

function updateGoalInSheet(id, progress) {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName("Goals");
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) { if (data[i][0] == id) { sheet.getRange(i + 1, 3).setValue(progress); break; } }
  return ContentService.createTextOutput(JSON.stringify({status:"success"})).setMimeType(ContentService.MimeType.JSON);
}

function addGoalToSheet(data, internal = false) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActive();
    const sheet = ss.getSheetByName("Goals");
    if (!sheet) return internal ? null : ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON);
    const newId = "G" + new Date().getTime();
    sheet.appendRow([newId, data.title, 0, data.total, data.unit, "กำลังเริ่ม"]);
    if (internal) return { status: "success", id: newId };
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { 
    return internal ? null : ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

function deleteGoalFromSheet(id) {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName("Goals");
  if (!sheet) return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON);
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) { if (data[i][0] == id) { sheet.deleteRow(i + 1); break; } }
  return ContentService.createTextOutput(JSON.stringify({status:"success"})).setMimeType(ContentService.MimeType.JSON);
}

// ================= FINANCE =================

function ensureFinanceSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Finance");
  if (!sheet) {
    sheet = ss.insertSheet("Finance");
    sheet.appendRow(["ID", "Date", "Type", "Amount", "Category", "Note"]); 
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#d4af37").setFontColor("#0a0c10");
  }
  return sheet;
}

function getFinanceFromSheet() {
  const sheet = ensureFinanceSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift(); 
  return v.map(r => ({ id: r[0], date: r[1], type: r[2], amount: r[3], category: r[4], note: r[5] }));
}

function addFinanceToSheet(data, internal = false) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureFinanceSheetExists();
    const newId = "F" + new Date().getTime();
    const dateObj = data.date ? new Date(data.date) : new Date();
    const dateStr = Utilities.formatDate(dateObj, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
    sheet.appendRow([newId, dateStr, data.type, data.amount, data.category, data.note || ""]);
    if (internal) return { status: "success", id: newId };
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) {
    if (internal) return { status: "error" };
    return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

function deleteFinanceFromSheet(id) {
  const sheet = ensureFinanceSheetExists();
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) { 
    if (data[i][0] == id) { 
        sheet.deleteRow(i + 1); 
        return ContentService.createTextOutput(JSON.stringify({status:"success"})).setMimeType(ContentService.MimeType.JSON);
    } 
  }
  return ContentService.createTextOutput(JSON.stringify({status:"error", message:"Not found"})).setMimeType(ContentService.MimeType.JSON);
}

// ================= TIMETABLE =================

function ensureTimetableSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Timetable");
  if (!sheet) {
    sheet = ss.insertSheet("Timetable");
    sheet.appendRow(["ID", "Day", "Subject", "Section", "Room", "OnlineLink", "StartTime", "EndTime", "Color"]);
    sheet.getRange(1, 1, 1, 9).setFontWeight("bold").setBackground("#d4af37").setFontColor("#0a0c10");
  }
  return sheet;
}

function formatTimeValue(val) {
  if (!val) return "";
  if (val instanceof Date) {
    if (val.getUTCFullYear() < 1900) return Utilities.formatDate(val, "GMT", "HH:mm");
    return Utilities.formatDate(val, Session.getScriptTimeZone(), "HH:mm");
  }
  const str = String(val).trim();
  const match = str.match(/(\d{1,2})[:.](\d{2})/);
  if (match) return `${match[1].padStart(2, '0')}:${match[2]}`;
  if (str.includes('T')) {
    const timePart = str.split('T')[1];
    const parts = timePart.split(':');
    if (parts.length >= 2) return `${parts[0].padStart(2, '0')}:${parts[1]}`;
  }
  return str;
}

function getTimetableFromSheet() {
  const sheet = ensureTimetableSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({
    id: r[0], day: r[1], subject: r[2], section: r[3], room: r[4], 
    onlineLink: r[5], startTime: formatTimeValue(r[6]), endTime: formatTimeValue(r[7]), color: r[8]
  }));
}

function addTimetableToSheet(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureTimetableSheetExists();
    const newId = "T" + new Date().getTime();
    const stString = "'" + formatTimeValue(data.startTime);
    const etString = "'" + formatTimeValue(data.endTime);
    sheet.appendRow([newId, data.day, data.subject, data.section || "", data.room || "", data.onlineLink || "", stString, etString, data.color || "#D4AF37"]);
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON); }
  finally { lock.releaseLock(); }
}

function deleteTimetableFromSheet(id) {
  const sheet = ensureTimetableSheetExists();
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) { 
    if (data[i][0] == id) { 
        sheet.deleteRow(i + 1); 
        return ContentService.createTextOutput(JSON.stringify({status:"success"})).setMimeType(ContentService.MimeType.JSON);
    } 
  }
  return ContentService.createTextOutput(JSON.stringify({status:"error", message:"Not found"})).setMimeType(ContentService.MimeType.JSON);
}

// ================= MOOD TRACKER =================

function ensureMoodSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Mood");
  if (!sheet) {
    sheet = ss.insertSheet("Mood");
    sheet.appendRow(["ID", "Date", "Mood", "Energy", "Note"]); 
    sheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#d4af37").setFontColor("#0a0c10");
  }
  return sheet;
}

function getMoodsFromSheet() {
  const sheet = ensureMoodSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], date: r[1], mood: r[2], energy: r[3], note: r[4] }));
}

function addMoodToSheet(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureMoodSheetExists();
    const newId = "M" + new Date().getTime();
    const dateObj = data.date ? new Date(data.date) : new Date();
    const dateStr = Utilities.formatDate(dateObj, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
    sheet.appendRow([newId, dateStr, data.mood, data.energy, data.note || ""]);
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON); }
  finally { lock.releaseLock(); }
}

// ================= HABITS =================

function ensureHabitsSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Habits");
  if (!sheet) {
    sheet = ss.insertSheet("Habits");
    sheet.appendRow(["ID", "Name", "Icon", "TargetFrequency", "AuraColor"]);
    sheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#d4af37").setFontColor("#0a0c10");
  }
  return sheet;
}

function getHabitsFromSheet() {
  const sheet = ensureHabitsSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], name: r[1], icon: r[2], target: r[3], color: r[4] }));
}

function ensureHabitLogsSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("HabitLogs");
  if (!sheet) {
    sheet = ss.insertSheet("HabitLogs");
    sheet.appendRow(["ID", "Date", "HabitID", "Value", "Note"]);
    sheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#d4af37").setFontColor("#0a0c10");
  }
  return sheet;
}

function getHabitLogsFromSheet() {
  const sheet = ensureHabitLogsSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], date: r[1], habitId: r[2], value: r[3], note: r[4] }));
}

function addHabitToSheet(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureHabitsSheetExists();
    const newId = "H" + new Date().getTime();
    sheet.appendRow([newId, data.name, data.icon || "Star", data.target || 1, data.color || "#D4AF37"]);
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON); }
  finally { lock.releaseLock(); }
}

function logHabitToSheet(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureHabitLogsSheetExists();
    const newId = "HL" + new Date().getTime();
    const dateStr = data.date ? data.date : Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    sheet.appendRow([newId, dateStr, data.habitId, data.value || 1, data.note || ""]);
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON); }
  finally { lock.releaseLock(); }
}

// ================= JOURNAL & RESOURCES =================

function ensureJournalSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Journal");
  if (!sheet) {
    sheet = ss.insertSheet("Journal");
    sheet.appendRow(["ID", "Date", "Content", "AuraColor", "Sentiment", "KeyLearnings"]);
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#d437b4").setFontColor("#0a0c10");
  }
  return sheet;
}

function getJournalFromSheet() {
  const sheet = ensureJournalSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], date: r[1], content: r[2], auraColor: r[3], sentiment: r[4], learnings: r[5] }));
}

function ensureResourcesSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Resources");
  if (!sheet) {
    sheet = ss.insertSheet("Resources");
    sheet.appendRow(["ID", "Date", "Title", "URL", "Category", "ContentSummary"]);
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#37d47e").setFontColor("#0a0c10");
  }
  return sheet;
}

function getResourcesFromSheet() {
  const sheet = ensureResourcesSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], date: r[1], title: r[2], url: r[3], category: r[4], summary: r[5] }));
}

function ensureNutritionSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Nutrition");
  if (!sheet) {
    sheet = ss.insertSheet("Nutrition");
    sheet.appendRow(["ID", "Date", "MealName", "Calories", "Protein", "Carbs", "Fat", "ImageUrl"]);
    sheet.getRange(1, 1, 1, 8).setFontWeight("bold").setBackground("#37d47e").setFontColor("#0a0c10");
  } else {
    // ตรวจสอบว่ามีคอลัมน์ ImageUrl หรือยัง (คอลัมน์ที่ 8)
    if (sheet.getLastColumn() < 8) {
       sheet.getRange(1, 8).setValue("ImageUrl").setFontWeight("bold").setBackground("#37d47e").setFontColor("#0a0c10");
    }
    // ตรวจสอบว่ามีคอลัมน์ Distance หรือยัง (คอลัมน์ที่ 9)
    if (sheet.getLastColumn() < 9) {
       sheet.getRange(1, 9).setValue("Distance").setFontWeight("bold").setBackground("#37d47e").setFontColor("#0a0c10");
    }
  }
  return sheet;
}

function getNutritionFromSheet() {
  const sheet = ensureNutritionSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], date: r[1], mealName: r[2], calories: r[3], protein: r[4], carbs: r[5], fat: r[6], imageUrl: r[7], distance: r[8] }));
}

function addNutritionToSheet(data, internal = false) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureNutritionSheetExists();
    const now = new Date();
    const dateStr = data.date || Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
    
    // --- Duplication Guard ---
    // ตรวจสอบว่ามีข้อมูลเดียวกันถูกบันทึกไปแล้วใน 60 วินาทีล่าสุดหรือไม่
    const lastRows = sheet.getLastRow() > 1 ? sheet.getRange(Math.max(2, sheet.getLastRow() - 5), 1, Math.min(5, sheet.getLastRow() - 1), 7).getValues() : [];
    const isDuplicate = lastRows.some(row => {
        const rowDate = new Date(row[1]);
        const timeDiff = Math.abs(now.getTime() - rowDate.getTime()) / 1000;
        return row[2] === data.mealName && 
               parseFloat(row[3]) === parseFloat(data.calories) && 
               timeDiff < 60; // ภายใน 60 วินาที
    });

    if (isDuplicate) {
        console.log("Duplicate nutrition entry detected, skipping: " + data.mealName);
        if (internal) return { status: "success", message: "Duplicate skipped", id: "skipped" };
        return ContentService.createTextOutput(JSON.stringify({status:"success", message: "Duplicate skipped"})).setMimeType(ContentService.MimeType.JSON);
    }

    const newId = "N" + now.getTime();
    sheet.appendRow([
      newId, 
      dateStr, 
      data.mealName, 
      data.calories, 
      data.protein, 
      data.carbs, 
      data.fat,
      data.imageUrl || "",
      data.distance !== undefined ? data.distance : ""
    ]);
    
    if (internal) return { status: "success", id: newId };
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) {
    if (internal) return { status: "error" };
    return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

function deleteNutritionFromSheet(id) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureNutritionSheetExists();
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] == id) {
        sheet.deleteRow(i + 1);
        return ContentService.createTextOutput(JSON.stringify({ status: "success" })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Nutrition entry not found" })).setMimeType(ContentService.MimeType.JSON);
  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: e.toString() })).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

/**
 * บันทึกรูปภาพลง Google Drive ในโฟลเดอร์ที่กำหนด
 */
function saveImageToDrive(base64Data, fileName) {
  try {
    const folder = DriveApp.getFolderById(MEAL_IMAGES_FOLDER_ID);
    const decodedData = Utilities.base64Decode(base64Data);
    const blob = Utilities.newBlob(decodedData, "image/jpeg", fileName);
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return file.getUrl();
  } catch (e) {
    console.error("saveImageToDrive Error: " + e.toString());
    throw e;
  }
}
function addResourceToSheet(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureResourcesSheetExists();
    const newId = "R" + new Date().getTime();
    const dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
    sheet.appendRow([newId, dateStr, data.title, data.url || "", data.category || "General", data.summary || ""]);
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON); }
  finally { lock.releaseLock(); }
}

// ================= FOCUS SESSIONS =================

function ensureFocusSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("FocusSessions");
  if (!sheet) {
    sheet = ss.insertSheet("FocusSessions");
    sheet.appendRow(["ID", "Date", "DurationMins", "TaskName", "Status"]);
    sheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#d45537").setFontColor("#0a0c10");
  }
  return sheet;
}

function addFocusSessionToSheet(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureFocusSheetExists();
    const newId = "FS" + new Date().getTime();
    const dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
    sheet.appendRow([newId, dateStr, data.duration, data.task || "Focused Work", data.status || "Completed"]);
    return ContentService.createTextOutput(JSON.stringify({status:"success", id:newId})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON); }
  finally { lock.releaseLock(); }
}

function getFocusSessionsFromSheet() {
  const sheet = ensureFocusSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], date: r[1], duration: r[2], task: r[3], status: r[4] }));
}


// ================= SETTINGS =================

function ensureSettingsSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Settings");
  if (!sheet) {
    sheet = ss.insertSheet("Settings");
    sheet.appendRow(["Key", "Value", "Description"]);
    sheet.getRange(1, 1, 1, 3).setFontWeight("bold").setBackground("#666666").setFontColor("#ffffff");
    sheet.appendRow(["waterGoal", "2000", "Daily water intake goal in ml"]);
    sheet.appendRow(["theme", "auto", "App theme color mode"]);
    sheet.appendRow(["gender", "male", "User gender (male/female)"]);
    sheet.appendRow(["age", "25", "User age"]);
    sheet.appendRow(["weight", "70", "User weight in kg"]);
    sheet.appendRow(["height", "170", "User height in cm"]);
    sheet.appendRow(["activityLevel", "1.2", "TDEE Multiplier (1.2-1.9)"]);
  }
  return sheet;
}

function getSettingsFromSheet() {
  const sheet = ensureSettingsSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return {};
  v.shift();
  const settings = {};
  v.forEach(r => { settings[r[0]] = r[1]; });
  return settings;
}

function updateSettingInSheet(key, value) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureSettingsSheetExists();
    const data = sheet.getDataRange().getValues();
    let found = false;
    for (let i = 1; i < data.length; i++) {
        if (data[i][0] == key) {
            sheet.getRange(i + 1, 2).setValue(value);
            found = true;
            break;
        }
    }
    if (!found) sheet.appendRow([key, value, "Custom Setting"]);
    return ContentService.createTextOutput(JSON.stringify({status:"success"})).setMimeType(ContentService.MimeType.JSON);
  } catch(e) { return ContentService.createTextOutput(JSON.stringify({status:"error"})).setMimeType(ContentService.MimeType.JSON); }
  finally { lock.releaseLock(); }
}

// ================= DEBTS =================

function ensureDebtsSheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Debts");
  if (!sheet) {
    sheet = ss.insertSheet("Debts");
    sheet.appendRow(["ID", "Date", "Name", "TotalAmount", "RemainingAmount", "Status", "PaymentsJSON"]);
    sheet.getRange(1, 1, 1, 7).setFontWeight("bold").setBackground("#d4af37").setFontColor("#0a0c10");
  }
  return sheet;
}

function getDebtsFromSheet() {
  const sheet = ensureDebtsSheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({
    id: r[0],
    date: r[1],
    name: r[2],
    totalAmount: r[3],
    remainingAmount: r[4],
    status: r[5],
    payments: r[6] ? JSON.parse(r[6]) : []
  }));
}

function addDebtToSheet(data, internal = false) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureDebtsSheetExists();
    const newId = "D" + new Date().getTime();
    const dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    sheet.appendRow([newId, dateStr, data.name, data.amount, data.amount, "active", "[]"]);
    if (internal) return { status: "success", id: newId };
    return ContentService.createTextOutput(JSON.stringify({ status: "success", id: newId })).setMimeType(ContentService.MimeType.JSON);
  } catch (e) {
    if (internal) return { status: "error" };
    return ContentService.createTextOutput(JSON.stringify({ status: "error" })).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

function updateDebtInSheet(id, paymentAmount) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureDebtsSheetExists();
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] == id) {
        const totalAmount = data[i][3];
        const oldRemaining = data[i][4];
        const newRemaining = Math.max(0, oldRemaining - paymentAmount);
        const status = newRemaining <= 0 ? "cleared" : "active";
        
        let payments = [];
        try { payments = JSON.parse(data[i][6] || "[]"); } catch(e) {}
        payments.push({ date: new Date().toISOString(), amount: paymentAmount });
        
        sheet.getRange(i + 1, 5).setValue(newRemaining);
        sheet.getRange(i + 1, 6).setValue(status);
        sheet.getRange(i + 1, 7).setValue(JSON.stringify(payments));
        
        return ContentService.createTextOutput(JSON.stringify({ status: "success" })).setMimeType(ContentService.MimeType.JSON);
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Debt not found" })).setMimeType(ContentService.MimeType.JSON);
  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: e.toString() })).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

function deleteDebtFromSheet(id) {
  const sheet = ensureDebtsSheetExists();
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == id) {
      sheet.deleteRow(i + 1);
      return ContentService.createTextOutput(JSON.stringify({ status: "success" })).setMimeType(ContentService.MimeType.JSON);
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ status: "error" })).setMimeType(ContentService.MimeType.JSON);
}

// ================= ELECTRICITY =================

function ensureElectricitySheetExists() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName("Electricity");
  if (!sheet) {
    sheet = ss.insertSheet("Electricity");
    sheet.appendRow(["ID", "Date", "Month", "Units", "Amount", "Note"]);
    sheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#fbbf24").setFontColor("#0a0c10");
  }
  return sheet;
}

function getElectricityFromSheet() {
  const sheet = ensureElectricitySheetExists();
  const v = sheet.getDataRange().getValues();
  if (v.length <= 1) return [];
  v.shift();
  return v.map(r => ({ id: r[0], date: r[1], month: r[2], units: r[3], amount: r[4], note: r[5] }));
}

function addElectricityToSheet(data, internal = false) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheet = ensureElectricitySheetExists();
    const newId = "E" + new Date().getTime();
    const dateStr = data.date || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    sheet.appendRow([newId, dateStr, data.month, data.units, data.amount, data.note || ""]);
    
    // Automatically add to Finance sheet as well
    addFinanceToSheet({
      type: "expense",
      amount: data.amount,
      category: "บิล/ค่าเช่า",
      note: `ค่าไฟเดือน ${data.month}`,
      date: dateStr
    }, true);

    if (internal) return { status: "success", id: newId };
    return ContentService.createTextOutput(JSON.stringify({ status: "success", id: newId })).setMimeType(ContentService.MimeType.JSON);
  } catch (e) {
    if (internal) return { status: "error" };
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: e.toString() })).setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}
