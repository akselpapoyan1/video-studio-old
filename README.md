# Video Studio

A web-based video editing platform that allows users to import, arrange, and edit media (videos, audio, and images) on a timeline. 

## Features

- **Timeline UI**: Interactive timeline for arranging and editing media tracks.
- **Media Support**: Upload and manage video, audio, and image files.
- **Editing Tools**: Support for cutting/splitting timeline items.
- **Metadata Extraction**: Automated duration and audio stream detection for uploaded media using FFprobe.
- **State Management**: Robust client-side state management for complex timeline interactions.

## Tech Stack

### Frontend (Client)
- **Framework**: React 19 + Vite
- **Language**: TypeScript
- **State Management**: Zustand
- **Icons**: Lucide React
- **Styling**: Vanilla CSS

### Backend (Server)
- **Environment**: Node.js + Express
- **Language**: TypeScript
- **Media Processing**: Fluent-FFmpeg + ffprobe-static
- **File Uploads**: Multer

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation & Setup

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd video-studio-old
   \`\`\`

2. **Setup the Server**
   The server handles media uploads and processes metadata using FFprobe.
   \`\`\`bash
   cd server
   npm install
   # Start the server (runs on http://localhost:3001)
   npm run dev
   \`\`\`

3. **Setup the Client**
   The client is a Vite-based React application.
   Open a new terminal window:
   \`\`\`bash
   cd client
   npm install
   # Start the development server (runs on http://localhost:5173 by default)
   npm run dev
   \`\`\`

## Architecture

- `client/`: Contains the React application, timeline components, and Zustand store (`timelineStore.ts`) for managing the editor's state.
- `server/`: Contains the Express application. Uploaded files are stored in a local `media/` directory and served statically.

## Development

The project is pre-configured with ESLint and TypeScript for both the client and server to ensure code quality.

### Scripts
- **Client**:
  - `npm run dev`: Starts the Vite development server.
  - `npm run build`: Compiles TypeScript and builds for production.
  - `npm run lint`: Runs ESLint.
- **Server**:
  - `npm run dev`: Runs the server with `tsx` in watch mode.

## License

ISC
