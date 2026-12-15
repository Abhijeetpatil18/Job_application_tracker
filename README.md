# Job Application Tracker

## Project Overview

Job Application Tracker is a full-stack web application built using the MERN stack. It helps users manage job applications, monitor recruitment progress and organize application details through a centralized dashboard.

This project was developed as part of the Frigga Labs technical assessment.

## Features

- Create, view, update and delete job applications.
- Track application status and recruitment progress.
- Search and filter job applications.
- View application statistics on a dashboard.
- Responsive and user-friendly interface.
- Input validation and error handling.

## Technologies Used

- **Frontend:** React.js, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Testing:** Playwright
- **AI Development Tool:** Code0 VS Code Extension
- **Version Control:** Git and GitHub

## Application Architecture

The application follows a client-server architecture. The React frontend communicates with the Express backend through REST APIs. The backend handles business logic and database operations using MongoDB.

```text
React Client <--> Express / Node.js Server <--> MongoDB
```

## Project Structure

```text
job-application-tracker/
├── client/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   ├── playwright.config.js
│   └── vite.config.js
├── server/
│   ├── src/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Setup and Installation

### Prerequisites

- Node.js and npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd job-application-tracker
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` as a reference and configure the required environment variables, including the MongoDB connection string.

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open a separate terminal from the project root.

```bash
cd client
npm install
```

Create a `.env.local` file using `.env.example` as a reference and configure the backend API URL.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal to access the application.

## Testing

Playwright is used for end-to-end testing of application functionality.

To execute the tests:

```bash
cd client
npx playwright install
npx playwright test
```

Ensure the required application services are running before executing the tests, according to the Playwright configuration.

## Screenshots

### Dashboard

<img width="1322" height="796" alt="image" src="https://github.com/user-attachments/assets/c7de807f-3890-4680-a95f-4676b8c09bdf" />


### Add Application

<img width="581" height="656" alt="image" src="https://github.com/user-attachments/assets/f16baea5-0bf2-41c8-957d-0eca6ae68412" />


### Applications Analysis
<img width="1286" height="790" alt="image" src="https://github.com/user-attachments/assets/1728d367-beca-41bc-8b8e-fba8ffcf9297" />



## AI Development Experience – Code0

The [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) provided by Frigga Labs was used to assist with development. The frontend UI was designed and developed independently.

### Development Activities Using Code0

1. **Project Structure:** Used Code0 to organize the client and server directories. Independently reviewed the structure to ensure modularity and maintainability.

2. **Backend and Database Integration:** Used Code0 to assist with REST API development and MongoDB integration. Verified CRUD operations and data persistence.

3. **Frontend-Backend Integration:** Used Code0 to connect the React frontend with backend APIs. Independently developed the UI and verified API communication and data flow.

4. **Debugging and Testing:** Used Code0 to assist with debugging and Playwright testing. Reviewed the suggested fixes and verified application functionality through testing.


## Conclusion

The Job Application Tracker demonstrates full-stack development using the MERN stack, including REST API development, database integration, frontend-backend communication and application testing.

Code0 assisted in streamlining the development process while maintaining independent code review, implementation and verification.
