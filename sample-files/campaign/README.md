# Campaign sample recipient files

Upload these in **Campaign → Recipient details → Upload**. They have different columns, so they also exercise the primary file + header mapping.

| File | Columns | Rows | Notes |
|---|---|---|---|
| `customers_4_columns.csv` | mobile, first_name, city, offer_code | 10 | Good primary file |
| `vip_2_columns.csv` | phone, name | 6 | Includes one duplicate of the customers file and one invalid number |
| `orders_5_columns.xlsx` | phone, customer, order_id, amount, delivery_date | 8 | Excel |
| `leads_3_columns.xlsx` | contact_number, full_name, source | 7 | Excel |

The first row of every file is the header row.
