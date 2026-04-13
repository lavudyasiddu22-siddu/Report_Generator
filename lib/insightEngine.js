// Rule-based engine to process student data dynamically across any subjects
export function generateInsights(students, subjects = [], settings = {}) {
  if (!students || students.length === 0) return [];
  
  const insights = [];
  
  // Dynamic thresholds from settings (with defaults)
  const attLimit = settings.attendanceThreshold || 75;
  const excelLimit = settings.excellenceThreshold || 85;

  const parseValue = (val) => {
    if (typeof val === 'string') {
      return Number(val.replace('%', '').trim());
    }
    return Number(val);
  };

  // 1. Attendance Analysis
  const validAtt = students.filter(s => s.attendance !== undefined && s.attendance !== null && s.attendance !== '');
  if (validAtt.length > 0) {
    const lowAttendance = validAtt.filter(s => parseValue(s.attendance) < attLimit);
    if (lowAttendance.length > 0) {
      insights.push({
        type: 'danger',
        title: 'Critical Attention',
        message: `${lowAttendance.length} student(s) have attendance dropping below the ${attLimit}% threshold. Intervention is recommended for: ${lowAttendance.map(s => s.name).join(', ')}.`
      });
    }

    const perfectAttendance = validAtt.filter(s => parseValue(s.attendance) === 100);
    if (perfectAttendance.length > 0) {
      insights.push({
        type: 'success',
        title: 'Outstanding Discipline',
        message: `${perfectAttendance.length} student(s) have maintained perfect 100% attendance this cycle.`
      });
    }
  }

  // 2. Dynamic Performance Analytics
  if (subjects.length > 0) {
    const subjectAverages = subjects.map(sub => {
      const validScores = students.filter(s => s[sub] !== undefined && s[sub] !== '').map(s => parseValue(s[sub]));
      if (validScores.length === 0) return { sub, avg: 0 };
      const avg = validScores.reduce((a, b) => a + b, 0) / validScores.length;
      return { sub, avg };
    });

    // Find highest scoring subject
    const highest = [...subjectAverages].sort((a, b) => b.avg - a.avg)[0];
    if (highest && highest.avg >= excelLimit) {
      insights.push({
        type: 'success',
        title: 'Area of Excellence',
        message: `The class is currently excelling at ${highest.sub.toUpperCase()} with a strong average of ${Math.round(highest.avg)}%.`
      });
    }

    // Find lowest scoring subject
    const lowest = [...subjectAverages].sort((a, b) => a.avg - b.avg)[0];
    if (lowest && lowest.avg < 70) {
      insights.push({
        type: 'warning',
        title: 'Area for Improvement',
        message: `The average in ${lowest.sub.toUpperCase()} is currently the lowest at ${Math.round(lowest.avg)}%. Consider dedicating review resources here.`
      });
    }

    // Failing individual students across any subject
    const failingCount = students.filter(s => {
      return subjects.some(sub => parseValue(s[sub]) < 50);
    }).length;

    if (failingCount > 0) {
      insights.push({
        type: 'danger',
        title: 'Academic Warning',
        message: `${failingCount} student(s) are scoring below 50% in one or more academic subjects.`
      });
    }
  }

  // Generic backup insight if none of the rules trip
  if (insights.length < 2) {
    insights.push({
      type: 'neutral',
      title: 'Steady Performance',
      message: 'The class metrics fall within expected stable parameters. Continue standard curriculum tracking.'
    });
  }

  return insights;
}
