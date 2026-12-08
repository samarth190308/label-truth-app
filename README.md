# 🔍 Label-Truth — Food & Skincare Ingredient Auditor

**Label-Truth** is a responsive web application that audits packaged food and skincare ingredient labels directly from product photos. It extracts ingredient text in the browser, flags hidden sugars, sulfates, parabens, and comedogenic additives, and calculates a transparent **0–100 Truth Score** with healthier alternatives.

🔗 **Live App:** https://tangerine-hummingbird-5a83f2.netlify.app/   
🎥 **Demo & LinkedIn Post: https://www.linkedin.com/posts/samarth-naik-7a7104435_vibecoding-appdevelopment-github-ugcPost-7536036614028926976-crKZ/ 
📂 **Source Code:** Located inside the [`/label-truth`](./label-truth) directory.

---

## ✨ Key Features
* **📸 In-Browser Photo OCR:** Uses **Tesseract.js v6** to read ingredient lists directly from product label photos in the browser without uploading user images to external servers.
* **🧮 Transparent 3-Tier Scoring Rubric:** Starts at **100 points** and deducts exact points for High-Risk (`-20 pts`), Moderate-Risk (`-10 pts`), and Watchout (`-5 pts`) ingredients, including Top-5 concentration multipliers and strict filter overrides (Low-Sugar, Acne-Prone, Paraben & Sulfate Free).
* **🔄 Healthier Alternatives:** Integrates with the **Open Food Facts API** to suggest cleaner product matches and label-reading guidance.
* **🛡️ Honest Error Handling:** Alerts users if a photo is unclear instead of defaulting to a false score.

---

## 🛠️ Tech Stack
* **Frontend:** Vanilla JavaScript, HTML5, Responsive CSS, Vite
* **OCR Engine:** Tesseract.js v6
* **Product Data:** Open Food Facts API

---

## 🚀 How to Run Locally
```bash
cd label-truth
npm install
npm run dev
