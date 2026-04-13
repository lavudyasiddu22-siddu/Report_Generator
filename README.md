# 📊 AutoReport (Dynamic Student Report Generator)

AutoReport is a production-grade, subject-agnostic analytics and reporting engine built for modern educators. Transform raw academic CSV data into stunning, high-fidelity PDF report cards instantly.

![Demo Banner](https://img.shields.io/badge/Status-Active-success)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![React](https://img.shields.io/badge/React-18-blue)

## ✨ Key Features

- **📂 Subject Agnostic Architecture**: Upload any raw CSV data. Whether you teach advanced Astrophysics or introductory Art, the engine dynamically detects your specific curriculum and adapts its algorithms.
- **📈 Real-Time Insights & Dashboards**: Instantly calculate cohort averages and flag critical student attendance drops. 
- **📄 High-Fidelity PDF Exports**: Generate beautiful, multi-page, print-ready whitepaper reports for both individual students and the entire class, complete with dynamic radar and bar charts.
- **🎨 White-Labeled System**: Easily customize the application’s accent colors, your school's name, and academic term details in the settings panel to match your institutional branding.
- **💾 Local First Engine**: Operates with a fully local JSON database engine mimicking real backend interactions, ensuring blazing-fast performance.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18.0.0 or higher)
- npm or yarn or pnpm

### Installation

1. Clone this repository
```bash
git clone https://github.com/lavudyasiddu22-siddu/Report_Generator.git
cd Report_Generator
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000` to see the application in action.

## 🛠️ Tech Stack
- **Framework:** Next.js (App Router)
- **Frontend:** React, HTML5, Vanilla CSS / CSS Modules
- **Charting:** Chart.js, React-Chartjs-2
- **PDF Generation:** HTML2Canvas, JSPDF
- **Icons:** Lucide-React

## 📦 How to Use

1. Go to the **Upload Data** panel.
2. Upload a formatted `.csv` containing student columns (e.g. `name`, `grade`, `attendance`) alongside any dynamically named subject columns (e.g., `math`, `science`).
3. Navigate to the **Insights Dashboard** to view your cohort's performance metrics.
4. Go to the **Reports Generator** and export professional individual student cards or the entire class summary as a clean, light-themed PDF.

## 👨‍💻 Author

**lavudyasiddarth** 
- GitHub: [@lavudyasiddu22-siddu](https://github.com/lavudyasiddu22-siddu)

---
*Built with ❤️ for modern education.*
