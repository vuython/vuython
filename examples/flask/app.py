from flask import Flask, render_template, request

app = Flask(__name__)
todos = [{"text": "Learn Flask", "done": True}, {"text": "Learn Vuython", "done": False}]


@app.get("/")
def index():
    return render_template("index.html", todos=todos)


@app.post("/todos")
def save():
    todos[:] = request.get_json()
    return "", 204
