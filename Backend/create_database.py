import pydoc
import pyodbc
import sys

def create_database():
    server = r"(localdb)\MSSQLLocalDB"
    database = "LibraryDB"

    try:
        conn_str = (
            f"DRIVER={{ODBC Driver 17 for SQL Server}};"
            f"SERVER={server};"
            f"DATABASE=database;"
            f"Trusted_Connection=yes;"
        )

        print(f"Connecting to SQl server:{server}")
        conn =pyodbc.connect(conn_str,autocommit=True)
        cursor = conn.cursor()

        cursor.execute(
            "select database_id from sys.database where name = ?",
            (database,)
        )

        if cursor.fetchone():
            print(f"Database '{database}' already exist")
        else:
            print(f"creating Database '{database}' ...")
            cursor.execute(f"create database [{database}]")
            print(f"Database '{database}' created successfully")

        cursor.close()
        conn.close()

        print(f"Database setup completed")
        print(f"you can run : python run.py")

        return True
    
    except pyodbc.Error as e:
        print(f"Error: {e}")
        print(f"Troubleshooting")
        print(f"check the installation")
        print(f"make sure of odbc")
        return False

if __name__=="__main__":
    success = create_database()
    sys.exit(0 if success else 1)
    