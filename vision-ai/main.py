"""
Punto de entrada para el ejecutable compilado con PyInstaller.
Este archivo es necesario porque PyInstaller necesita un script
en el nivel raíz como entry point (no un módulo tipo api.server).
"""
import uvicorn

def start():
    uvicorn.run("api.server:app", host="127.0.0.1", port=8765, reload=False)

if __name__ == "__main__":
    start()

