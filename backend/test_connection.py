from database import connect

try:
    conn = connect()
    print("PostgreSQL connected successfully!")
    conn.close()
except Exception as e:
    print("Connection failed:", e)