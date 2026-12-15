# SIP THEORY — Cold-Crafted Beverage Atelier

Interactive 6-world beverage showcase powered by React, TypeScript, Tailwind CSS, GSAP, and Streamlit.

## Run Locally on Streamlit
```bash
pip install -r requirements.txt
streamlit run streamlit_app.py
```

## Rebuild Frontend Assets
```bash
npm install
npm run build -- --outDir static
```

## Deploy Privately to GitHub & Streamlit Community Cloud
1. Create a **Private** repository named `sip-theory` at https://github.com/new
2. Push this local repository:
   ```bash
   git remote add origin https://github.com/PiyushVasaikar/sip-theory.git
   git push -u origin main
   ```
3. In Streamlit Community Cloud (https://share.streamlit.io/), deploy `PiyushVasaikar/sip-theory` (`main` branch, main file `streamlit_app.py`) and keep app visibility **Private / Restricted** until testing is complete.
