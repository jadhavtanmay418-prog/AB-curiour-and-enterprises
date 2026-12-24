from database import connect

conn = connect()
cursor = conn.cursor()

cursor.execute("""
    SELECT booking_id, delivery_boy_id, tracking_id
    FROM bookings
    WHERE delivery_boy_id IS NOT NULL
""")

rows = cursor.fetchall()

for row in rows:
    print(row)

cursor.close()
conn.close()