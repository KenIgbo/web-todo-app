from flask import (
    Flask,
    g,
    request,
    render_template,
    redirect,
    url_for,
    session,
    jsonify
)

import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
from init_db import initialize_database

app = Flask(__name__)
app.secret_key = 'my_secret_key_123_xyz'

initialize_database()

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect('database.db')
    return db


@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()
        

def hash_password(reg_password):
    masked = generate_password_hash(reg_password)
    return masked


def verify_password(hashed_password, login_password):
    checked = check_password_hash(hashed_password, login_password)
    return checked


@app.route('/')
def home():
    return redirect(url_for('log_in'))


@app.route('/register', methods=['GET', 'POST'])
def reg():
    if request.method == 'POST':
        db = get_db()
        cursor = db.cursor()

        data = request.get_json()

        name = data.get("name")
        email = data.get("email")
        password = data.get("password")

        hashed_password = hash_password(password)

        try:
            cursor.execute("INSERT INTO users(name, email, password) VALUES(?, ?, ?)", (name, email, hashed_password))
            db.commit()

            return jsonify({"status": "success", "message": "Account created... redirecting", "redirect": url_for('log_in')}), 201

        except sqlite3.IntegrityError as e:
            return jsonify({"status": "error", "message": "Email already in use"}), 409

    return render_template('register.html')


@app.route('/login', methods=['GET', 'POST'])
def log_in():
    if request.method == 'POST':
        db = get_db()
        cursor = db.cursor()

        data = request.get_json()

        full_name = None
        space_index = None
        first_name = None

        email = data.get("email")
        password = data.get("password")

        cursor.execute("SELECT * FROM users WHERE email=?", (email,))
        row = cursor.fetchone()

        if row:
            row_dict = {"id":row[0], "name":row[1], "email":row[2], "password":row[3]}

            confirmed = verify_password(row_dict["password"], password)
            if confirmed:
                session["email"] = email
                session["id"] = row_dict["id"]

                full_name = row_dict["name"]
                space_index = full_name.index(" ")
                first_name = full_name[:space_index]

                return jsonify({"status": "success", "message": "Login successful... redirecting", "name": first_name, "redirect": url_for('dash_board')}), 200

            return jsonify({"status": "error", "message": "Incorrect password"}), 401

        return jsonify({"status": "error", "message": "Account does not exist"}), 401

    return render_template('login.html')


@app.route('/dashboard', methods=['GET', 'POST'])
def dash_board():
    if "email" in session and "id" in session:

        user_id = session["id"]

        if request.method == 'POST':
            db = get_db()
            cursor = db.cursor()

            data = request.get_json()

            title = data.get("title")

            cursor.execute("SELECT title FROM tasks WHERE user_id=?", (user_id,))
            rows = cursor.fetchall()
                
            if rows:

                title_list = [tup[0].lower() for tup in rows]

                if title.lower() in title_list:
                    return jsonify({"status": "error", "message": "Task with this title already exists"}), 409

                else:
                    cursor.execute("INSERT INTO tasks(user_id, title) VALUES(?, ?)", (user_id, title))
                    db.commit()

                    return jsonify({"status": "success", "message": "Task created successfully"}), 201

            else:
                cursor.execute("INSERT INTO tasks(user_id, title) VALUES(?, ?)", (user_id, title))
                db.commit()

                return jsonify({"status": "success", "message": "Task created successfully"}), 201

        return render_template('dashboard.html')

    return redirect(url_for('log_in'))


@app.route('/tasks', methods=['GET', 'DELETE'])
def get_delete_tasks():
    if "email" in session and "id" in session:
        user_id = session["id"]

        db = get_db()
        cursor = db.cursor()

        if request.method == 'GET':

            cursor.execute("SELECT * FROM tasks WHERE user_id=?", (user_id,))
            rows = cursor.fetchall()

            row_dict = [{"id":row[0], "user_id":row[1], "title":row[2], "status":row[3]} for row in rows]

            return jsonify(row_dict), 200

        else:
            cursor.execute("SELECT * FROM tasks WHERE user_id=?", (user_id,))
            rows = cursor.fetchall()

            if len(rows) == 0:
                return jsonify({"status": "error", "message": "No tasks to delete"}), 404

            cursor.execute("DELETE FROM tasks WHERE user_id=?", (user_id,))
            db.commit()

            return jsonify({"status": "success", "message": "All tasks deleted successfully"}), 201

    return redirect(url_for('log_in'))


@app.route('/tasks/<int:task_id>', methods=['PATCH', 'DELETE'])
def update_delete(task_id):
    if "email" in session and "id" in session:
        user_id = session["id"]

        if request.method == 'PATCH':
            db = get_db()
            cursor = db.cursor()

            if request.content_length == 0:

                cursor.execute("SELECT * FROM tasks WHERE id=?", (task_id,))
                row = cursor.fetchone()

                if row[3] == 'Not Completed':
                    cursor.execute("UPDATE tasks SET status=? WHERE id=?", ('Completed', task_id))

                else:
                    cursor.execute("UPDATE tasks SET status=? WHERE id=?", ('Not Completed', task_id))

                db.commit()
                return jsonify({"status": "success", "message": "Status updated successfully"}), 200

            else:
                data = request.get_json()

                title = data.get("title")

                cursor.execute("SELECT * FROM tasks WHERE id=?", (task_id,))
                row = cursor.fetchone()

                row_dict = {"id":row[0], "user_id":row[1], "title":row[2], "status":row[3]}

                if row_dict["title"] == title:
                    return jsonify({"status": "error", "message": "Cannot rename with this title"}), 409

                cursor.execute("UPDATE tasks SET title=? WHERE id=?", (title, task_id))
                db.commit()

                return jsonify({"status": "success", "message": "Task renamed successfully"}), 200

        else:
            db = get_db()
            cursor = db.cursor()

            cursor.execute("DELETE FROM tasks WHERE id=?", (task_id,))
            db.commit()

            return jsonify({"status": "success", "message": "Task deleted successfully"}), 201

    return redirect(url_for('log_in'))


@app.route('/logout', methods=['POST'])
def log_out():
    session.clear()
    return jsonify({"status": "success", "redirect": url_for('log_in')}), 200


if __name__ == '__main__':
    app.run()
