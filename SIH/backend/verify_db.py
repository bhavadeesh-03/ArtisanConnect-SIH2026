from sqlalchemy import inspect
from app.database import engine

def verify_db():
    inspector = inspect(engine)
    
    expected_tables = ["users", "artisans", "categories", "products", "product_images"]
    actual_tables = inspector.get_table_names()
    
    print("--- DATABASE SCHEMA VERIFICATION ---")
    
    for table in expected_tables:
        if table in actual_tables:
            print(f"\n[OK] Table '{table}' exists.")
            
            # Columns
            columns = inspector.get_columns(table)
            print("  Columns:")
            for col in columns:
                print(f"    - {col['name']} ({col['type']})")
                
            # Primary Keys
            pks = inspector.get_pk_constraint(table)
            print(f"  Primary Key: {pks.get('constrained_columns', [])}")
            
            # Foreign Keys
            fks = inspector.get_foreign_keys(table)
            if fks:
                print("  Foreign Keys:")
                for fk in fks:
                    print(f"    - {fk['constrained_columns']} -> {fk['referred_table']}.{fk['referred_columns']} (ondelete: {fk.get('options', {}).get('ondelete', 'None')})")
        else:
            print(f"\n[ERROR] Table '{table}' DOES NOT EXIST.")

if __name__ == "__main__":
    verify_db()
