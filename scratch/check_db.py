import os
import psycopg2
from dotenv import load_dotenv

load_dotenv('.env.local')
db_url = os.getenv('DATABASE_URL', '').strip('"').strip("'")
# Remove channel_binding parameter for standard libpq if present
import re
db_url_clean = re.sub(r'&?channel_binding=[^&]+', '', db_url)

conn = psycopg2.connect(db_url_clean)
cur = conn.cursor()
cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;")
tables = [row[0] for row in cur.fetchall()]
print('Existing tables in DB:', tables)

# Check if whatsapp_accounts exists
for t in ['whatsapp_accounts', 'whatsapp_templates', 'whatsapp_campaigns', 'whatsapp_messages']:
    print(f"{t}: {'EXISTS' if t in tables else 'MISSING'}")

cur.close()
conn.close()
