## Frontend API Specs

### 1. ICP Search Request
- **Endpoint:** `/api/icp-search`
- **Method:** `POST`
- **Request Body:**
	- `searchText`: string (required, min 10 characters)
	- `document`: string (optional)
	- `category`: string (required, currently only 'sales' is supported)
- **Response:**
	- `requestId`: string
	- `error`: string (optional, present if request fails)

### 2. Poll Search Status
- **Endpoint:** `/api/icp-search/status/{requestId}`
- **Method:** `GET`
- **Response:**
	- `state`: enum (`CREATING_CRITERIAS`, `SEARCHING_LEADS`, `SUCCESS`, `FAILURE`)
	- `criterias`: string[] (present if state is `SEARCHING_LEADS` or later)
	- `leads`: Lead[] (present if state is `SUCCESS`)
	- `error`: string (present if state is `FAILURE`)

### 3. Lead Entity
- `name`: string
- `company`: string
- `jobTitle`: string
- `linkedInUrl`: string
- `criterionList`: CriteriaMatch[]
- `description`: string

### 4. CriteriaMatch Entity
- `name`: string
- `match`: boolean
