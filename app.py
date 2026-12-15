import glob
import os
import runpy
from flask import Flask, render_template

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def charger_py(chemin):
    if not os.path.exists(chemin):
        return {}
    data = runpy.run_path(chemin)
    return {k: v for k, v in data.items() if not k.startswith("__")}


app = Flask(__name__)


@app.route("/")
def index():
    profil = charger_py(os.path.join(BASE_DIR, "profil.py"))
    # Fusionne cv_1.py et cv_2_2.py en un seul dictionnaire
    cv = {
        **charger_py(os.path.join(BASE_DIR, "cv_1.py")),
        **charger_py(os.path.join(BASE_DIR, "cv_2_2.py")),
    }
    projets = [
        charger_py(p)
        for p in sorted(glob.glob(os.path.join(BASE_DIR, "projets", "*.py")))
        if not os.path.basename(p).startswith("_")
    ]
    return render_template("book.html", profil=profil, cv=cv, projets=projets)


if __name__ == "__main__":
    app.run(debug=True, port=5000)