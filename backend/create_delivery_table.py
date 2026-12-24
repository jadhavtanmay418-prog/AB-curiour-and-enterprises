from database import connect


conn = connect()
cursor = conn.cursor()


cursor.execute("""
CREATE TABLE IF NOT EXISTS delivery_boys (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    address TEXT,
    status VARCHAR(30) DEFAULT 'Available'
)
""")


conn.commit()

cursor.close()
conn.close()

print("Delivery boys table created successfully")