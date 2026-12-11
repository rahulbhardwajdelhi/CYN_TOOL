This repository contains a detection model and supporting datasets for identifying suspicious accounts involved in potential drug-selling activities on encrypted messaging platforms. The project includes a web-based interface that allows input of user metadata (e.g., chat counts, SIM swaps, reports, media ratios) and outputs a risk classification for suspected accounts. The datasets are fully synthetic and are designed to support research, testing, and training of AI/ML models in cybersecurity and illicit activity detection.

## Database models

The backend uses MongoDB through Mongoose. `Prediction` stores the current suspicious-user results for each group, while `AnalysisRun` stores a timestamped summary of each successful analysis (total, normal, and suspicious user counts, plus the returned top-k count). Re-running a group's analysis replaces its current `Prediction` records but keeps prior `AnalysisRun` summaries. Deleting a group removes both its current results and its analysis history.

Set `DB_CONNECT_STRING` in the backend environment to the MongoDB connection string before starting the server.

