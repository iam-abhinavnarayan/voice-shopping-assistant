from flask import Flask,render_template,request,jsonify
import sqlite3,json

app=Flask(__name__)
DATABASE="shopping.db"
PRODUCT_FILE="data/products.json"

def get_db():
    db=sqlite3.connect(DATABASE)
    db.row_factory=sqlite3.Row
    return db

def init_db():
    db=get_db()
    db.execute("""CREATE TABLE IF NOT EXISTS items(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,category TEXT DEFAULT 'Other',
        quantity INTEGER DEFAULT 1,completed INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""")
    db.execute("""CREATE TABLE IF NOT EXISTS history(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,category TEXT DEFAULT 'Other',
        quantity INTEGER DEFAULT 1,
        purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""")
    db.commit();db.close()

def load_products():
    try:
        with open(PRODUCT_FILE,encoding="utf-8") as f:return json.load(f)
    except (FileNotFoundError,json.JSONDecodeError):
        return []

def detect_category(name):
    n=name.lower()
    categories={
        "Dairy":["milk","cheese","butter","curd","yogurt","paneer"],
        "Produce":["apple","banana","orange","mango","potato","tomato","onion","carrot"],
        "Bakery":["bread","bun","cake","biscuit","cookie"],
        "Snacks":["chips","chocolate","namkeen","popcorn"],
        "Beverages":["coffee","tea","juice","water","cola"]
    }
    for category,words in categories.items():
        if any(w in n for w in words):return category
    return "Other"

@app.route("/")
def index():return render_template("index.html")

@app.route("/api/items",methods=["GET"])
def get_items():
    db=get_db()
    rows=db.execute("SELECT * FROM items ORDER BY id DESC").fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/items",methods=["POST"])
def add_item():
    data=request.get_json(silent=True) or {}
    name=str(data.get("name","")).strip()
    if not name:return jsonify({"error":"Product name is required"}),400

    try:q=max(1,int(data.get("quantity",1)))
    except (ValueError,TypeError):q=1

    db=get_db()
    item=db.execute("""SELECT * FROM items
        WHERE LOWER(name)=LOWER(?) AND completed=0""",(name,)).fetchone()

    if item:
        db.execute("UPDATE items SET quantity=? WHERE id=?",
                   (item["quantity"]+q,item["id"]))
        item_id=item["id"]
    else:
        cur=db.execute("""INSERT INTO items(name,category,quantity)
                          VALUES(?,?,?)""",
                       (name,detect_category(name),q))
        item_id=cur.lastrowid

    db.commit()
    item=db.execute("SELECT * FROM items WHERE id=?",(item_id,)).fetchone()
    db.close()
    return jsonify(dict(item)),201

@app.route("/api/items/<int:item_id>",methods=["DELETE"])
def delete_item(item_id):
    db=get_db()
    db.execute("DELETE FROM items WHERE id=?",(item_id,))
    db.commit();db.close()
    return jsonify({"success":True})

@app.route("/api/items/<int:item_id>/toggle",methods=["PATCH"])
def toggle_item(item_id):
    db=get_db()
    item=db.execute("SELECT * FROM items WHERE id=?",(item_id,)).fetchone()

    if not item:
        db.close()
        return jsonify({"error":"Item not found"}),404

    status=0 if item["completed"] else 1
    db.execute("UPDATE items SET completed=? WHERE id=?",(status,item_id))

    if status:
        db.execute("""INSERT INTO history(name,category,quantity)
                      VALUES(?,?,?)""",
                   (item["name"],item["category"],item["quantity"]))

    db.commit();db.close()
    return jsonify({"success":True,"completed":bool(status)})

@app.route("/api/items/<int:item_id>",methods=["PATCH"])
def modify_quantity(item_id):
    data=request.get_json(silent=True) or {}

    try:q=int(data.get("quantity"))
    except (ValueError,TypeError):
        return jsonify({"error":"Invalid quantity"}),400

    if q<1:return jsonify({"error":"Quantity must be at least 1"}),400

    db=get_db()
    db.execute("UPDATE items SET quantity=? WHERE id=?",(q,item_id))
    db.commit();db.close()
    return jsonify({"success":True})

@app.route("/api/products")
def search_products():
    products=load_products()
    query=request.args.get("q","").lower().strip()
    brand=request.args.get("brand","").lower().strip()
    organic=request.args.get("organic","").lower().strip()

    def num(value):
        try:return float(value)
        except:return None

    min_price=num(request.args.get("min_price",""))
    max_price=num(request.args.get("max_price",""))

    if query:
        products=[p for p in products if
            query in p["name"].lower() or
            query in p["brand"].lower() or
            query in p["category"].lower()]

    if brand:
        products=[p for p in products if brand in p["brand"].lower()]

    if min_price is not None:
        products=[p for p in products if p["price"]>=min_price]

    if max_price is not None:
        products=[p for p in products if p["price"]<=max_price]

    if organic=="true":
        products=[p for p in products if p.get("organic",False)]

    return jsonify(products)

@app.route("/api/history")
def get_history():
    db=get_db()
    rows=db.execute("""SELECT * FROM history
                       ORDER BY purchased_at DESC LIMIT 50""").fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/suggestions")
def get_suggestions():
    db=get_db()

    history=db.execute("""SELECT name,category,COUNT(*) frequency
                          FROM history
                          GROUP BY LOWER(name)
                          ORDER BY frequency DESC LIMIT 5""").fetchall()

    current=db.execute("""SELECT LOWER(name) name FROM items
                          WHERE completed=0""").fetchall()
    current_names={r["name"] for r in current}

    suggestions=[{
        "name":r["name"],
        "category":r["category"],
        "reason":"Frequently purchased"
    } for r in history if r["name"].lower() not in current_names]

    db.close()
    return jsonify(suggestions)

@app.route("/api/substitutes")
def get_substitutes():
    name=request.args.get("name","").lower().strip()
    products=load_products()

    substitute_map={
        "milk":["almond milk","soy milk"],
        "bread":["brown bread","whole wheat bread"],
        "coffee":["green tea"],
        "apple":["banana","orange"]
    }

    alternatives=[]
    for key,names in substitute_map.items():
        if key in name:
            alternatives += [
                p for p in products
                if any(x in p["name"].lower() for x in names)
            ]

    return jsonify(alternatives[:5])

@app.route("/api/health")
def health():
    return jsonify({"status":"ok","service":"VoxCart"})

if __name__=="__main__":
    init_db()
    app.run(host="127.0.0.1",port=5000,debug=True)