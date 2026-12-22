# AI-Powered Lead Management System

## 1. Project Overview

The **AI-Powered Lead Management System** is a web application designed to help businesses manage potential customers (leads), track their status, and gain useful insights through Artificial Intelligence.

The application provides a dashboard for managing leads, storing customer information, sending email notifications, and analyzing lead quality using Google's Gemini AI model.

The goal of this project is to demonstrate full-stack development, REST API design, database integration, third-party API integration, and practical AI implementation.

## 2. Features

### Lead Management
- Create new leads.
- View lead details.
- Update existing lead information.
- Delete leads.
- Track lead status:
  - New
  - Contacted
  - Qualified
  - Closed
- Store lead information, including name, email, phone, company, and message.

### Dashboard
- Display total leads.
- Display new leads.
- Display qualified leads.
- Display closed leads.
- Show recently created leads.
- View detailed information about individual leads.

### AI-Powered Lead Analysis
- Analyze leads using Google Gemini AI.
- Classify leads into three categories:
  - Hot
  - Warm
  - Cold
- Generate AI-powered lead summaries.
- Recommend the next best action for each lead.
- Save AI analysis results in the database.
- Retrieve previously saved analysis when reopening a lead.
- Allow users to generate a new analysis.

### Email Notifications
- Automatically send an email notification when a new lead is created.
- Use Resend API for email delivery.
- Record email integration success or failure in the database.

### Validation and Error Handling
- Validate incoming API data using Zod.
- Validate lead IDs.
- Handle missing leads and invalid requests.
- Return appropriate HTTP status codes.
- Use parameterized SQL queries to help prevent SQL injection.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js (App Router) | Full-stack React framework |
| React | Frontend user interface |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling and responsive design |
| MySQL | Relational database |
| mysql2 | MySQL database connection |
| Zod | API request validation |
| Google Gemini AI | AI-powered lead analysis |
| @google/genai | Gemini SDK |
| Resend | Email notifications |
| Postman | API testing |

### Development Tools

- Visual Studio Code – Code editor.
- MySQL Terminal – Database and SQL management.
- MySQL Workbench – Database visualization and management.
- Postman – API testing.
- ChatGPT – Development assistance, debugging, explanations, and documentation.

## 4. Architecture

The application follows a full-stack architecture.

```text
                User
                 |
                 v
       Next.js Frontend
        (React + Tailwind)
                 |
                 v
         Next.js API Routes
                 |
        +--------+--------+
        |        |        |
        v        v        v
      MySQL    Gemini    Resend
    Database     AI       API
        |        |        |
        v        v        v
   Lead Data  Analysis  Email
   AI Results  Results  Notification
   API Logs
```

### Main Project Structure

```text
project/
├── database/
│   └── schema.sql
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health/
│   │   │   ├── leads/
│   │   │   └── ai/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── dashboard/
│   │   └── ui/
│   │
│   └── lib/
│       ├── db.ts
│       ├── env.ts
│       ├── gemini.ts
│       ├── resend.ts
│       └── validations/
│           └── lead.ts
│
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 5. Database Design

The application uses MySQL with three main tables.

### 1. leads

Stores customer and lead information.

| Column | Description |
|---|---|
| id | Primary key, auto-increment |
| name | Lead name |
| email | Lead email address |
| phone | Contact number |
| company | Company name |
| message | Lead inquiry or message |
| status | New, Contacted, Qualified, Closed |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

### 2. lead_analyses

Stores AI-generated analysis results.

| Column | Description |
|---|---|
| id | Primary key, auto-increment |
| lead_id | Foreign key referencing leads |
| classification | Hot, Warm, Cold |
| summary | AI-generated lead summary |
| recommended_action | Suggested next action |
| created_at | Analysis timestamp |

A lead can have multiple AI analysis records. The application retrieves the latest analysis when displaying lead details.

### 3. integration_logs

Stores third-party integration activity.

| Column | Description |
|---|---|
| id | Primary key, auto-increment |
| service | Integration service name |
| action | Operation performed |
| status | Success or Failed |
| response_message | Integration response |
| lead_id | Related lead ID, nullable |
| created_at | Log timestamp |

### Relationships

- One lead can have multiple AI analysis records.
- Deleting a lead automatically deletes its associated AI analyses.
- Integration logs are preserved when a lead is deleted; the associated lead ID becomes NULL.

## 6. Third-Party Integration

### Resend API

Resend is integrated to provide email notifications.

**Implementation:**
- When a new lead is created, the application attempts to send an email notification.
- The notification includes lead details.
- Integration results are recorded in the `integration_logs` table.
- If email delivery fails, the lead remains saved in the database.

### Authentication

- API keys are stored in environment variables.
- API keys are not hardcoded into application source files.
- The application uses server-side environment variables for external API access.

**Note:** User authentication and role-based access control have not yet been implemented.

### Error Handling

- External API errors are caught and handled.
- Failed email notification attempts are logged.
- API endpoints return appropriate error responses.
- Sensitive API credentials are kept outside the frontend.

## 7. AI Integration

### Gemini Model

Google Gemini AI is integrated using the official `@google/genai` SDK.

The AI analyzes lead information, including:
- Name
- Email
- Company
- Message

### Prompt Engineering

A structured prompt instructs Gemini to evaluate the lead's potential and generate useful sales insights.

The model is asked to:
1. Evaluate the lead's potential.
2. Assign a classification.
3. Generate a concise summary.
4. Recommend an appropriate next action.

### Structured Output

Gemini is configured to return JSON using:
- `responseMimeType: "application/json"`
- `responseSchema`

The generated response is parsed and validated before being saved to MySQL.

### Lead Classification

| Classification | Meaning |
|---|---|
| Hot | Strong potential or high purchase intent |
| Warm | Moderate interest or potential |
| Cold | Low interest or limited buying intent |

These classifications are AI-generated assessments based on the information provided. They are recommendations, not guaranteed predictions.

## 8. Installation

### Prerequisites

Make sure the following are installed:

- Node.js and npm
- MySQL Server
- MySQL Workbench (optional, for database management)
- Visual Studio Code

### Clone the Repository

```bash
git clone <your-repository-url>
cd <project-folder>
```

### Install Dependencies

```bash
npm install
```

## 9. Environment Variables

Create a `.env` file in the project root.

Add the following variables:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=lead_management

# Google Gemini
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model

# Resend
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=your_verified_sender_email
NOTIFICATION_EMAIL=your_notification_email
```

