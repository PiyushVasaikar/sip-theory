import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="SIP THEORY — Cold-Crafted Beverage Atelier",
    page_icon="🍵",
    layout="wide",
    initial_sidebar_state="collapsed",
)

st.markdown(
    """
    <style>
      #MainMenu, header, footer,
      [data-testid="stHeader"],
      [data-testid="stToolbar"],
      [data-testid="stToolbarActions"],
      [data-testid="stAppDeployButton"],
      [data-testid="stDeployButton"],
      [data-testid="stMainMenu"],
      [data-testid="stDecoration"],
      [data-testid="stStatusWidget"] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      html, body, .stApp, .block-container,
      [data-testid="stAppViewContainer"],
      [data-testid="stMain"],
      section.main {
        background: #122113 !important;
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100vw !important;
        overflow: hidden !important;
      }
      iframe {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        border: none !important;
        margin: 0 !important;
        padding: 0 !important;
        z-index: 2147483647 !important;
      }
    </style>
    """,
    unsafe_allow_html=True,
)

components.iframe("/app/static/index.html", height=900, scrolling=True)
