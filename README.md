# Todo List Web Application
A simple Todo List web application built with Python, Flask, JavaScript, HTML, CSS, and SQLite. The application allows users to create, view, edit, complete, and delete tasks through an interactive web interface.

## Features
- **Account creation:** Allow users to create account with their credentials.
- **Authentication:** Allow users to login with their credentials before getting access.
- **Add Tasks:** Create new tasks with unique titles.
- **Display Tasks:** Retrieve and display all saved tasks.
- **Rename Tasks:** Modify existing task titles.
- **Complete Tasks:** Mark tasks as completed.
- **Delete Tasks:** Remove tasks from the database.
- **Duplicate Prevention:** Prevents users from creating tasks with titles that already exist.
- **Persistent Storage:** Uses SQLite to store tasks permanently, even after the application is restarted.
- **Dynamic Interface:** Uses JavaScript to communicate with the Flask backend without requiring a full page reload for every operation.

## Technologies Used
- **Python:** Backend programming language.
- **Flask:** Python web framework used to handle HTTP requests and build the REST API.
- **SQLite:** Relational database used for persistent data storage.
- **JavaScript:** Handles frontend interactions and communicates with the backend using the Fetch API.
- **HTML:** Structures the web pages.
- **CSS:** Styles the user interface.

## Project Structure
```text
web-todo-app/
│
├── app.py
├── init_db.py
├── database.db
├── README.md
│
├── static/
│   ├── styles.css
│   └── script.js
│
└── templates/
    ├── register.html
    ├── login.html
    └── dashboard.html
```

## Database Structure
The application uses an SQLite database with `users` and `tasks` table.

### Users
| Column | Data Type | Description |
|---|---|---|
| id | INTEGER | Unique user identifier |
| name | TEXT | User name |
| email | TEXT | User email (unique and required) |
| password | TEXT | User password |

### Tasks
| Column | Data Type | Description |
|---|---|---|
| id | INTEGER | Unique task identifier |
| title | TEXT | Task title (unique and required) |
| status | TEXT | Task completion status |

New tasks have a default status of `Not Completed`.

## API Endpoints
The application uses RESTful HTTP methods to perform CRUD operations.

| HTTP Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create a new user |
| GET | `/tasks` | Retrieve all of a user's tasks |
| DELETE | `/tasks` | Delete all of a user's tasks |
| GET | `/tasks/<id>` | Retrieve a specific task |
| POST | `/tasks` | Create a new task |
| PATCH | `/tasks/<id>` | Update an existing task |
| DELETE | `/tasks/<id>` | Delete a task |

### HTTP Status Codes
The API uses appropriate HTTP status codes to communicate the result of requests.

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 404 | Resource not found |
| 409 | Conflict, such as a duplicate task title |

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
```

### 2. Navigate into the Project Directory

```bash
cd web-todo-app
```

### 3. Create a Virtual Environment

```bash
python3 -m venv vir-env
```

### 4. Activate the Virtual Environment

On Linux:

```bash
source vir-env/bin/activate
```

### 5. Install Flask

```bash
pip install flask
```

### 6. Run the Application

```bash
python3 app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000
```

## How It Works
The application follows a client-server architecture.

1. The user interacts with the web interface.
2. JavaScript captures the user's actions.
3. JavaScript sends HTTP requests to the Flask backend using the Fetch API.
4. Flask processes the requests and performs the necessary database operations using Python's `sqlite3` module.
5. Flask returns JSON responses to JavaScript.
6. JavaScript processes the responses and dynamically updates the user interface.

### Application Architecture
```text
       USER
         |
         v
   HTML / CSS
         |
         v
     JavaScript
         |
         | Fetch API
         v
     Flask Backend
         |
         | Python sqlite3
         v
    SQLite Database
         |
         v
    JSON Response
         |
         v
     JavaScript
         |
         v
   Updated Interface
```

## Error Handling
The application handles common errors, including:

- Attempting to create a task without a title.
- Attempting to create a task with an existing title.
- Attempting to update a task that does not exist.
- Attempting to delete a task that does not exist.
- Handling invalid requests.

The backend returns appropriate HTTP status codes and JSON responses, while JavaScript handles the responses and displays relevant messages to the user.

## Future Improvements
- Allow users to organize tasks into categories.
- Add task deadlines and reminders.
- Implement task search and filtering.
- Improve the user interface and responsiveness.

## Currently saved users
| Name | Email | Password |
|---|---|---|
| Adam Savage | adamsav55@gmail.com | aDamyu60kl |
| Paul Kellerman | paulkeller787@gmail.com | paulKy&$43 |
| Helen Walsh | helenwalsh33@yahoo.com | lskjP?aw@3 |
| Sarah Galloway | saragal98@gmail.com | kjSarY67OE |
| James Beattie | jamesbeat373@gmail.com | jamSt&U7OU |