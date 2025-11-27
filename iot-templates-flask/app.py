from flask import Flask, render_template, jsonify, request
import json
import os

app = Flask(__name__)

# Path ke file JSON tempat kita menyimpan template
TEMPLATES_FILE = 'templates.json'

# Fungsi untuk membaca template dari file JSON
def load_templates():
    if not os.path.exists(TEMPLATES_FILE):
        return {"esp32": [], "arduino": []}
    with open(TEMPLATES_FILE, 'r') as f:
        return json.load(f)

# Fungsi untuk menyimpan template ke file JSON
def save_templates(templates):
    with open(TEMPLATES_FILE, 'w') as f:
        json.dump(templates, f, indent=4)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/add') # Route baru untuk halaman tambah template
def add_template_page():
    return render_template('add_template.html')

@app.route('/api/templates', methods=['GET'])
def get_all_templates():
    templates = load_templates()
    return jsonify(templates)

@app.route('/api/templates', methods=['POST'])
def add_template():
    new_template = request.json
    if not new_template or 'platform' not in new_template or 'title' not in new_template or 'code' not in new_template:
        return jsonify({"error": "Invalid template data"}), 400

    templates = load_templates()
    platform = new_template['platform'].lower()

    if platform not in templates:
        templates[platform] = []

    # Generate a simple ID (you might want a more robust ID generation in a real app)
    new_id = 1
    if templates[platform]:
        new_id = max(t['id'] for t in templates[platform]) + 1

    templates[platform].append({
        "id": new_id,
        "title": new_template['title'],
        "code": new_template['code']
    })
    save_templates(templates)
    return jsonify({"message": "Template added successfully", "template": new_template}), 201

@app.route('/api/templates/<platform>/<int:template_id>', methods=['DELETE'])
def delete_template(platform, template_id):
    templates = load_templates()
    platform_key = platform.lower()

    if platform_key not in templates:
        return jsonify({"error": "Platform not found"}), 404

    initial_len = len(templates[platform_key])
    # Filter out the template to be deleted
    templates[platform_key] = [t for t in templates[platform_key] if t['id'] != template_id]

    if len(templates[platform_key]) == initial_len:
        return jsonify({"error": "Template not found"}), 404

    save_templates(templates)
    return jsonify({"message": "Template deleted successfully"}), 200

if __name__ == '__main__':
    app.run(debug=True)