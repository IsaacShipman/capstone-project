from flask import Flask, request

app = Flask(__name__)

@app.route("/upload", methods=["POST"])
def upload():
    with open("received_data.csv", "wb") as f:
        f.write(request.data)
    return "File received!"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)
