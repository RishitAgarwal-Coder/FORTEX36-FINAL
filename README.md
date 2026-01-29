# VAKIL SETU - Legal Services Management Platform

**Team Name:** PSEUDO CODERS

## 📋 Overview

FORTEX36 is a comprehensive legal services management platform built with React and TypeScript. It leverages AI-powered analysis through Google Gemini to streamline case management, client intake, and lawyer-client interactions.

## 🎯 Problem Statement

Legal firms struggle with:
- Inefficient case intake and documentation processes
- Difficulty managing multiple client cases simultaneously
- Lack of AI-powered legal analysis tools
- Communication gaps between lawyers and clients

## 💡 Solution

VAKIL SETU provides:
- Integrated case history and management dashboard
- AI-powered document analysis using Google Gemini
- Separate interfaces for lawyers and clients
- Streamlined intake forms for faster case processing
- Real-time chat interface for lawyer-client communication

## 🏗️ Architecture

### Tech Stack
- **Frontend:** React 18+ with TypeScript
- **UI Components:** Custom React components
- **AI Service:** Google Gemini API
- **Language:** TypeScript

### Project Structure
```
FORTEX36/
├── components/
│   ├── AnalysisResult.tsx        # AI analysis display
│   ├── casehistorycard.tsx       # Case history display
│   ├── chatinterface.tsx         # Lawyer-client messaging
│   ├── clientdashboard.tsx       # Client interface
│   ├── intakeforms.tsx           # Case intake forms
│   ├── lawyercard.tsx            # Lawyer profile card
│   ├── lawyerdashboard.tsx       # Lawyer management interface
│   ├── loginpage.tsx             # Authentication
│   └── navbar.tsx                # Navigation
├── services/
│   └── geminiservices.ts         # AI analysis service
├── app.tsx                        # Main app component
├── types.ts                       # TypeScript definitions
├── index.tsx                      # Entry point
├── index.html                     # HTML template
└── metadata.json                  # App metadata
```

## 🚀 Features

- **Client Portal:** Browse lawyers, submit intake forms, track cases
- **Lawyer Dashboard:** Manage cases, analyze documents with AI, communicate with clients
- **AI Analysis:** Automated document analysis powered by Google Gemini
- **Case Management:** Complete case history and tracking
- **Real-time Chat:** Direct communication between lawyers and clients
- **Authentication:** Secure login system

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/pseudocoders/FORTEX36.git
   cd FORTEX36
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```
   REACT_APP_GEMINI_API_KEY=your_gemini_api_key
   REACT_APP_API_URL=your_backend_url
   ```

4. **Start development server**
   ```bash
   npm start
   ```

## 🔑 Key Components

### Services
- **geminiservices.ts:** Handles all AI-powered analysis through Google Gemini API

### Pages/Dashboards
- **Client Dashboard:** Client-facing interface for case management
- **Lawyer Dashboard:** Lawyer-facing interface for case handling and analysis
- **Login Page:** Secure authentication

### UI Components
- **Chat Interface:** Real-time messaging between lawyers and clients
- **Intake Forms:** Standardized case intake process
- **Case History Cards:** Display case information and history
- **Analysis Results:** Present AI-powered legal analysis

## 🔧 Development

### Prerequisites
- Node.js (v14+)
- npm or yarn

### Available Scripts

```bash
npm start      # Start development server
npm build      # Build for production
npm test       # Run tests
npm eject      # Eject from create-react-app (irreversible)
```

## 📊 Data Flow

1. Client/Lawyer Login → Dashboard
2. Client submits intake form → AI Analysis
3. Lawyer reviews case → AI-powered recommendations
4. Lawyer-Client communication via chat interface
5. Case tracking and history maintenance

## 🤖 AI Integration

The platform uses Google Gemini API for:
- Legal document analysis
- Case research assistance
- Document classification
- Legal recommendation generation

## 👥 Stakeholders

- **Lawyers:** Case management and AI-assisted analysis
- **Clients:** Case tracking and communication
- **Platform Administrators:** System oversight and maintenance

## 🎓 Future Scope

- Integration with legal databases
- Multi-language support
- Advanced case analytics and reporting
- Mobile application
- Video conferencing for consultations
- Integration with payment gateways
- Document e-signature capabilities
- Machine learning models for case prediction

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

## 👨‍💻 Contributors

PSEUDO CODERS Team

## 📧 Contact & Support

For support or questions, please reach out to the development team.
Ujawal Panda : +91 7207958195
---

**Last Updated:** January 2026
