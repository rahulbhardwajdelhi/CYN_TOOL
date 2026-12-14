This repository contains a detection model and supporting datasets for identifying suspicious accounts involved in potential drug-selling activities on encrypted messaging platforms. The project includes a web-based interface that allows input of user metadata (e.g., chat counts, SIM swaps, reports, media ratios) and outputs a risk classification for suspected accounts. The datasets are fully synthetic and are designed to support research, testing, and training of AI/ML models in cybersecurity and illicit activity detection.

## Database models

The backend uses MongoDB through Mongoose. `Prediction` stores the current suspicious-user results for each group, while `AnalysisRun` stores a timestamped summary of each successful analysis (total, normal, and suspicious user counts, plus the returned top-k count). Re-running a group's analysis replaces its current `Prediction` records but keeps prior `AnalysisRun` summaries. Deleting a group removes both its current results and its analysis history.

Set `DB_CONNECT_STRING` in the backend environment to the MongoDB connection string before starting the server.

## Transactions API

The backend exposes MongoDB-backed transaction CRUD endpoints under `/transactions`. Start the API with `npm start` from the `backend` directory and configure `DB_CONNECT_STRING` and `PORT`.

- `POST /transactions` creates a transaction. Required fields: `GroupName`, `user_id`, `amount` (greater than zero), `currency` (three-letter code), and `type` (`sent` or `received`). Optional fields: `status` (`pending`, `completed`, `failed`, or `reversed`; defaults to `completed`), `occurredAt` (defaults to the current time), and `description`.
- `GET /transactions` lists transactions, newest first. Optional filters: `GroupName`, `user_id`, and `status` (`pending`, `completed`, `failed`, or `reversed`). Pagination uses `limit` (default `50`, maximum `100`) and `skip` (default `0`). The response contains `transactions`, `total`, `limit`, and `skip`.
- `GET /transactions/:id` retrieves one transaction.
- `PUT /transactions/:id` updates one or more transaction fields.
- `DELETE /transactions/:id` deletes one transaction.

Invalid fields or values return `400`; missing transaction IDs return `404`.
