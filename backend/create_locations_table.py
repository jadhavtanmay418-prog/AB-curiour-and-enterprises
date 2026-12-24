from database import connect

connection = connect()
cursor = connection.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS shipment_locations (
    location_id SERIAL PRIMARY KEY,
    booking_id INTEGER REFERENCES bookings(booking_id),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    accuracy DOUBLE PRECISION,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
""")

connection.commit()

cursor.close()
connection.close()

print("shipment_locations table created successfully!")