import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

// Initialize database if it doesn't exist
export function initDB() {
  if (!fs.existsSync(DB_PATH)) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify({ students: [] }, null, 2));
  }
}

export function readDB() {
  initDB();
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

export function writeDB(data) {
  initDB();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export function getStudents() {
  return readDB().students;
}

export function addOrUpdateStudents(newStudents) {
  const db = readDB();
  
  newStudents.forEach(newStudent => {
    const existingIndex = db.students.findIndex(s => s.id === newStudent.id);
    if (existingIndex >= 0) {
      db.students[existingIndex] = { ...db.students[existingIndex], ...newStudent };
    } else {
      db.students.push({
        ...newStudent,
        id: newStudent.id || Date.now().toString() + Math.random().toString(36).substr(2, 5)
      });
    }
  });

  writeDB(db);
  return db.students;
}

export function deleteStudent(id) {
  const db = readDB();
  db.students = db.students.filter(s => s.id !== id);
  writeDB(db);
  return db.students;
}

export function deleteAllStudents() {
  const db = readDB();
  db.students = [];
  writeDB(db);
  return db.students;
}
