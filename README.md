<p align="center">
  <img src="public/banner.png" alt="IELTS Vocab AI Banner" width="100%" style="border-radius: 16px;" />
</p>

<h1 align="center">🎓 IELTS Vocab AI</h1>
<p align="center">
  <b>AI-Powered Gamified IELTS Vocabulary Platform & Scanned Worksheet Solver</b>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-emerald.svg?style=for-the-badge" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/React-19.0-sky.svg?style=for-the-badge&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.1-purple.svg?style=for-the-badge&logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-38bdf8.svg?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Gemini_AI-2.5_Flash-8e44ad.svg?style=for-the-badge&logo=googlegemini" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/Google_Cloud-TTS_British-4285f4.svg?style=for-the-badge&logo=googlecloud" alt="Google Cloud TTS" />
  <a href="https://www.linkedin.com/in/avaz-asgarov"><img src="https://img.shields.io/badge/LinkedIn-Avaz_Asgarov-0A66C2?style=for-the-badge&logo=linkedin" alt="LinkedIn" /></a>
</p>

---

## 💡 Why This Tool Exists (Origin & Purpose)

Preparing for the IELTS exam requires practicing hundreds of vocabulary matching worksheets. Many teachers share scanned PDF textbook pages (such as *"anahid-ramazanee-ielts-toefl-vocabulary"*). Because these scanned pages are non-searchable image files, students face major friction:
- Text cannot be copied, highlighted, or searched.
- Manual matching and looking up definitions takes hours.
- Submitting homework in clean plain text to teachers is tedious.

**IELTS Vocab AI** solves this problem completely. By pressing `Ctrl + V` anywhere on screen, Gemini Vision AI instantly extracts words and definitions from the scanned worksheet, converting static image files into an **interactive, gamified, audio-enhanced learning suite**.

---

## 📸 Interactive Application Screenshots & UI Showcase

<details>
<summary><b>🔍 Click here to expand/collapse Live Application Screenshots</b></summary>

<br />

### 1. Bi-Directional Interactive Matching Game
Start pairing from either side: click a **Word first** or a **Definition first**, or drag-and-drop. Features instant British accent audio pronunciation and animated circular victory gauges.

<p align="center">
  <img src="public/screenshots/01_matching_game.png" alt="Matching Game UI" width="100%" style="border-radius: 12px; border: 1px solid #e2e8f0;" />
</p>

---

### 2. Stage 2: AI Sentence Builder & IELTS Examiner Rating
Write original practice sentences using target vocabulary. Press `Shift + Enter` or click **AI Band Rating** to receive instant IELTS Band scores (e.g., *Band 7.5*) with 1-click apply suggestions.

<p align="center">
  <img src="public/screenshots/02_sentence_builder.png" alt="Sentence Builder UI" width="100%" style="border-radius: 12px; border: 1px solid #e2e8f0;" />
</p>

---

### 3. Practice Session History & Archive
Review past completed worksheet sessions, track score percentages, replay games, or re-export formatted homework files anytime.

<p align="center">
  <img src="public/screenshots/03_game_history.png" alt="Game History UI" width="100%" style="border-radius: 12px; border: 1px solid #e2e8f0;" />
</p>

---

### 4. Clean Teacher Homework Exporter
Formats matching results and student sentences into a clean, teacher-ready text output. Features a single **Copy All Text** action button.

<p align="center">
  <img src="public/screenshots/04_teacher_export.png" alt="Teacher Homework Export Modal" width="100%" style="border-radius: 12px; border: 1px solid #e2e8f0;" />
</p>

</details>

---

## 🔄 System Architecture & Data Workflow

```mermaid
flowchart TD
    A[📷 Scanned Worksheet Screenshot] -->|Ctrl + V Clipboard Paste| B[🤖 Gemini 2.5 Flash Vision OCR]
    B -->|Extracts Words, Definitions & Ground Truth| C[🎮 Bi-directional Matching Engine]
    C -->|Audio Pronunciation| D[🔊 Google Cloud TTS British Voice]
    C -->|Game Completion| E[✍️ Sentence Builder Stage]
    E -->|Shift + Enter / Batch AI| F[👨‍🏫 AI Examiner Band Rating]
    C -->|Mistake Words| G[🎴 Automated 3D Flashcard Deck]
    G -->|Background AI Trigger| H[💡 Contextual Band 7.0-7.5 Example Sentence]
    E -->|Export Action| I[📄 Teacher Homework Exporter Modal]
```

---

## ✨ Key Features & Highlights

- 📸 **Instant Vision OCR Intake (`Ctrl + V`)**  
  Paste any scanned worksheet screenshot directly from your clipboard. Gemini Vision AI automatically parses words, definitions, and calculates ground-truth matching pairs.

- 🔀 **Bi-Directional Interactive Matching Game**  
  Supports flexible pairing starting from either side: click a **Word first** OR a **Definition first**, or drag-and-drop.

- 🔊 **Google Cloud Text-to-Speech (British Accent)**  
  Authentic British English (`en-GB-Neural2-B`) audio pronunciation for every word to build IELTS listening and speaking confidence.

- ✍️ **AI Sentence Builder & Examiner Band Rating**  
  Evaluates student sentences for grammar, prepositions, and typos. Awards official IELTS Band scores (e.g., *Band 7.5*) with 1-click **Apply** suggestions.

- 🎴 **Automated Background Mistake Flashcards**  
  Mistake words automatically generate a clear, natural **IELTS Band 7.0–7.5 contextual example sentence** in the background and persist to an interactive 3D flip card deck.

- 🏆 **Gamification & XP Progress Tracking**  
  Features streak counters, XP level progression, circular score gauges, and celebratory victory confetti.

- 📄 **1-Click Teacher Homework Exporter**  
  Formats completed matching pairs and sentences into plain text ready for instant teacher submission.

---

## 🛠️ Tech Stack Architecture

| Layer | Technology |
| :--- | :--- |
| **Frontend UI** | React 19 + Vite 8 |
| **Styling & Design System** | Tailwind CSS v4 (Light Clean Aesthetic) |
| **AI Integration** | Google Gemini 2.5 Flash API (Vision OCR & Text Evaluator) |
| **Audio Engine** | Google Cloud Text-to-Speech REST API (`en-GB` Neural Voice) |
| **Micro-Animations & Motion** | Framer Motion + Lucide Icons + Canvas Confetti + CSS Keyframes |
| **Persistence** | LocalStorage Database |

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- Node.js (v18 or higher)
- Gemini API Key ([Get a free key from Google AI Studio](https://aistudio.google.com/))
- Google Cloud Text-to-Speech API Key

### Installation Steps

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/AvazAsgarov/ielts-vocab-ai.git
   cd ielts-vocab-ai
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables (Required):**
   Copy `.env.example` to `.env` and insert your API keys:
   ```bash
   cp .env.example .env
   ```
   *Note: You can also configure or update your API keys dynamically inside the application UI via the **App Settings** modal.*

4. **Start Development Server:**
   ```bash
   npm run dev
   ```

5. **Access Application:**
   Open `http://localhost:5173` in your browser.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more details.

---

## 👤 Author & Contact

**Avaz Asgarov**

- **LinkedIn:** [linkedin.com/in/avaz-asgarov](https://www.linkedin.com/in/avaz-asgarov)
- **GitHub:** [github.com/AvazAsgarov](https://github.com/AvazAsgarov)
