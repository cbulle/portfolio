import glob
import os
import runpy

from flask import Flask, render_template

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

AXES = {
    "miage": "SI & gestion",
    "bio": "Bio-informatique",
    "dev": "Développement",
}


def charger_py(chemin):
    if not os.path.exists(chemin):
        return {}
    data = runpy.run_path(chemin)
    return {k: v for k, v in data.items() if not k.startswith("__")}


def image_statique(chemin):
    """Chemin relatif à static/ si l'image existe, sinon None."""
    if not chemin:
        return None
    rel = chemin.lstrip("/")
    if rel.startswith("static/"):
        rel = rel[len("static/"):]
    return rel if os.path.isfile(os.path.join(STATIC_DIR, rel)) else None


def charger_donnees():
    profil = charger_py(os.path.join(BASE_DIR, "profil.py"))
    profil["photo"] = image_statique(profil.get("photo"))
    cv = {
        **charger_py(os.path.join(BASE_DIR, "cv_1.py")),
        **charger_py(os.path.join(BASE_DIR, "cv_2.py")),
    }
    projets = []
    for chemin in sorted(glob.glob(os.path.join(BASE_DIR, "projets", "*.py"))):
        nom = os.path.basename(chemin)
        if nom.startswith("_"):
            continue
        p = charger_py(chemin)
        p["slug"] = nom[:-3]
        p["image"] = image_statique(p.get("image"))
        p.setdefault("axe", ["dev"])
        projets.append(p)
    return profil, cv, projets


app = Flask(__name__)


@app.route("/")
def index():
    profil, cv, projets = charger_donnees()
    return render_template("book.html", profil=profil, cv=cv, projets=projets, axes=AXES)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