Replace the placeholder values with your actual credentials.

**Important:**
- Never commit `.env` to Git.
- Use `.env.example` to document required environment variables without exposing credentials.
- Keep API keys on the server side.

## 10. Database Setup

### Step 1: Create the Database

Open MySQL Terminal or MySQL Workbench.

Execute:

```sql
CREATE DATABASE lead_management;
```

### Step 2: Create the Tables

Select the `lead_management` database and execute the SQL statements in:

```text
database/schema.sql
```

Alternatively, run the SQL file from the MySQL command line:

```bash
mysql -u your_mysql_username -p lead_management < database/schema.sql
```

### Step 3: Verify the Tables

Execute:

```sql
USE lead_management;

SHOW TABLES;
```

You should see:

- leads
- lead_analyses
- integration_logs

## 11. Running the Application

### Start the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

### Health Check

To verify the backend and database connection, visit:

```text
http://localhost:3000/api/health
```

A successful response indicates that the application can connect to MySQL.

## 12. API Documentation

The following API endpoints have been implemented.

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check application and database connectivity |

### Lead Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/leads` | Retrieve all leads |
| POST | `/api/leads` | Create a new lead |
| GET | `/api/leads/[id]` | Retrieve a specific lead |
| PATCH | `/api/leads/[id]` | Update a lead |
| DELETE | `/api/leads/[id]` | Delete a lead |

### AI Analysis

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/analyze` | Analyze a lead using Gemini AI |
| GET | `/api/leads/[id]/analysis` | Retrieve the latest saved AI analysis for a lead |

### Example: Create a Lead

**Request:**

```http
POST /api/leads
Content-Type: application/json
```

**Body:**

```json
{
  "name": "John Smith",
  "email": "john@example.com",
  "phone": "1234567890",
  "company": "Example Company",
  "message": "I am interested in your services."
}
```

### Example: Analyze a Lead

**Request:**

```http
POST /api/ai/analyze
Content-Type: application/json
```

**Body:**

```json
{
  "leadId": 1
}
```

The API generates a classification, summary, and recommended next action, then stores the result in the database.

## 13. Testing

Postman was used to test the backend API endpoints.

The following operations have been tested:

- Database health check.
- Creating leads.
- Retrieving all leads.
- Retrieving individual leads.
- Updating lead information.
- Deleting leads.
- Invalid request validation.
- Invalid email validation.
- Invalid lead ID handling.
- Invalid lead status handling.
- Gemini AI lead analysis.
- Saving and retrieving AI analysis results.
- Resend email notifications.
- Recording email integration results.

Frontend functionality has also been tested manually, including creating, viewing, editing, deleting, and analyzing leads.

## 14. Known Limitations

The current implementation has some limitations:

- User authentication and authorization are not implemented.
- The dashboard currently displays only the first eight leads in the recent leads section.
- There is no dedicated page for viewing all leads.
- Search, filtering, sorting, and pagination are not implemented.
- AI classifications depend on the quality and completeness of the provided lead information.
- Gemini analysis requires a valid API key and available API quota.
- Email notifications require valid Resend credentials and an authorized sender address.
- The application is currently designed for local development and has not yet been configured for production deployment.
- Advanced analytics and reporting are not implemented.

## 15. AI Development Tools Used

The following tools were used during development:

| Tool | Purpose |
|---|---|
| ChatGPT | Development guidance, understanding concepts, debugging assistance, code explanations, and README documentation |
| Visual Studio Code | Writing and managing application code |
| MySQL Terminal | Executing SQL commands and managing the database |
| MySQL Workbench | Database creation, table management, and database inspection |
| Postman | Testing REST API endpoints and validating responses |

ChatGPT was used as a development assistant to understand backend concepts, troubleshoot errors, and implement features step by step.

The application logic, database structure, API integrations, and frontend functionality were developed and tested as part of the project.

---

**Project:** AI-Powered Lead Management System  
**Status:** Core lead management, database integration, email notifications, and AI-powered lead analysis implemented.