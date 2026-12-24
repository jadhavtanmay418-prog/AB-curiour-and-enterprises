import requests

url = "http://127.0.0.1:5000/driver/location"

data = {
    "booking_id": 2,
    "delivery_boy_id": 2,
    "latitude": 19.0760,
    "longitude": 72.8777,
    "accuracy": 10
}

response = requests.post(url, json=data)

print(response.status_code)
print(response.json())