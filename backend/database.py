import psycopg2


def connect():
    connection = psycopg2.connect(
        host="localhost",
        port="5432",
        database="aai_baba_courier",
        user="postgres",
        password="tanmay@1234"
    )

    return connection