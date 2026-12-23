# 🎬 IMDb Ratings Explorer

<a href="https://github.com/caviroski/imdb-ratings/actions/workflows/unit-tests.yml" target="_blank" rel="noopener noreferrer"><img src="https://github.com/caviroski/imdb-ratings/actions/workflows/unit-tests.yml/badge.svg" alt="Unit Tests"></a>
[![Frontend test coverage](coverage.svg)](https://github.com/caviroski/imdb-ratings/actions/workflows/unit-tests.yml)
[![Cypress code coverage](cypress-coverage.svg)](https://github.com/caviroski/imdb-ratings/actions/workflows/e2e.yml)
<a href="https://github.com/caviroski/imdb-ratings/actions/workflows/e2e.yml" target="_blank" rel="noopener noreferrer"><img src="https://github.com/caviroski/imdb-ratings/actions/workflows/e2e.yml/badge.svg" alt="E2E Tests"></a>
<a href="https://github.com/openjdk/jdk" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/Java-25-007396?logo=openjdk&logoColor=white" alt="Made with Java"></a>
<a href="https://github.com/facebook/react" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react&logoColor=black" alt="Made with React"></a>
<a href="https://github.com/vitejs/vite" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/Vite-8.0.3-646CFF?logo=vite&logoColor=white" alt="Made with Vite"></a>
<a href="https://github.com/spring-projects/spring-boot" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/Spring%20Boot-3.5.16-6DB33F?logo=springboot&logoColor=white" alt="Made with Spring Boot"></a>
<a href="https://github.com/mysql/mysql-server" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/MySQL-8.0.46-4479A1?logo=mysql&logoColor=white" alt="Database MySQL"></a>
![Web app](https://img.shields.io/badge/Platform-Web-blue)

A full-stack web application for exploring, comparing, and visualizing your exported IMDb ratings.

> Originally described as: *“At the moment you can compare ratings from different dates and see how many movies you have watched for every year.”*

## ✨ Features

- 📁 **Upload IMDb CSV exports** and keep multiple rating files available.
- 🗂️ **Choose a file** to use as the source for an analysis.
- 🔄 **Compare ratings** from two different dates.
- 📅 **Explore movies watched by year**.
- 📊 View ratings and IMDb activity through charts and tables.

## 🖼️ Screenshots

### 1. Upload a ratings file

Upload one or more exported IMDb ratings CSV files and select the data you want to use.

<img width="1057" height="469" alt="Upload file screen" src="https://github.com/user-attachments/assets/5e953c09-ce05-4163-bdcf-87a88b723315" />

### 2. Choose dates to compare

Select ratings from different dates to see how your collection and ratings have changed.

<img width="1189" height="723" alt="Choose dates to compare screen" src="https://github.com/user-attachments/assets/05a91fb0-dbca-4bfd-bc5d-e9871b68e511" />

### 3. Explore your year watch

See how many movies you have watched for every year.

<img width="1898" height="524" alt="Year watch screen" src="https://github.com/user-attachments/assets/46ef34cd-597a-4939-8dca-78c8ad589d34" />

## 🛠️ Tech Stack

### Frontend

- ⚛️ React
- ⚡ Vite
- 🎨 Material UI
- 📈 MUI X Charts
- 📋 MUI X Data Grid
- 🧪 Vitest and Cypress

### Backend

- ☕ Java 25
- 🌱 Spring Boot
- 🗄️ Spring Data JPA
- 🐬 MySQL
- 📄 OpenCSV

## 🚀 Getting Started

### Prerequisites

- Java 25
- Maven
- Node.js and npm
- MySQL

### 1. Configure MySQL

Create a database named `imdb`, or update `backend/src/main/resources/application.properties` if you use different database settings:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/imdb
spring.datasource.username=root
spring.datasource.password=
```

### 2. Start the backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The backend runs on `http://localhost:8080`.

### 3. Start the frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

## 🧪 Running Tests

### Frontend

```powershell
cd frontend
npm test
npm run cy:run
```

To collect frontend code coverage from Cypress E2E tests, start the instrumented Vite server and run Cypress in a second terminal:

```powershell
# Terminal 1
cd frontend
npm run dev:coverage
# Terminal 2
cd frontend
npm run cy:coverage
```

The Cypress coverage report is written to `frontend/coverage/cypress/`.

### Backend

```powershell
cd backend
.\mvnw.cmd test
```

## 🗺️ Project Structure

```text
imdb-ratings/
├── backend/    # Spring Boot API and data import logic
├── frontend/   # React application and visualizations
└── README.md
```

## 🔮 Future Improvements

- Add more rating comparison views
- Add more filtering and visualization options
- Improve the data import experience
- Expand analytics for personal watch history
