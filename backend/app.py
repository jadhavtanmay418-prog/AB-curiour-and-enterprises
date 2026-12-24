from flask import Flask, request, jsonify
from flask_cors import CORS
from database import connect

app = Flask(__name__)

CORS(app, resources={
    r"/*": {
        "origins": [
            "http://127.0.0.1:5500",
            "http://localhost:5500"
        ]
    }
})


# =========================================================
# HOME
# =========================================================

@app.route("/")
def home():

    return "Aai Baba Enterprises Courier Management System"


# =========================================================
# ADMIN LOGIN
# =========================================================

@app.route("/login", methods=["POST"])
def login():

    data = request.get_json() or {}

    username = data.get("username")
    password = data.get("password")

    if not username or not password:

        return jsonify({
            "message": "Username and password are required"
        }), 400

    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT admin_id, username
            FROM admin_users
            WHERE username = %s
              AND password = %s
            """,
            (username, password)
        )

        admin = cursor.fetchone()

        if admin:

            return jsonify({

                "message": "Login successful",

                "admin_id": admin[0],

                "username": admin[1]

            })

        return jsonify({
            "message": "Invalid username or password"
        }), 401

    except Exception as e:

        print("LOGIN ERROR:", e)

        return jsonify({
            "message": "Database error"
        }), 500

    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# ADVANCED DASHBOARD
# =========================================================

@app.route("/dashboard", methods=["GET"])
def dashboard():

    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()


        # -------------------------------------------------
        # TOTAL CUSTOMERS
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM customers
            """
        )

        total_customers = cursor.fetchone()[0]


        # -------------------------------------------------
        # TOTAL BOOKINGS
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM bookings
            """
        )

        total_bookings = cursor.fetchone()[0]


        # -------------------------------------------------
        # BOOKED
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM bookings
            WHERE status = 'Booked'
            """
        )

        booked_bookings = cursor.fetchone()[0]


        # -------------------------------------------------
        # IN TRANSIT
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM bookings
            WHERE status = 'In Transit'
            """
        )

        in_transit_bookings = cursor.fetchone()[0]


        # -------------------------------------------------
        # OUT FOR DELIVERY
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM bookings
            WHERE status = 'Out for Delivery'
            """
        )

        out_for_delivery_bookings = cursor.fetchone()[0]


        # -------------------------------------------------
        # DELIVERED
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM bookings
            WHERE status = 'Delivered'
            """
        )

        delivered_bookings = cursor.fetchone()[0]


        # -------------------------------------------------
        # DELIVERY BOYS
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM delivery_boys
            """
        )

        total_delivery_boys = cursor.fetchone()[0]


        # -------------------------------------------------
        # TOTAL REVENUE
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COALESCE(SUM(charges), 0)
            FROM bookings
            """
        )

        total_revenue = cursor.fetchone()[0]


        # -------------------------------------------------
        # TODAY BOOKINGS
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM bookings
            WHERE DATE(booking_date) = CURRENT_DATE
            """
        )

        today_bookings = cursor.fetchone()[0]


        # -------------------------------------------------
        # TODAY REVENUE
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT COALESCE(SUM(charges), 0)
            FROM bookings
            WHERE DATE(booking_date) = CURRENT_DATE
            """
        )

        today_revenue = cursor.fetchone()[0]


        # -------------------------------------------------
        # RECENT BOOKINGS
        # -------------------------------------------------

        cursor.execute(
            """
            SELECT
                booking_id,
                tracking_id,
                receiver_name,
                receiver_mobile,
                charges,
                status,
                booking_date
            FROM bookings
            ORDER BY booking_id DESC
            LIMIT 10
            """
        )

        recent_rows = cursor.fetchall()

        recent_bookings = []


        for row in recent_rows:

            recent_bookings.append({

                "booking_id":
                    row[0],

                "tracking_id":
                    row[1],

                "receiver_name":
                    row[2],

                "receiver_mobile":
                    row[3],

                "charges":
                    float(row[4])
                    if row[4] is not None
                    else 0,

                "status":
                    row[5],

                "booking_date":
                    str(row[6])
                    if row[6]
                    else None

            })


        # -------------------------------------------------
        # STATUS SUMMARY
        # -------------------------------------------------

        status_summary = {

            "Booked":
                booked_bookings,

            "In Transit":
                in_transit_bookings,

            "Out for Delivery":
                out_for_delivery_bookings,

            "Delivered":
                delivered_bookings

        }


        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return jsonify({

            "total_customers":
                total_customers,

            "total_bookings":
                total_bookings,

            "booked_bookings":
                booked_bookings,

            "in_transit_bookings":
                in_transit_bookings,

            "out_for_delivery_bookings":
                out_for_delivery_bookings,

            "delivered_bookings":
                delivered_bookings,

            "total_delivery_boys":
                total_delivery_boys,

            "total_revenue":
                float(total_revenue),

            "today_bookings":
                today_bookings,

            "today_revenue":
                float(today_revenue),

            "status_summary":
                status_summary,

            "recent_bookings":
                recent_bookings

        })


    except Exception as e:

        print("DASHBOARD ERROR:", e)

        return jsonify({

            "message":
                "Dashboard data load failed",

            "error":
                str(e)

        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# CREATE BOOKING
# =========================================================

@app.route("/bookings", methods=["POST"])
def create_booking():

    data = request.get_json() or {}

    customer_id = data.get("customer_id")
    receiver_name = data.get("receiver_name")
    receiver_mobile = data.get("receiver_mobile")
    delivery_address = data.get("delivery_address")
    parcel_details = data.get("parcel_details")
    charges = data.get("charges")
    delivery_boy_id = data.get("delivery_boy_id")
    tracking_id = data.get("tracking_id")


    if not customer_id:

        return jsonify({
            "message": "Customer is required"
        }), 400


    if not receiver_name:

        return jsonify({
            "message": "Receiver name is required"
        }), 400


    if not receiver_mobile:

        return jsonify({
            "message": "Receiver mobile is required"
        }), 400


    if not delivery_address:

        return jsonify({
            "message": "Delivery address is required"
        }), 400


    if not parcel_details:

        return jsonify({
            "message": "Parcel details are required"
        }), 400


    if charges is None:

        return jsonify({
            "message": "Charges are required"
        }), 400


    if not tracking_id:

        return jsonify({
            "message": "Tracking ID is required"
        }), 400


    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO bookings (
                customer_id,
                receiver_name,
                receiver_mobile,
                delivery_address,
                parcel_details,
                charges,
                delivery_boy_id,
                tracking_id
            )
            VALUES (
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                %s
            )
            RETURNING booking_id
            """,
            (
                customer_id,
                receiver_name,
                receiver_mobile,
                delivery_address,
                parcel_details,
                charges,
                delivery_boy_id,
                tracking_id
            )
        )

        booking_id = cursor.fetchone()[0]

        conn.commit()

        return jsonify({

            "message":
                "Booking created successfully",

            "booking_id":
                booking_id,

            "tracking_id":
                tracking_id

        }), 201


    except Exception as e:

        if conn:
            conn.rollback()

        print("CREATE BOOKING ERROR:", e)

        return jsonify({
            "message": "Booking creation failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# GET ALL BOOKINGS
# =========================================================

@app.route("/bookings", methods=["GET"])
def get_bookings():

    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT
                booking_id,
                customer_id,
                receiver_name,
                receiver_mobile,
                delivery_address,
                charges,
                status,
                tracking_id,
                booking_date
            FROM bookings
            ORDER BY booking_id DESC
            """
        )

        bookings = cursor.fetchall()

        booking_list = []


        for booking in bookings:

            booking_list.append({

                "booking_id":
                    booking[0],

                "customer_id":
                    booking[1],

                "receiver_name":
                    booking[2],

                "receiver_mobile":
                    booking[3],

                "delivery_address":
                    booking[4],

                "charges":
                    float(booking[5])
                    if booking[5] is not None
                    else 0,

                "status":
                    booking[6],

                "tracking_id":
                    booking[7],

                "booking_date":
                    str(booking[8])
                    if booking[8]
                    else None

            })


        return jsonify(booking_list)


    except Exception as e:

        print("GET BOOKINGS ERROR:", e)

        return jsonify({
            "message": "Bookings load failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# UPDATE BOOKING STATUS
# =========================================================

@app.route(
    "/bookings/<int:booking_id>/status",
    methods=["PUT"]
)
def update_booking_status(booking_id):

    data = request.get_json() or {}

    status = data.get("status")


    allowed_statuses = [
        "Booked",
        "In Transit",
        "Out for Delivery",
        "Delivered"
    ]


    if not status:

        return jsonify({
            "message": "Status is required"
        }), 400


    if status not in allowed_statuses:

        return jsonify({

            "message":
                "Invalid booking status",

            "allowed_statuses":
                allowed_statuses

        }), 400


    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            UPDATE bookings
            SET status = %s
            WHERE booking_id = %s
            """,
            (status, booking_id)
        )

        updated = cursor.rowcount

        conn.commit()


        if updated == 0:

            return jsonify({
                "message": "Booking not found"
            }), 404


        return jsonify({

            "message":
                "Status updated successfully",

            "booking_id":
                booking_id,

            "status":
                status

        })


    except Exception as e:

        if conn:
            conn.rollback()

        print("UPDATE STATUS ERROR:", e)

        return jsonify({
            "message": "Status update failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# TRACK SHIPMENT
# =========================================================

@app.route(
    "/track/<tracking_id>",
    methods=["GET"]
)
def track_shipment(tracking_id):

    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT
                tracking_id,
                receiver_name,
                receiver_mobile,
                delivery_address,
                status,
                booking_date
            FROM bookings
            WHERE tracking_id = %s
            """,
            (tracking_id,)
        )

        booking = cursor.fetchone()


        if not booking:

            return jsonify({
                "message": "Tracking ID not found"
            }), 404


        return jsonify({

            "message":
                "Shipment found",

            "tracking_id":
                booking[0],

            "receiver_name":
                booking[1],

            "receiver_mobile":
                booking[2],

            "delivery_address":
                booking[3],

            "status":
                booking[4],

            "booking_date":
                str(booking[5])
                if booking[5]
                else None

        })


    except Exception as e:

        print("TRACK ERROR:", e)

        return jsonify({
            "message": "Tracking failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# GET ALL CUSTOMERS
# =========================================================

@app.route(
    "/customers",
    methods=["GET"]
)
def get_customers():

    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT
                customer_id,
                name,
                mobile,
                address
            FROM customers
            ORDER BY customer_id
            """
        )

        customers = cursor.fetchall()

        customer_list = []


        for customer in customers:

            customer_list.append({

                "customer_id":
                    customer[0],

                "name":
                    customer[1],

                "mobile":
                    customer[2],

                "address":
                    customer[3]

            })


        return jsonify(customer_list)


    except Exception as e:

        print("GET CUSTOMERS ERROR:", e)

        return jsonify({
            "message": "Customers load failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# ADD CUSTOMER
# =========================================================

@app.route(
    "/customers",
    methods=["POST"]
)
def add_customer():

    data = request.get_json() or {}

    name = data.get("name")
    mobile = data.get("mobile")
    address = data.get("address")


    if not name or not mobile or not address:

        return jsonify({
            "message": "Please fill all fields"
        }), 400


    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO customers (
                name,
                mobile,
                address
            )
            VALUES (
                %s,
                %s,
                %s
            )
            RETURNING customer_id
            """,
            (
                name,
                mobile,
                address
            )
        )

        customer_id = cursor.fetchone()[0]

        conn.commit()


        return jsonify({

            "message":
                "Customer added successfully",

            "customer_id":
                customer_id

        }), 201


    except Exception as e:

        if conn:
            conn.rollback()

        print("ADD CUSTOMER ERROR:", e)

        return jsonify({
            "message": "Customer creation failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# GET SINGLE CUSTOMER
# =========================================================

@app.route(
    "/customers/<int:customer_id>",
    methods=["GET"]
)
def get_customer(customer_id):

    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT
                customer_id,
                name,
                mobile,
                address
            FROM customers
            WHERE customer_id = %s
            """,
            (customer_id,)
        )

        customer = cursor.fetchone()


        if not customer:

            return jsonify({
                "message": "Customer not found"
            }), 404


        return jsonify({

            "customer_id":
                customer[0],

            "name":
                customer[1],

            "mobile":
                customer[2],

            "address":
                customer[3]

        })


    except Exception as e:

        print("GET CUSTOMER ERROR:", e)

        return jsonify({
            "message": "Customer load failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# UPDATE CUSTOMER
# =========================================================

@app.route(
    "/customers/<int:customer_id>",
    methods=["PUT"]
)
def update_customer(customer_id):

    data = request.get_json() or {}

    name = data.get("name")
    mobile = data.get("mobile")
    address = data.get("address")


    if not name or not mobile or not address:

        return jsonify({
            "message": "Please fill all fields"
        }), 400


    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            UPDATE customers
            SET
                name = %s,
                mobile = %s,
                address = %s
            WHERE customer_id = %s
            """,
            (
                name,
                mobile,
                address,
                customer_id
            )
        )

        updated = cursor.rowcount

        conn.commit()


        if updated == 0:

            return jsonify({
                "message": "Customer not found"
            }), 404


        return jsonify({
            "message":
                "Customer updated successfully"
        })


    except Exception as e:

        if conn:
            conn.rollback()

        print("UPDATE CUSTOMER ERROR:", e)

        return jsonify({
            "message": "Customer update failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# DELETE CUSTOMER
# =========================================================

@app.route(
    "/customers/<int:customer_id>",
    methods=["DELETE"]
)
def delete_customer(customer_id):

    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            DELETE FROM customers
            WHERE customer_id = %s
            """,
            (customer_id,)
        )

        deleted = cursor.rowcount

        conn.commit()


        if deleted == 0:

            return jsonify({
                "message": "Customer not found"
            }), 404


        return jsonify({
            "message":
                "Customer deleted successfully"
        })


    except Exception as e:

        if conn:
            conn.rollback()

        print("DELETE CUSTOMER ERROR:", e)

        return jsonify({
            "message": "Customer delete failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# DELIVERY BOYS - GET
# =========================================================

@app.route(
    "/delivery-boys",
    methods=["GET"]
)
def get_delivery_boys():

    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT
                delivery_boy_id,
                name,
                mobile,
                area
            FROM delivery_boys
            ORDER BY delivery_boy_id
            """
        )

        delivery_boys = cursor.fetchall()

        delivery_boy_list = []


        for boy in delivery_boys:

            delivery_boy_list.append({

                "id":
                    boy[0],

                "name":
                    boy[1],

                "mobile":
                    boy[2],

                "area":
                    boy[3]

            })


        return jsonify(delivery_boy_list)


    except Exception as e:

        print(
            "GET DELIVERY BOYS ERROR:",
            e
        )

        return jsonify({
            "message":
                "Delivery boys load failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()


# =========================================================
# DELIVERY BOYS - ADD
# =========================================================

@app.route(
    "/delivery-boys",
    methods=["POST"]
)
def add_delivery_boy():

    data = request.get_json() or {}

    name = data.get("name")
    mobile = data.get("mobile")
    area = data.get("area")


    if not name or not mobile:

        return jsonify({
            "message":
                "Name and mobile are required"
        }), 400


    conn = None
    cursor = None

    try:

        conn = connect()
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO delivery_boys (
                name,
                mobile,
                area
            )
            VALUES (
                %s,
                %s,
                %s
            )
            RETURNING delivery_boy_id
            """,
            (
                name,
                mobile,
                area
            )
        )

        delivery_boy_id = cursor.fetchone()[0]

        conn.commit()


        return jsonify({

            "message":
                "Delivery Boy added successfully",

            "id":
                delivery_boy_id

        }), 201


    except Exception as e:

        if conn:
            conn.rollback()

        print(
            "ADD DELIVERY BOY ERROR:",
            e
        )

        return jsonify({
            "message":
                "Delivery boy creation failed"
        }), 500


    finally:

        if cursor:
            cursor.close()

        if conn:
            conn.close()

# =========================================================
# REPORTS & ANALYTICS
# =========================================================

from datetime import datetime, date

@app.route("/reports", methods=["GET"])
def reports():

    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")

    # Default: current month
    today = date.today()

    if not start_date:
        start_date = today.replace(day=1).isoformat()

    if not end_date:
        end_date = today.isoformat()

    # Validate dates
    try:
        start = datetime.strptime(start_date, "%Y-%m-%d").date()
        end = datetime.strptime(end_date, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({
            "message": "Dates must use YYYY-MM-DD format"
        }), 400

    if start > end:
        return jsonify({
            "message": "Start date cannot be after end date"
        }), 400

    conn = None
    cursor = None

    try:
        conn = connect()
        cursor = conn.cursor()

        # 1. Total bookings and revenue
        cursor.execute("""
            SELECT
                COUNT(*),
                COALESCE(SUM(charges), 0)
            FROM bookings
            WHERE booking_date >= %s
              AND booking_date < %s + INTERVAL '1 day'
        """, (start, end))

        summary = cursor.fetchone()

        # 2. Booking status report
        cursor.execute("""
            SELECT status, COUNT(*)
            FROM bookings
            WHERE booking_date >= %s
              AND booking_date < %s + INTERVAL '1 day'
            GROUP BY status
            ORDER BY status
        """, (start, end))

        status_report = {
            status: count
            for status, count in cursor.fetchall()
        }

        # 3. Daily bookings and revenue
        cursor.execute("""
            SELECT
                DATE(booking_date),
                COUNT(*),
                COALESCE(SUM(charges), 0)
            FROM bookings
            WHERE booking_date >= %s
              AND booking_date < %s + INTERVAL '1 day'
            GROUP BY DATE(booking_date)
            ORDER BY DATE(booking_date)
        """, (start, end))

        daily_report = []

        for row in cursor.fetchall():
            daily_report.append({
                "date": row[0].isoformat(),
                "bookings": row[1],
                "revenue": float(row[2])
            })

        return jsonify({
            "start_date": start.isoformat(),
            "end_date": end.isoformat(),
            "total_bookings": summary[0],
            "total_revenue": float(summary[1]),
            "status_report": status_report,
            "daily_report": daily_report
        })

    except Exception as e:
        print("REPORTS ERROR:", e)

        return jsonify({
            "message": "Reports load failed"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if conn:
            conn.close()
# =========================================================
# DRIVER GPS LOCATION API
# =========================================================

@app.route("/driver/location", methods=["POST"])
def save_driver_location():

    data = request.get_json() or {}

    booking_id = data.get("booking_id")
    delivery_boy_id = data.get("delivery_boy_id")
    latitude = data.get("latitude")
    longitude = data.get("longitude")
    accuracy = data.get("accuracy")

    if None in (booking_id, delivery_boy_id, latitude, longitude):
        return jsonify({
            "message": "Required location details are missing"
        }), 400

    try:
        booking_id = int(booking_id)
        delivery_boy_id = int(delivery_boy_id)
        latitude = float(latitude)
        longitude = float(longitude)

        if not (-90 <= latitude <= 90):
            raise ValueError("Invalid latitude")

        if not (-180 <= longitude <= 180):
            raise ValueError("Invalid longitude")

        if accuracy is not None:
            accuracy = float(accuracy)

    except (ValueError, TypeError):
        return jsonify({
            "message": "Invalid location details"
        }), 400

    conn = None
    cursor = None

    try:
        conn = connect()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT delivery_boy_id
            FROM bookings
            WHERE booking_id = %s
        """, (booking_id,))

        booking = cursor.fetchone()

        if not booking:
            return jsonify({
                "message": "Booking not found"
            }), 404

        if booking[0] != delivery_boy_id:
            return jsonify({
                "message": "Delivery boy is not assigned to this booking"
            }), 403

        cursor.execute("""
            INSERT INTO shipment_locations (
                booking_id,
                latitude,
                longitude,
                accuracy
            )
            VALUES (%s, %s, %s, %s)
        """, (
            booking_id,
            latitude,
            longitude,
            accuracy
        ))

        conn.commit()

        return jsonify({
            "message": "GPS location saved successfully"
        }), 201

    except Exception as e:

        if conn:
            conn.rollback()

        print("GPS LOCATION ERROR:", e)

        return jsonify({
            "message": "GPS location save failed"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if conn:
            conn.close()

# =========================================================
# START SERVER
# =========================================================

if __name__ == "__main__":

    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )