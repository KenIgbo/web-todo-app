import sqlite3

def initialize_database():
    connection = sqlite3.connect('database.db')
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY,
            name TEXT,
            email TEXT UNIQUE NOT NULL,
            password TEXT
        )"""
    )

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY,
            user_id INTEGER,
            title TEXT,
            status TEXT default 'Not Completed'
        )"""
    )

    connection.commit()
    connection.close()
