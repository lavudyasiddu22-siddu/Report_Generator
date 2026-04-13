import fs from 'fs';
import path from 'path';

const settingsPath = path.join(process.cwd(), 'data/settings.json');

export function getSettings() {
  try {
    if (!fs.existsSync(settingsPath)) {
      return {
        schoolName: "Automated Academy",
        academicTerm: "Semester 1",
        attendanceThreshold: 75,
        excellenceThreshold: 85
      };
    }
    const data = fs.readFileSync(settingsPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading settings:', error);
    return {};
  }
}

export function saveSettings(settings) {
  try {
    const data = JSON.stringify(settings, null, 2);
    fs.writeFileSync(settingsPath, data, 'utf8');
    return { success: true };
  } catch (error) {
    console.error('Error saving settings:', error);
    return { success: false, error: error.message };
  }
}
