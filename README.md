# Regex Engine & Visualizer

An educational, ground-up implementation of a Regular Expression engine, complete with a step-by-step visualizer to demystify how pattern matching works under the hood.

**⚠️ Note:** This is not a wrapper around standard libraries like `java.util.regex`. The core engine and automata logic were engineered completely from scratch.

## 📖 About the Project

We use regex every day, but it often feels like a "black box." This project bridges the gap between theoretical computer science and practical software engineering by mathematically constructing the underlying state machines.

Instead of just returning a `true/false` match, this engine is built for **observability**. It doesn't just tell you *if* a string matches; it tracks *how* it matches. It captures the entire trace of the Epsilon NFA (Non-Deterministic Finite Automaton), recording every state transition and closure step-by-step, allowing the frontend to visualize the decision-making process in real-time.

## ✨ Features

* **Custom Parser:** Tokenizes input and handles operator precedence (Union `|`, Concatenation, Kleene Star `*`, and Grouping `()`).
* **Automata Construction:** Implements **Thompson’s Construction Algorithm** to convert a regular expression directly into an Epsilon NFA.
* **Step-by-Step Simulation:** Tracks multiple active states simultaneously dynamically as the engine "walks" through the input string.
* **Interactive Visualization:** Renders the state machine graph, dynamically highlighting active and final success states during the matching process.

## 🛠️ Tech Stack

* **Core Engine & API:** Java, Spring Boot
* **Frontend Interface:** React.js, Vite, React Flow
* **Infrastructure:** Docker, Docker Compose, Nginx

## 🚀 Getting Started

This project is structured as a monorepo and is fully containerized. You do not need Java or Node installed locally to run it.

### Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Running the Application

1. Clone the repository:
   ```bash
   git clone [https://github.com/yourusername/RegexEngine.git](https://github.com/yourusername/RegexEngine.git)
   cd RegexEngine
   ```
2. Build and spin up the containers:
   ```bash
   docker-compose up --build
   ```
3. Open your browser and navigate to:

Frontend Interface: http://localhost:3000

Backend API: http://localhost:8080

### 📂 Project Structure

```plaintext
RegexEngine/
├── backend/               # Java Spring Boot API & Custom Regex Library
│   ├── src/
│   ├── pom.xml
│   └── Dockerfile         # Multi-stage Maven/Temurin build
├── frontend/              # React & React Flow visualizer
│   ├── src/
│   ├── package.json
│   └── Dockerfile         # Multi-stage Node/Nginx build
└── docker-compose.yml     # Orchestrates the containers
```

### 🚧 Roadmap

**This is a foundational implementation.** The core mathematical structure is functional, and future work-in-progress features include:

* Support for advanced character classes (\d, \w, \s).

* Shorthand quantifiers like one-or-more (+) and optional (?).

* Further UI enhancements for larger graph management.